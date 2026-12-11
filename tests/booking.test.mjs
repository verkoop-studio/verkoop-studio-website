import test from 'node:test'
import assert from 'node:assert/strict'
import express from 'express'
import { bookingConfig, bookingRouter, memoryCalendar, openSlots, readToken, signToken, zonedToUtc, localDate } from '../server-booking.js'
import { bookingMail, formatWhen, hostMail } from '../server-booking-mail.js'
import { bookingCrmPayload } from '../server-crm.js'

const SECRET = 'a-test-secret-that-is-long-enough-000'
const HOSTS = [{ id: 'stef', name: 'Stef Keppens', email: 'stef@example.com', refreshToken: 'r1' }]
const env = (more = {}) => ({ BOOKING_HOSTS: JSON.stringify(HOSTS), BOOKING_SECRET: SECRET, ...more })
// Monday 14 December 2026, 08:00 in Brussels.
const MONDAY = new Date('2026-12-14T07:00:00Z')
const at = (date, clock) => { const [y, m, d] = date.split('-').map(Number); const [h, min] = clock.split(':').map(Number); return zonedToUtc(y, m, d, h * 60 + min).getTime() }

test('a wall-clock time in Brussels maps to the right moment in winter and in summer', () => {
  assert.equal(zonedToUtc(2026, 12, 15, 9 * 60).toISOString(), '2026-12-15T08:00:00.000Z')
  assert.equal(zonedToUtc(2026, 7, 1, 9 * 60).toISOString(), '2026-07-01T07:00:00.000Z')
  // The day the clocks go forward: 09:00 is already summer time.
  assert.equal(zonedToUtc(2027, 3, 28, 9 * 60).toISOString(), '2027-03-28T07:00:00.000Z')
  assert.equal(localDate(new Date('2026-12-14T23:30:00Z')), '2026-12-15')
})

test('settings need at least one host and a long secret', () => {
  assert.equal(bookingConfig({}), null)
  assert.equal(bookingConfig(env({ BOOKING_SECRET: 'short' })), null)
  assert.equal(bookingConfig({ BOOKING_HOSTS: 'not json', BOOKING_SECRET: SECRET }), null)
  const config = bookingConfig(env({ BOOKING_HOURS: '10:00-12:00', BOOKING_LENGTH: '45' }))
  assert.deepEqual([config.open, config.close, config.length, config.hosts[0].calendarId], [600, 720, 45, 'primary'])
  // No hours set, or hours that make no sense: 09:00 to 17:00.
  for (const hours of [undefined, '', 'all day', '9-17']) {
    const fallback = bookingConfig(env({ BOOKING_HOURS: hours }))
    assert.deepEqual([fallback.open, fallback.close], [540, 1020])
  }
  assert.equal(bookingConfig(env({ BOOKING_HOURS: '17:00-09:00' })), null)
})

test('open slots follow working hours, working days, the notice period and the calendar', () => {
  const config = bookingConfig(env())
  const busy = { stef: [{ start: at('2026-12-15', '10:00'), end: at('2026-12-15', '11:00') }] }
  const slots = openSlots({ config, busy, now: MONDAY })
  const starts = new Set(slots.map(slot => slot.start))
  // Four hours of notice from 08:00: the first slot today is 12:00.
  assert.equal(slots[0].start, at('2026-12-14', '12:00'))
  assert(!starts.has(at('2026-12-14', '11:30')))
  // The busy hour is gone, its neighbours are not.
  assert(starts.has(at('2026-12-15', '09:30')))
  assert(!starts.has(at('2026-12-15', '10:00')))
  assert(!starts.has(at('2026-12-15', '10:30')))
  assert(starts.has(at('2026-12-15', '11:00')))
  // Nothing before opening time: Tuesday has 16 half hours, minus the two that are busy.
  assert(!starts.has(at('2026-12-15', '08:30')))
  assert.equal(slots.filter(slot => localDate(new Date(slot.start)) === '2026-12-15').length, 14)
  // The last slot ends at closing time, and nothing falls on a weekend.
  assert(starts.has(at('2026-12-15', '16:30')))
  assert(!starts.has(at('2026-12-15', '17:00')))
  assert(!slots.some(slot => ['2026-12-19', '2026-12-20'].includes(localDate(new Date(slot.start)))))
})

test('with two hosts a slot stays open while one of them is free', () => {
  const config = bookingConfig(env({ BOOKING_HOSTS: JSON.stringify([...HOSTS, { id: 'tanguy', name: 'Tanguy', email: 'tanguy@example.com', refreshToken: 'r2' }]) }))
  const hour = { start: at('2026-12-15', '10:00'), end: at('2026-12-15', '10:30') }
  const one = openSlots({ config, busy: { stef: [hour] }, now: MONDAY }).find(slot => slot.start === hour.start)
  assert.equal(one.host, 'tanguy')
  assert.equal(openSlots({ config, busy: { stef: [hour], tanguy: [hour] }, now: MONDAY }).find(slot => slot.start === hour.start), undefined)
})

test('a manage link survives a round trip and nothing else does', () => {
  const token = signToken(SECRET, { host: 'stef', event: 'abc123', expires: Date.now() + 60_000 })
  assert.deepEqual(readToken(SECRET, token), { host: 'stef', event: 'abc123' })
  assert.equal(readToken('another-secret-that-is-long-enough-00', token), null)
  assert.equal(readToken(SECRET, token.replace(/.$/, c => c === 'A' ? 'B' : 'A')), null)
  assert.equal(readToken(SECRET, signToken(SECRET, { host: 'stef', event: 'abc123', expires: Date.now() - 1000 })), null)
  assert.equal(readToken(SECRET, undefined), null)
})

test('the mails say the moment in Belgian time and carry the manage link', () => {
  const start = new Date(at('2026-12-15', '14:00'))
  assert.equal(formatWhen(start, 'nl'), 'dinsdag 15 december om 14:00')
  assert.equal(formatWhen(start, 'en'), 'Tuesday 15 December at 14:00')
  const lead = { naam: 'An <b>Peeters</b>', email: 'an@example.com', telefoon: '0470 12 34 56', lang: 'nl', form_id: 'audit-formulier-contact' }
  const mail = bookingMail('booked', { lead, host: HOSTS[0], start, length: 30, meet: 'https://meet.google.com/x', manage: 'https://verkoop.studio/gesprek/wijzigen?t=abc' })
  assert.match(mail.subject, /dinsdag 15 december om 14:00/)
  assert(mail.html.includes('https://verkoop.studio/gesprek/wijzigen?t=abc') && mail.text.includes('https://meet.google.com/x'))
  assert(!mail.html.includes('<b>Peeters'))
  assert.match(bookingMail('reminder', { lead: { ...lead, lang: 'en' }, host: HOSTS[0], start, length: 30, meet: '', manage: 'x' }).subject, /^Tomorrow at 14:00/)
  assert.match(hostMail('cancelled', { lead, host: HOSTS[0], start, length: 30 }).subject, /^Gesprek geannuleerd/)
  assert.match(bookingCrmPayload({ kind: 'booked', lead, hostName: 'Stef Keppens', start, when: formatWhen(start) }).notes, /^Gesprek geboekt: dinsdag 15 december om 14:00 met Stef Keppens/)
})

test('the CRM gets the call as data, and measurement ids only in Google\'s own shape', () => {
  const start = new Date(at('2026-12-15', '14:00'))
  const lead = { naam: 'An Peeters', email: 'an@example.com', telefoon: '0470 12 34 56', lang: 'nl', form_id: 'contact-qualify' }
  const base = { lead, hostName: 'Stef Keppens', hostEmail: 'stef@example.com', start, when: formatWhen(start) }
  const booked = bookingCrmPayload({ ...base, kind: 'booked', ga4: { clientId: '123.456', sessionId: '789', extra: 'x' } })
  assert.deepEqual(booked.booking, { kind: 'booked', start: '2026-12-15T13:00:00.000Z', hostName: 'Stef Keppens', hostEmail: 'stef@example.com' })
  assert.deepEqual(booked.ga4, { clientId: '123.456', sessionId: '789' })
  const cancelled = bookingCrmPayload({ ...base, kind: 'cancelled', hostEmail: '', ga4: { clientId: '<script>' } })
  assert.deepEqual(cancelled.booking, { kind: 'cancelled', start: '2026-12-15T13:00:00.000Z', hostName: 'Stef Keppens' })
  assert.equal('ga4' in cancelled, false)
})

function mailbox() {
  const sent = [], cancelled = [], updated = []
  let n = 0
  return {
    sent, cancelled, updated,
    resend: {
      emails: {
        send: async mail => { sent.push(mail); return { data: { id: `mail-${++n}` } } },
        cancel: async id => { cancelled.push(id); return { data: { id } } },
      },
      contacts: {
        get: async () => ({ data: { id: 'contact-1' } }),
        update: async body => { updated.push(body); return { data: { id: 'contact-1' } } },
      },
    },
  }
}

async function site(t, options = {}) {
  const calendar = options.calendar ?? memoryCalendar(options.busy)
  const box = mailbox()
  const crm = []
  const app = express()
  app.use(express.json())
  app.use('/api/booking', bookingRouter({
    config: 'config' in options ? options.config : bookingConfig(env(options.env)), calendar,
    resend: box.resend, from: 'Verkoop Studio <test@example.com>', notifyTo: 'inbox@example.com',
    crm: async note => { crm.push(note) }, now: () => options.now ?? MONDAY,
  }))
  const instance = app.listen(0, '127.0.0.1')
  await new Promise(resolve => instance.once('listening', resolve))
  t.after(() => instance.close())
  const base = `http://127.0.0.1:${instance.address().port}/api/booking`
  // A small cookie jar: the manage link works through an HttpOnly cookie.
  let cookie = ''
  const keep = response => { const set = response.headers.get('set-cookie'); if (set) cookie = set.split(';')[0] }
  const call = async (path, body) => {
    const headers = { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(cookie ? { Cookie: cookie } : {}) }
    const response = await fetch(base + path, { method: body ? 'POST' : 'GET', headers, body: body ? JSON.stringify(body) : undefined })
    keep(response)
    return { status: response.status, body: await response.json() }
  }
  const open = async token => {
    const response = await fetch(`${base}/open?t=${encodeURIComponent(token)}`, { redirect: 'manual' })
    keep(response)
    return { status: response.status, location: response.headers.get('location'), cookie: response.headers.get('set-cookie') }
  }
  return { call, open, calendar, box, crm }
}

const lead = { naam: 'An Peeters', email: 'An@Example.com', telefoon: '0470 12 34 56', lang: 'nl', form_id: 'audit-formulier-contact', submission_id: 's-1' }
const tuesday14 = new Date(at('2026-12-15', '14:00')).toISOString()

test('without settings every booking route answers 503', async t => {
  const { call, open } = await site(t, { config: null })
  assert.equal((await open('anything')).status, 302)
  assert.equal((await call('/slots')).status, 503)
  assert.equal((await call('/', { ...lead, start: tuesday14 })).status, 503)
})

test('slots come back grouped by Belgian day', async t => {
  const { call } = await site(t)
  const { status, body } = await call('/slots')
  assert.equal(status, 200)
  assert.equal(body.length, 30)
  assert.equal(body.days[0].date, '2026-12-14')
  assert.equal(body.days[0].slots[0], new Date(at('2026-12-14', '12:00')).toISOString())
  assert(body.days.every(day => day.slots.length > 0))
})

test('a booking becomes a calendar event, two mails to the lead, one to the host and a CRM note', async t => {
  const { call, calendar, box, crm } = await site(t)
  const { status, body } = await call('/', { ...lead, start: tuesday14 })
  assert.equal(status, 200)
  assert.deepEqual([body.ok, body.start, body.host, body.first_name], [true, tuesday14, 'Stef Keppens', 'An'])
  const [event] = [...calendar.store.values()]
  assert.deepEqual(event.attendees, [{ email: 'an@example.com', displayName: 'An Peeters' }])
  assert.equal(event.start.dateTime, tuesday14)
  assert.match(event.description, /\/api\/booking\/open\?t=/)
  const [confirmation, reminder, host] = box.sent
  assert.deepEqual(confirmation.to, ['an@example.com'])
  assert.equal(confirmation.scheduledAt, undefined)
  assert.equal(reminder.scheduledAt, new Date(at('2026-12-14', '14:00')).toISOString())
  assert.deepEqual(host.to, ['stef@example.com', 'inbox@example.com'])
  assert.equal(host.replyTo, 'an@example.com')
  assert.equal(event.extendedProperties.private.vs_reminder, 'mail-2')
  assert.deepEqual(box.updated, [{ id: 'contact-1', properties: { meeting_booked: 1 } }])
  assert.deepEqual([crm[0].kind, crm[0].host.id], ['booked', 'stef'])
  assert.equal(new Date(crm[0].start).toISOString(), tuesday14)
  // The slot is gone for the next visitor.
  const next = await call('/', { ...lead, email: 'other@example.com', start: tuesday14 })
  assert.deepEqual([next.status, next.body.error], [409, 'slot_taken'])
})

test('a call within a day gets no scheduled reminder', async t => {
  const { call, box } = await site(t)
  await call('/', { ...lead, start: new Date(at('2026-12-14', '15:00')).toISOString() })
  assert.equal(box.sent.filter(mail => mail.scheduledAt).length, 0)
})

test('bad input, a filled honeypot and a slot outside the calendar are refused', async t => {
  const { call, calendar } = await site(t)
  assert.equal((await call('/', { ...lead, email: 'nope', start: tuesday14 })).status, 400)
  assert.equal((await call('/', { ...lead, telefoon: '12', start: tuesday14 })).status, 400)
  assert.equal((await call('/', { ...lead, start: 'someday' })).status, 400)
  assert.equal((await call('/', { ...lead, start: new Date(at('2026-12-15', '14:10')).toISOString() })).status, 409)
  assert.equal((await call('/', { ...lead, start: new Date(at('2026-12-19', '14:00')).toISOString() })).status, 409)
  assert.deepEqual((await call('/', { ...lead, start: tuesday14, company_website: 'x' })).body, { ok: true })
  assert.equal(calendar.store.size, 0)
})

test('an address with an upcoming call cannot book again, and the first call stays untouched', async t => {
  const { call, calendar, box } = await site(t)
  await call('/', { ...lead, start: tuesday14 })
  // Knowing someone's address must never be enough to move their call or to get its link.
  for (const start of [tuesday14, new Date(at('2026-12-16', '10:00')).toISOString()]) {
    const again = await call('/', { ...lead, start })
    assert.deepEqual([again.status, again.body], [409, { error: 'already_booked' }])
  }
  assert.equal(calendar.store.size, 1)
  assert.equal([...calendar.store.values()][0].start.dateTime, tuesday14)
  assert.equal(box.sent.length, 3)
  assert.deepEqual(box.cancelled, [])
})

test('one visitor cannot fill the calendar', async t => {
  const { call, calendar } = await site(t)
  const statuses = []
  for (let i = 0; i < 6; i++) {
    const start = new Date(at('2026-12-16', '09:00') + i * 30 * 60_000).toISOString()
    statuses.push((await call('/', { ...lead, email: `visitor${i}@example.com`, start })).status)
  }
  assert.deepEqual(statuses, [200, 200, 200, 200, 429, 429])
  assert.equal(calendar.store.size, 4)
})

test('the manage link reads, moves and cancels the booking', async t => {
  const { call, open, calendar, box, crm } = await site(t)
  const booked = await call('/', { ...lead, start: tuesday14 })
  // Without the link there is nothing to manage, and a forged link sets no cookie.
  assert.equal((await call('/manage')).status, 404)
  const forged = await open('forged.token')
  assert.deepEqual([forged.status, forged.location, forged.cookie], [302, '/gesprek/wijzigen', null])
  const opened = await open(booked.body.manage)
  assert.deepEqual([opened.status, opened.location], [302, '/gesprek/wijzigen'])
  assert.match(opened.cookie, /^vs_booking=.+; Max-Age=3600; Path=\/api\/booking; HttpOnly; SameSite=Lax$/)
  const read = await call('/manage')
  assert.deepEqual([read.status, read.body.start, read.body.first_name, read.body.past], [200, tuesday14, 'An', false])
  const later = new Date(at('2026-12-17', '09:00')).toISOString()
  const moved = await call('/manage', { action: 'move', start: later })
  assert.deepEqual([moved.status, moved.body.start], [200, later])
  assert.equal(crm.at(-1).kind, 'moved')
  // The old slot is free again.
  assert((await call('/slots')).body.days.some(day => day.slots.includes(tuesday14)))
  const cancelled = await call('/manage', { action: 'cancel' })
  assert.deepEqual(cancelled.body, { ok: true, cancelled: true })
  assert.equal(calendar.store.size, 0)
  assert.equal(crm.at(-1).kind, 'cancelled')
  assert.deepEqual(box.updated.at(-1).properties, { meeting_booked: 0 })
  assert.equal(box.cancelled.length, 2)
  assert.equal((await call('/manage')).status, 404)
})

test('with two hosts a move to the other host replaces the event and the link follows it', async t => {
  const hosts = [...HOSTS, { id: 'tanguy', name: 'Tanguy', email: 'tanguy@example.com', refreshToken: 'r2' }]
  const later = at('2026-12-17', '09:00')
  // Whoever is first in turn for the new slot is busy then, so the other host takes it.
  const config = bookingConfig(env({ BOOKING_HOSTS: JSON.stringify(hosts) }))
  const first = await site(t, { config })
  const booked = await first.call('/', { ...lead, start: tuesday14 })
  const holder = booked.body.host === 'Stef Keppens' ? 'stef' : 'tanguy'
  const busy = { [holder]: [{ start: later, end: later + 30 * 60_000 }] }
  const calendar = first.calendar
  const original = calendar.busy
  calendar.busy = async (host, from, to) => [...await original(host, from, to), ...(busy[host.id] || [])]
  await first.open(booked.body.manage)
  const moved = await first.call('/manage', { action: 'move', start: new Date(later).toISOString() })
  assert.equal(moved.status, 200)
  assert.notEqual(moved.body.host, booked.body.host)
  assert.equal(calendar.store.size, 1)
  const read = await first.call('/manage')
  assert.deepEqual([read.status, read.body.start], [200, new Date(later).toISOString()])
})

test('a calendar that fails turns into a 502, never into an empty list of slots', async t => {
  const calendar = memoryCalendar()
  calendar.busy = async () => { throw new Error('google down') }
  const { call } = await site(t, { calendar })
  assert.equal((await call('/slots')).status, 502)
  assert.equal((await call('/', { ...lead, start: tuesday14 })).status, 502)
})
