// Connects one person's Google Calendar to the booking system.
//
//   node scripts/booking-connect.mjs
//
// It opens a Google consent screen, and prints the refresh token for that
// person in this terminal. Put the token in BOOKING_HOSTS (see README).
// Needs GOOGLE_OAUTH_CLIENT_ID and GOOGLE_OAUTH_CLIENT_SECRET in the
// environment or in .env. The OAuth client must be of the type "Desktop app".
import http from 'node:http'
import { existsSync } from 'node:fs'
import { randomBytes } from 'node:crypto'

if (existsSync('.env')) process.loadEnvFile('.env')
const { GOOGLE_OAUTH_CLIENT_ID: clientId, GOOGLE_OAUTH_CLIENT_SECRET: clientSecret } = process.env
if (!clientId || !clientSecret) {
  console.error('Set GOOGLE_OAUTH_CLIENT_ID and GOOGLE_OAUTH_CLIENT_SECRET first.')
  process.exit(1)
}

const PORT = 8799
const redirect = `http://127.0.0.1:${PORT}/callback`
const state = randomBytes(16).toString('hex')
// The least the system needs: read when the calendar is busy, and write its own events.
const scope = ['https://www.googleapis.com/auth/calendar.events', 'https://www.googleapis.com/auth/calendar.freebusy'].join(' ')
const consent = new URL('https://accounts.google.com/o/oauth2/v2/auth')
consent.search = new URLSearchParams({ client_id: clientId, redirect_uri: redirect, response_type: 'code', scope, access_type: 'offline', prompt: 'consent', state })

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, redirect)
  if (url.pathname !== '/callback') { res.writeHead(404).end(); return }
  const done = (message, code = 0) => {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' }).end(`${message}\nYou can close this tab.`)
    server.close(() => process.exit(code))
  }
  if (url.searchParams.get('state') !== state || !url.searchParams.get('code')) return done('This request did not come from the connect script.', 1)
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: clientId, client_secret: clientSecret, code: url.searchParams.get('code'), grant_type: 'authorization_code', redirect_uri: redirect }),
  })
  const data = await response.json()
  if (!response.ok || !data.refresh_token) {
    console.error('Google did not return a refresh token:', data.error || response.status)
    return done('Connecting failed. See the terminal.', 1)
  }
  // The token is shown in the terminal only, never in the browser.
  console.log('\nRefresh token for this calendar (keep it secret):\n')
  console.log(data.refresh_token)
  console.log('\nAdd it as "refreshToken" for this person in BOOKING_HOSTS.')
  done('Connected. The refresh token is in the terminal.')
})
server.listen(PORT, '127.0.0.1', () => {
  console.log('Open this address, and sign in as the person whose calendar takes the calls:\n')
  console.log(consent.toString())
})
