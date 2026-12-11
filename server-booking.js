// The studio's own booking system. Google Calendar is the only store: free
// slots are working hours minus what the hosts' calendars call busy, a booking
// is a calendar event, and moving or cancelling goes through a signed link.
// Server-only. Never import this module into the browser bundle.
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import { Router } from 'express'
import { bookingMail, hostMail } from './server-booking-mail.js'
import { resendRequest } from './server-lead.js'

export const BOOKING_TZ = 'Europe/Brussels'
const MINUTE = 60_000
const DAY = 24 * 60 * MINUTE
const text = (value, limit = 200) => typeof value === 'string' ? value.trim().slice(0, limit) : ''
const isEmail = value => value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)

/**
 * Reads the booking settings from the environment. Returns null when the
 * system is not set up, so the site keeps its old thank-you screen.
 */
export function bookingConfig(env = process.env) {
  let hosts
  try { hosts = JSON.parse(env.BOOKING_HOSTS || '[]') } catch { return null }
  if (!Array.isArray(hosts)) return null
  hosts = hosts
    .filter(host => host && text(host.id) && text(host.name) && isEmail(text(host.email)))
    .map(host => ({
      id: text(host.id), name: text(host.name), email: text(host.email).toLowerCase(),
      calendarId: text(host.calendarId) || 'primary',
      // Other calendars of this person that also block a slot, e.g. a private one.
      busyCalendars: Array.isArray(host.busyCalendars) ? host.busyCalendars.map(id => text(id)).filter(Boolean) : [],
      refreshToken: text(host.refreshToken, 2000),
    }))
  const secret = text(env.BOOKING_SECRET, 500)
  if (!hosts.length || secret.length < 32) return null
  // "09:00-17:00". Anything that is not two clock times falls back to those hours.
  const hours = /^(\d{1,2}):(\d{2})-(\d{1,2}):(\d{2})$/.exec(text(env.BOOKING_HOURS)) || [null, 9, 0, 17, 0]
  const [open, close] = [Number(hours[1]) * 60 + Number(hours[2]), Number(hours[3]) * 60 + Number(hours[4])]
  const number = (value, fallback, min, max) => {
    const n = Number(value)
    return Number.isFinite(n) && n >= min && n <= max ? n : fallback
  }
  const days = (env.BOOKING_DAYS || '1,2,3,4,5').split(',').map(Number).filter(day => day >= 0 && day <= 6)
  const config = {
    hosts, secret,
    open, close,
    days: days.length ? days : [1, 2, 3, 4, 5],
    length: number(env.BOOKING_LENGTH, 30, 10, 180),
    noticeHours: number(env.BOOKING_NOTICE_HOURS, 4, 0, 168),
    windowDays: number(env.BOOKING_WINDOW_DAYS, 14, 1, 60),
  }
  if (!(config.open >= 0 && config.close <= 24 * 60 && config.open + config.length <= config.close)) return null
  return config
}

function zoneParts(date, timeZone = BOOKING_TZ) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit',
  }).formatToParts(date)
  const get = type => Number(parts.find(part => part.type === type).value)
  return { year: get('year'), month: get('month'), day: get('day'), hour: get('hour'), minute: get('minute'), second: get('second') }
}

/** The moment a wall-clock time in the studio's time zone happens, as a Date. Correct across summer time. */
export function zonedToUtc(year, month, day, minutes, timeZone = BOOKING_TZ) {
  const wall = Date.UTC(year, month - 1, day, 0, minutes)
  const offset = at => { const p = zoneParts(new Date(at), timeZone); return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - at }
  const first = wall - offset(wall)
  return new Date(wall - offset(first))
}

/** The calendar date in the studio's time zone, as YYYY-MM-DD. */
export function localDate(date, timeZone = BOOKING_TZ) {
  const p = zoneParts(date, timeZone)
  return `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}`
}

/**
 * Every slot a visitor can still book. `busy` maps a host id to that host's
 * busy periods in milliseconds. A slot is open when at least one host is free.
 */
export function openSlots({ config, busy, now = new Date() }) {
  const today = zoneParts(now)
  const earliest = now.getTime() + config.noticeHours * 60 * MINUTE
  const slots = []
  for (let i = 0; i <= config.windowDays; i++) {
    const day = new Date(Date.UTC(today.year, today.month - 1, today.day + i))
    if (!config.days.includes(day.getUTCDay())) continue
    for (let minutes = config.open; minutes + config.length <= config.close; minutes += config.length) {
      const start = zonedToUtc(day.getUTCFullYear(), day.getUTCMonth() + 1, day.getUTCDate(), minutes).getTime()
      const end = start + config.length * MINUTE
      if (start < earliest) continue
      const free = config.hosts.filter(host => !(busy[host.id] || []).some(period => period.start < end && period.end > start))
      // Hosts take turns by day, so the calls spread without keeping a counter anywhere.
      if (free.length) slots.push({ start, end, host: free[Math.floor(start / DAY) % free.length].id })
    }
  }
  return slots
}

const b64 = value => Buffer.from(value).toString('base64url')

/** The link a lead uses to move or cancel. It names the host and the event, and nothing else. */
export function signToken(secret, { host, event, expires }) {
  const body = b64(JSON.stringify({ h: host, e: event, x: Math.floor(expires / 1000) }))
  return `${body}.${createHmac('sha256', secret).update(body).digest('base64url')}`
}

export function readToken(secret, token, now = Date.now()) {
  const [body, signature, ...rest] = typeof token === 'string' ? token.split('.') : []
  if (!body || !signature || rest.length) return null
  const expected = createHmac('sha256', secret).update(body).digest()
  let given
  try { given = Buffer.from(signature, 'base64url') } catch { return null }
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null
  try {
    const { h, e, x } = JSON.parse(Buffer.from(body, 'base64url').toString())
    if (typeof h !== 'string' || typeof e !== 'string' || !(x * 1000 > now)) return null
    return { host: h, event: e }
  } catch { return null }
}

/** Google Calendar over plain fetch, signed in as each host through that host's refresh token. */
export function googleCalendar({ clientId, clientSecret, fetchImpl = fetch }) {
  const tokens = new Map()
  async function accessToken(host) {
    const cached = tokens.get(host.id)
    if (cached && cached.until > Date.now() + MINUTE) return cached.value
    const response = await fetchImpl('https://oauth2.googleapis.com/token', {
      method: 'POST', signal: AbortSignal.timeout(15_000),
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ client_id: clientId, client_secret: clientSecret, refresh_token: host.refreshToken, grant_type: 'refresh_token' }),
    })
    if (!response.ok) throw new Error(`google_token_${response.status}`)
    const data = await response.json()
    tokens.set(host.id, { value: data.access_token, until: Date.now() + data.expires_in * 1000 })
    return data.access_token
  }
  async function call(host, method, path, { query, body } = {}) {
    const url = new URL(`https://www.googleapis.com/calendar/v3${path}`)
    for (const [key, value] of Object.entries(query || {})) url.searchParams.set(key, value)
    const response = await fetchImpl(url, {
      method, signal: AbortSignal.timeout(15_000),
      headers: { Authorization: `Bearer ${await accessToken(host)}`, ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    })
    if (response.status === 404 || response.status === 410) return null
    if (!response.ok) throw new Error(`google_calendar_${response.status}`)
    return response.status === 204 ? {} : response.json()
  }
  const events = host => `/calendars/${encodeURIComponent(host.calendarId)}/events`
  return {
    async busy(host, from, to) {
      const ids = [host.calendarId, ...host.busyCalendars]
      const data = await call(host, 'POST', '/freeBusy', { body: { timeMin: new Date(from).toISOString(), timeMax: new Date(to).toISOString(), items: ids.map(id => ({ id })) } })
      const periods = []
      for (const calendar of Object.values(data.calendars || {})) {
        // A calendar we cannot read must not look like an empty one.
        if (calendar.errors?.length) throw new Error('google_freebusy_unreadable')
        for (const period of calendar.busy || []) periods.push({ start: Date.parse(period.start), end: Date.parse(period.end) })
      }
      return periods
    },
    insert: (host, event) => call(host, 'POST', events(host), { query: { sendUpdates: 'all', conferenceDataVersion: '1' }, body: event }),
    get: (host, id) => call(host, 'GET', `${events(host)}/${encodeURIComponent(id)}`),
    patch: (host, id, event, notify = true) => call(host, 'PATCH', `${events(host)}/${encodeURIComponent(id)}`, { query: { sendUpdates: notify ? 'all' : 'none' }, body: event }),
    remove: (host, id) => call(host, 'DELETE', `${events(host)}/${encodeURIComponent(id)}`, { query: { sendUpdates: 'all' } }),
    async upcomingFor(host, lead, from) {
      const data = await call(host, 'GET', events(host), { query: { privateExtendedProperty: `vs_lead=${lead}`, timeMin: new Date(from).toISOString(), singleEvents: 'true', maxResults: '5' } })
      return (data?.items || []).filter(item => item.status !== 'cancelled')
    },
  }
}

/** A calendar that lives in memory, for tests and for looking at the pages without Google. */
export function memoryCalendar(seed = {}) {
  const store = new Map()
  const busy = { ...seed }
  const key = (host, id) => `${host.id}/${id}`
  return {
    store,
    async busy(host, from, to) {
      const own = [...store.entries()].filter(([name]) => name.startsWith(`${host.id}/`))
        .map(([, event]) => ({ start: Date.parse(event.start.dateTime), end: Date.parse(event.end.dateTime) }))
      return [...(busy[host.id] || []), ...own].filter(period => period.start < to && period.end > from)
    },
    async insert(host, event) {
      const saved = { ...event, status: 'confirmed', hangoutLink: 'https://meet.google.com/test-link' }
      store.set(key(host, event.id), saved)
      return saved
    },
    async get(host, id) { return store.get(key(host, id)) || null },
    async patch(host, id, event) {
      const current = store.get(key(host, id))
      if (!current) return null
      const next = { ...current, ...event, extendedProperties: { private: { ...current.extendedProperties?.private, ...event.extendedProperties?.private } } }
      store.set(key(host, id), next)
      return next
    },
    async remove(host, id) { return store.delete(key(host, id)) ? {} : null },
    async upcomingFor(host, lead, from) {
      return [...store.entries()]
        .filter(([name, event]) => name.startsWith(`${host.id}/`) && event.extendedProperties?.private?.vs_lead === lead && Date.parse(event.end.dateTime) > from)
        .map(([, event]) => event)
    },
  }
}

// The manage link sets this cookie and redirects to a clean address, so the
// signed token never sits in a page URL that analytics tools read.
const COOKIE = 'vs_booking'
function cookieToken(req) {
  const match = /(?:^|;\s*)vs_booking=([^;]+)/.exec(req.get('cookie') || '')
  try { return match ? decodeURIComponent(match[1]) : '' } catch { return '' }
}
function setCookie(req, res, token) {
  const secure = req.secure || req.get('x-forwarded-proto')?.split(',')[0].trim() === 'https'
  res.append('Set-Cookie', `${COOKIE}=${encodeURIComponent(token)}; Max-Age=3600; Path=/api/booking; HttpOnly; SameSite=Lax${secure ? '; Secure' : ''}`)
}
const MANAGE_PAGE = '/gesprek/wijzigen'

const leadHash = email => createHash('sha256').update(email).digest('hex').slice(0, 32)

/**
 * Routes under /api/booking.
 *   GET  /slots    the open slots, grouped by day
 *   POST /         book a slot
 *   GET  /open     the signed link from a mail: stores it in a cookie, then shows the manage page
 *   GET  /manage   read the booking that cookie names
 *   POST /manage   move or cancel it
 */
export function bookingRouter({ config, calendar, resend, from, notifyTo, crm, siteUrl = 'https://verkoop.studio', now = () => new Date() }) {
  const router = Router()
  router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next() })
  if (!config || !calendar) {
    router.get('/open', (req, res) => res.redirect(302, MANAGE_PAGE))
    router.use((req, res) => res.status(503).json({ error: 'not_configured' }))
    return router
  }

  const attempts = new Map()
  function allow(key, limit, window = 10 * MINUTE) {
    const at = Date.now()
    for (const [entry, value] of attempts) if (value.until <= at) attempts.delete(entry)
    const value = attempts.get(key) || { count: 0, until: at + window }
    if (value.count >= limit || (!attempts.has(key) && attempts.size >= 10_000)) return false
    value.count++
    attempts.set(key, value)
    return true
  }

  // One booking at a time, so two visitors cannot both win the same slot.
  let queue = Promise.resolve()
  const inTurn = work => { const run = queue.then(work, work); queue = run.catch(() => {}); return run }

  let cache = null
  async function slots(fresh = false) {
    const at = now()
    if (!fresh && cache && cache.until > at.getTime()) return cache.slots
    const from = at.getTime(), to = from + (config.windowDays + 2) * DAY
    const busy = {}
    for (const host of config.hosts) busy[host.id] = await calendar.busy(host, from, to)
    const result = openSlots({ config, busy, now: at })
    cache = { slots: result, until: at.getTime() + 30_000 }
    return result
  }
  const forget = () => { cache = null }
  const hostById = id => config.hosts.find(host => host.id === id)
  const manageLink = token => `${siteUrl}/api/booking/open?t=${encodeURIComponent(token)}`
  const best = async (label, work) => { try { return await work() } catch (error) { console.error(`[booking] ${label} failed:`, error.message); return null } }

  function eventBody({ id, lead, slot, token }) {
    const nl = lead.lang !== 'en'
    return {
      id,
      summary: nl ? `Kennismaking Verkoop Studio en ${lead.naam}` : `Intro call Verkoop Studio and ${lead.naam}`,
      description: [
        nl ? 'Een kennismaking met Verkoop Studio. We bespreken je doel en wat vandaag vastloopt.' : 'An intro call with Verkoop Studio. We discuss your goal and what is stuck today.',
        '',
        `${nl ? 'Telefoon' : 'Phone'}: ${lead.telefoon}`,
        `${nl ? 'Verplaatsen of annuleren' : 'Move or cancel'}: ${manageLink(token)}`,
      ].join('\n'),
      start: { dateTime: new Date(slot.start).toISOString(), timeZone: BOOKING_TZ },
      end: { dateTime: new Date(slot.end).toISOString(), timeZone: BOOKING_TZ },
      attendees: [{ email: lead.email, displayName: lead.naam }],
      conferenceData: { createRequest: { requestId: id, conferenceSolutionKey: { type: 'hangoutsMeet' } } },
      extendedProperties: { private: {
        vs_booking: '1', vs_lead: leadHash(lead.email), vs_name: lead.naam, vs_email: lead.email, vs_phone: lead.telefoon,
        vs_lang: nl ? 'nl' : 'en', vs_form: lead.form_id, vs_submission: lead.submission_id,
      } },
    }
  }

  /** Mails, the reminder, the CRM note and the flow marker. None of these may undo a booking that Google accepted. */
  async function afterwards({ kind, lead, host, slot, event, token, previousReminder, ga4 }) {
    const start = new Date(slot.start)
    const send = mail => resendRequest(() => resend.emails.send(mail))
    if (previousReminder && resend) await best('reminder cancel', () => resendRequest(() => resend.emails.cancel(previousReminder)))
    if (resend && kind !== 'cancelled') {
      const details = { lead, host, start, length: config.length, meet: event?.hangoutLink || '', manage: manageLink(token) }
      await best('confirmation', () => send({ from, to: [lead.email], replyTo: host.email, ...bookingMail(kind, details) }))
      const remindAt = slot.start - DAY
      // A call within a day gets no reminder: the confirmation is the reminder.
      const sent = remindAt > now().getTime() + 15 * MINUTE
        ? await best('reminder', () => send({ from, to: [lead.email], replyTo: host.email, scheduledAt: new Date(remindAt).toISOString(), ...bookingMail('reminder', details) }))
        : null
      if (sent?.id || previousReminder) {
        await best('reminder id', () => calendar.patch(host, event.id, { extendedProperties: { private: { vs_reminder: sent?.id || '' } } }, false))
      }
    }
    if (resend) {
      await best('host notification', () => send({
        from, to: [...new Set([host.email, notifyTo].filter(Boolean))], replyTo: lead.email,
        ...hostMail(kind, { lead, host, start, length: config.length }),
      }))
      // The follow-up flow reads this before each mail, so a lead with a call gets no "have you booked yet".
      await best('flow marker', async () => {
        const contact = await resend.contacts.get({ email: lead.email })
        // Someone who booked without an earlier form is not a Resend contact, and that is fine.
        if (!contact.data?.id) return
        await resendRequest(() => resend.contacts.update({ id: contact.data.id, properties: { meeting_booked: kind === 'cancelled' ? 0 : 1 } }))
      })
    }
    if (crm) await best('crm', () => crm({ kind, lead, host, start, ga4 }))
  }

  const leadOf = event => {
    const p = event.extendedProperties?.private || {}
    return { naam: p.vs_name || '', email: p.vs_email || '', telefoon: p.vs_phone || '', lang: p.vs_lang || 'nl', form_id: p.vs_form || '', submission_id: p.vs_submission || '' }
  }

  /** Puts a booking on a slot: a new event, or the lead's existing one moved there. */
  async function place({ lead, start, existing }) {
    const target = (await slots(true)).find(item => item.start === start)
    if (!target) return { status: 409, error: 'slot_taken' }
    const host = hostById(target.host)
    const expires = target.start + 120 * DAY
    if (existing && existing.host.id === host.id) {
      const token = signToken(config.secret, { host: host.id, event: existing.event.id, expires })
      const event = await calendar.patch(host, existing.event.id, {
        start: { dateTime: new Date(target.start).toISOString(), timeZone: BOOKING_TZ },
        end: { dateTime: new Date(target.end).toISOString(), timeZone: BOOKING_TZ },
      })
      if (!event) return { status: 404, error: 'not_found' }
      forget()
      return { status: 200, host, slot: target, event, token, kind: 'moved', previousReminder: existing.event.extendedProperties?.private?.vs_reminder }
    }
    const id = randomBytes(16).toString('hex')
    const token = signToken(config.secret, { host: host.id, event: id, expires })
    const event = await calendar.insert(host, eventBody({ id, lead, slot: target, token }))
    if (!event) return { status: 502, error: 'calendar_failed' }
    let previousReminder
    if (existing) {
      // The other host takes the call: the old event goes, the new one is already in place.
      previousReminder = existing.event.extendedProperties?.private?.vs_reminder
      await best('old event removal', () => calendar.remove(existing.host, existing.event.id))
    }
    forget()
    return { status: 200, host, slot: target, event, token, kind: existing ? 'moved' : 'booked', previousReminder }
  }

  const publicBooking = (result, lead) => ({
    ok: true, start: new Date(result.slot.start).toISOString(), length: config.length,
    host: result.host.name, manage: result.token, first_name: lead.naam.split(/\s+/)[0],
  })

  router.get('/slots', async (req, res) => {
    try {
      const days = new Map()
      for (const slot of await slots()) {
        const date = localDate(new Date(slot.start))
        if (!days.has(date)) days.set(date, [])
        days.get(date).push(new Date(slot.start).toISOString())
      }
      res.json({ length: config.length, tz: BOOKING_TZ, days: [...days].map(([date, list]) => ({ date, slots: list })) })
    } catch (error) {
      console.error('[booking] slots failed:', error.message)
      res.status(502).json({ error: 'calendar_unavailable' })
    }
  })

  router.post('/', async (req, res) => {
    const body = req.body || {}
    // Honeypot: real visitors never fill this hidden field.
    if (body.company_website) return res.json({ ok: true })
    const lead = {
      naam: text(body.naam), email: text(body.email, 254).toLowerCase(), telefoon: text(body.telefoon, 60),
      lang: body.lang === 'en' ? 'en' : 'nl', form_id: text(body.form_id, 80), submission_id: text(body.submission_id, 80),
    }
    const start = Date.parse(body.start)
    if (lead.naam.length < 2 || !isEmail(lead.email) || lead.telefoon.replace(/\D/g, '').length < 9 || !Number.isFinite(start)) {
      return res.status(400).json({ error: 'invalid_fields' })
    }
    // A booking takes a slot and sends mail in the studio's name, so it is rationed three ways:
    // per visitor in ten minutes, per visitor in a day, and for the whole site in an hour.
    if (!allow(`ip:${req.ip}`, 4) || !allow(`day:${req.ip}`, 8, DAY) || !allow(`email:${leadHash(lead.email)}`, 5) || !allow('all', 20, 60 * MINUTE)) {
      return res.set('Retry-After', '600').status(429).json({ error: 'rate_limited' })
    }
    try {
      const result = await inTurn(async () => {
        // One upcoming call per address. Only the signed link from the confirmation can move it:
        // an e-mail address alone proves nothing, so a second request never touches the first call.
        for (const host of config.hosts) {
          const [event] = await calendar.upcomingFor(host, leadHash(lead.email), now().getTime())
          if (event) return { status: 409, error: 'already_booked' }
        }
        return place({ lead, start })
      })
      if (result.error) return res.status(result.status).json({ error: result.error })
      await afterwards({ ...result, lead, ga4: body.ga4 })
      res.json(publicBooking(result, lead))
    } catch (error) {
      console.error('[booking] booking failed:', error.message)
      res.status(502).json({ error: 'calendar_unavailable' })
    }
  })

  async function find(token) {
    const claim = readToken(config.secret, token, now().getTime())
    const host = claim && hostById(claim.host)
    if (!host) return null
    const event = await calendar.get(host, claim.event)
    if (!event || event.status === 'cancelled' || event.extendedProperties?.private?.vs_booking !== '1') return null
    return { host, event }
  }

  router.get('/open', (req, res) => {
    const token = text(typeof req.query.t === 'string' ? req.query.t : '', 2000)
    if (readToken(config.secret, token, now().getTime())) setCookie(req, res, token)
    res.redirect(302, MANAGE_PAGE)
  })

  router.get('/manage', async (req, res) => {
    try {
      const found = await find(cookieToken(req))
      if (!found) return res.status(404).json({ error: 'not_found' })
      const start = Date.parse(found.event.start.dateTime)
      res.json({
        ok: true, start: new Date(start).toISOString(), length: config.length, host: found.host.name,
        first_name: leadOf(found.event).naam.split(/\s+/)[0], past: start < now().getTime(),
      })
    } catch (error) {
      console.error('[booking] manage read failed:', error.message)
      res.status(502).json({ error: 'calendar_unavailable' })
    }
  })

  router.post('/manage', async (req, res) => {
    const body = req.body || {}
    if (!['move', 'cancel'].includes(body.action)) return res.status(400).json({ error: 'invalid_fields' })
    if (!allow(`ip:${req.ip}`, 10)) return res.set('Retry-After', '600').status(429).json({ error: 'rate_limited' })
    try {
      const token = cookieToken(req)
      const found = await find(token)
      if (!found) return res.status(404).json({ error: 'not_found' })
      const lead = leadOf(found.event)
      if (Date.parse(found.event.start.dateTime) < now().getTime()) return res.status(409).json({ error: 'already_past' })
      if (body.action === 'cancel') {
        const slot = { start: Date.parse(found.event.start.dateTime), end: Date.parse(found.event.end.dateTime) }
        await calendar.remove(found.host, found.event.id)
        forget()
        await afterwards({ kind: 'cancelled', lead, host: found.host, slot, event: null, token, previousReminder: found.event.extendedProperties?.private?.vs_reminder })
        return res.json({ ok: true, cancelled: true })
      }
      const start = Date.parse(body.start)
      if (!Number.isFinite(start)) return res.status(400).json({ error: 'invalid_fields' })
      const result = await inTurn(() => place({ lead, start, existing: found }))
      if (result.error) return res.status(result.status).json({ error: result.error })
      // The event can change hands when the other host takes the call, so the cookie follows it.
      setCookie(req, res, result.token)
      await afterwards({ ...result, lead })
      res.json(publicBooking(result, lead))
    } catch (error) {
      console.error('[booking] manage failed:', error.message)
      res.status(502).json({ error: 'calendar_unavailable' })
    }
  })

  return router
}
