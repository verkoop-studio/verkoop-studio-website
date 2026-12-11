import path from 'node:path'
import { fileURLToPath } from 'node:url'
import express from 'express'
import { readFileSync, existsSync } from 'node:fs'
import { bookingCrmPayload, crmPayload, sendToCrm } from './server-crm.js'
import { bookingConfig, bookingRouter, googleCalendar, memoryCalendar } from './server-booking.js'
import { formatWhen } from './server-booking-mail.js'
import { Resend } from 'resend'
import { sendConfirmation } from './server-confirmation.js'
import { captureLead } from './server-lead.js'
import { sendOpenAiLead } from './server-openai-conversions.js'
import { newsletterRouter } from './server-newsletter.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DIST = path.join(__dirname, 'dist')
const envFile = path.join(__dirname, '.env')
if (existsSync(envFile)) process.loadEnvFile(envFile)

const {
  RESEND_API_KEY,
  CRM_INBOUND_URL,
  CRM_INBOUND_TOKEN,
  // Where lead notifications are delivered. Your Resend account email works with
  // any sending setup, including the onboarding test sender.
  LEAD_TO = 'stefkeppens@gmail.com',
  // "From" address for the notification. Uses the verified send.verkoop.studio
  // domain so notifications deliver to any inbox (e.g. stefkeppens@gmail.com).
  LEAD_FROM = 'Verkoop Studio <noreply@send.verkoop.studio>',
  // Optional override for the confirmation ("thank you") sender. Defaults to
  // the verified domain sender below.
  LEAD_REPLY_FROM, // e.g. "Stef Keppens <stef@stefkeppens.be>"
  // The booking system signs in to each host's Google Calendar with these.
  GOOGLE_OAUTH_CLIENT_ID,
  GOOGLE_OAUTH_CLIENT_SECRET,
  // Local only: a calendar in memory, so the pages work without Google.
  BOOKING_FAKE,
  VITE_SITE_URL = 'https://verkoop.studio',
} = process.env

const resend = RESEND_API_KEY ? new Resend(RESEND_API_KEY) : null

// send.verkoop.studio is verified in Resend, so always send from it. This also
// overrides any stale LEAD_FROM (e.g. the onboarding test sender) that can't
// deliver to external inboxes like stefkeppens@gmail.com.
const VERIFIED_SENDER = 'Verkoop Studio <noreply@send.verkoop.studio>'
const SENDER = /onboarding@resend\.dev/i.test(LEAD_FROM) ? VERIFIED_SENDER : LEAD_FROM

const app = express()
// Railway's final reverse proxy supplies the visitor address for rate limiting.
if (process.env.RAILWAY_ENVIRONMENT_ID) app.set('trust proxy', 1)
app.disable('x-powered-by')
app.use((req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'SAMEORIGIN',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    // Restrict embedding and document capabilities without blocking analytics.
    'Content-Security-Policy': "base-uri 'self'; object-src 'none'; frame-ancestors 'self'; form-action 'self'",
  })
  // Railway terminates TLS at its proxy. Do not send HSTS over local HTTP.
  if (req.secure || req.get('x-forwarded-proto')?.split(',')[0].trim() === 'https') {
    res.set('Strict-Transport-Security', 'max-age=31536000')
  }
  next()
})
app.use(express.json({ limit: '32kb' }))
app.use('/api/newsletter', newsletterRouter(resend))

// Without its settings the booking system answers 503 and the forms keep their old thank-you screen.
const booking = bookingConfig()
const bookingCalendar = !booking ? null
  : BOOKING_FAKE === '1' && !process.env.RAILWAY_ENVIRONMENT_ID ? memoryCalendar()
  : GOOGLE_OAUTH_CLIENT_ID && GOOGLE_OAUTH_CLIENT_SECRET && booking.hosts.every(host => host.refreshToken)
    ? googleCalendar({ clientId: GOOGLE_OAUTH_CLIENT_ID, clientSecret: GOOGLE_OAUTH_CLIENT_SECRET }) : null
app.use('/api/booking', bookingRouter({
  config: booking, calendar: bookingCalendar, resend, from: LEAD_REPLY_FROM || SENDER, notifyTo: LEAD_TO,
  siteUrl: VITE_SITE_URL.replace(/\/$/, ''),
  crm: CRM_INBOUND_URL && CRM_INBOUND_TOKEN
    ? ({ kind, lead, host, start, ga4 }) => sendToCrm(
      bookingCrmPayload({ kind, lead, hostName: host.name, hostEmail: host.email, start, when: formatWhen(start, 'nl'), ga4 }),
      { url: CRM_INBOUND_URL, token: CRM_INBOUND_TOKEN })
    : undefined,
}))

// Short bio links keep campaign attribution on the destination page.
for (const [route, source] of [['/ig', 'instagram'], ['/fb', 'facebook'], ['/li', 'linkedin']]) {
  app.get(route, (req, res) => {
    const params = new URL(req.originalUrl, 'https://verkoop.studio').searchParams
    params.set('utm_source', source)
    params.set('utm_medium', 'organic_social')
    params.set('utm_campaign', 'social_profiel')
    res.set('Cache-Control', 'no-store')
    res.redirect(302, `/?${params}`)
  })
}

app.use('/assets', express.static(path.join(DIST, 'assets'), { immutable: true, maxAge: '1y' }))
app.use(express.static(DIST, {
  redirect: false,
  index: false,
  setHeaders(res, filePath) {
    if (filePath.endsWith(`${path.sep}llms.txt`)) {
      res.setHeader('Content-Type', 'text/plain; charset=utf-8')
      res.setHeader('Cache-Control', 'public, max-age=3600')
    }
  },
}))

const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(s || ''))

app.post('/api/lead', async (req, res) => {
  try {
    const b = req.body || {}
    // Honeypot: real users never fill this hidden field.
    if (b.company_website) return res.json({ ok: true })

    const required = ['naam', 'email', 'telefoon', 'doel', 'uitdaging']
    for (const f of required) {
      if (!b[f] || !String(b[f]).trim()) return res.status(400).json({ error: 'missing_fields' })
    }
    if (!isEmail(b.email)) return res.status(400).json({ error: 'invalid_email' })

    b.email = String(b.email).trim().toLowerCase()
    let payload
    try { payload = crmPayload(b) }
    catch { return res.status(400).json({ error: 'invalid_fields' }) }
    const result = await captureLead({
      resend, body: b, from: SENDER, to: LEAD_TO,
      crm: CRM_INBOUND_URL || CRM_INBOUND_TOKEN
        ? () => sendToCrm(payload, { url: CRM_INBOUND_URL, token: CRM_INBOUND_TOKEN })
        : undefined,
    })
    if (!result.ok) {
      console.error('[lead] capture incomplete:', result.failed.join(', '))
      return res.status(result.status).json({ ok: false, error: 'capture_incomplete' })
    }
    const captured = result.captured

    // Send the submitter an instant confirmation ("thank you") email. Uses the
    // verified domain, so it delivers to any address. Best-effort.
    if (resend) {
      try {
        await sendConfirmation(resend, b, {from: LEAD_REPLY_FROM || SENDER, replyTo: LEAD_TO, idempotencyKey: `lead-confirmation/${result.key}`})
        captured.push('resend_confirmation')
      } catch (error) {
        console.error('[lead] confirmation email failed:', error.message)
      }
    }

    const conversion = await sendOpenAiLead({
      receipt: result, submissionId: b.submission_id, sourceUrl: req.get('referer'), cookieHeader: req.get('cookie'),
    })
    if (!conversion.sent && !['not_configured', 'consent_denied'].includes(conversion.reason)) {
      console.warn('[openai-conversions]', conversion.reason, conversion.status || '')
    }
    return res.json({ ok: true, captured, openai_event_id: conversion.eventId })
  } catch (err) {
    console.error('[lead] unexpected error:', err.message)
    return res.status(502).json({ error: 'send_failed' })
  }
})

// Serve the same pre-rendered content to visitors and crawlers.
const hiddenRoutesFile = path.join(DIST, 'routes-hidden.json')
const pageRoutes = new Set([
  ...JSON.parse(readFileSync(path.join(DIST, 'routes.json'), 'utf8')),
  ...(existsSync(hiddenRoutesFile) ? JSON.parse(readFileSync(hiddenRoutesFile, 'utf8')) : []),
])
app.use((req, res) => {
  if (!['GET', 'HEAD'].includes(req.method)) return res.status(404).json({ error: 'not_found' })
  const pathname = req.path
  if (pathname === '/over-stef' || pathname === '/over-stef/') return res.redirect(301, '/agency')
  // The academy stopped in December 2026. Old links and ads land on the homepage.
  if (pathname === '/academy' || pathname === '/academy/') return res.redirect(301, '/')
  if (pathname.length > 1 && pathname.endsWith('/') && pageRoutes.has(pathname.slice(0, -1))) {
    return res.redirect(301, pathname.slice(0, -1) + (req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : ''))
  }
  if (pageRoutes.has(pathname)) return res.sendFile(path.join(DIST, pathname, 'index.html'))
  res.status(404).sendFile(path.join(DIST, '404', 'index.html'))
})

const PORT = process.env.PORT || 8787
app.listen(PORT, () => console.log(`Server listening on ${PORT}`))

