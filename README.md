# Verkoop Studio

![Verkoop Studio](public/logo.svg)

Marketing agency website for Verkoop Studio, Lochristi. Canonical production origin: **https://verkoop.studio**.

## Development and deployment

Requires Node.js 20+.

```sh
npm ci
npm run dev
```

Production uses the Express server, including lead capture:

```sh
npm run build
npm run lint
npm run test:seo
npm start
```

The build creates client assets and pre-renders every public service, case and agency page as Dutch HTML. React hydrates these pages and restores a visitor's saved language after hydration. English remains a visitor language toggle, not a separate indexable URL set.

Configure the lead integration using `.env.example` and the deployment environment. Never commit credentials. SEO tests disable email credentials and do not submit leads. They start a temporary server on port 18791.

## Search and AI discovery

- `VITE_SITE_URL` is a build-time setting, defaulting to `https://verkoop.studio`. Rebuild if the official domain changes.
- Each page provides its content, title, description, canonical URL, social metadata and JSON-LD in the initial HTML.
- The build generates `/sitemap.xml` and `/robots.txt` from the same route list as the pre-rendered pages.
- Structured data describes the studio, website, services and breadcrumbs using visible, factual content. No fabricated ratings, addresses or performance claims are added for search.
- Unknown URLs return HTTP 404 with `noindex`. `/over-stef` permanently redirects to `/agency`; trailing slashes redirect to the canonical route.
- Deploy with `npm start`, not an unconditional SPA fallback, so route HTML and HTTP statuses are preserved.

After deployment, submit `https://verkoop.studio/sitemap.xml` in Google Search Console and Bing Webmaster Tools. Verify the deployed homepage, a service page and a case with URL Inspection. Ensure the domain/CDN allows search crawlers; repository robots rules cannot override a firewall or CDN challenge. Redirect alternate hostnames to the official origin in the hosting configuration.

These foundations support SEO and AI search discovery; indexing, rankings and AI citations are determined by the search platforms and are not guaranteed.


## Website enquiries → Sales CRM

The Express `/api/lead` handler forwards validated enquiries to the CRM before sending existing email notifications. Configure these **server-only** variables in `.env` locally or Railway Variables in production:

- `CRM_INBOUND_URL`: full CRM endpoint URL ending in `/api/public/inbound-lead`. Local development uses `http://127.0.0.1:5174/api/public/inbound-lead`; production requires a publicly reachable HTTPS CRM deployment.
- `CRM_INBOUND_TOKEN`: the CRM website-intake token. Never prefix this with `VITE_` or commit its value.

Start the CRM, run `npm run dev:server`, then run `npm run dev` for the website. The website dev server proxies `/api` to port 8787. `.env` loads automatically in the Express server; existing process environment variables take precedence.

New contacts enter the CRM as Website / New, with qualification answers in notes. An existing email is matched by the CRM endpoint. A stated monthly budget is not used as an estimated deal value. If a configured CRM is unavailable, the form reports failure instead of claiming the lead was saved. Existing email notifications and confirmations run after successful CRM capture.

Run `npm run test:crm` for mapping, authentication, oversized-input and failure-response checks. Never use real visitor addresses for automated delivery tests.

## Booking a call

A visitor picks a slot for an intro call in the studio's own calendar: as the last step of an enquiry form, or on `/gesprek`. The system is `server-booking.js`. It has no database. Google Calendar is the only store.

- **Free slots** are the working hours minus what each host's calendar calls busy (`GET /api/booking/slots`). With more than one host, a slot is open while one of them is free, and the hosts take turns by day.
- **A booking** is a calendar event in the host's calendar with the visitor as a guest (`POST /api/booking`). Google sends the invitation and adds a Meet link. Resend sends a confirmation, a reminder the day before, and a notification to the host and `LEAD_TO`. The CRM gets a note on the lead, plus the call as a `booking` object (kind, start, host), so a CRM that knows the field can set the stage and the next step. One address holds one upcoming call, and only the signed link can move it: an e-mail address alone proves nothing. New bookings are rationed per visitor (4 in ten minutes, 8 in a day) and for the whole site (20 in an hour), because a booking takes a slot and sends mail in the studio's name.
- **Moving and cancelling** go through a signed link in the mails and in the invitation. `GET /api/booking/open` puts the link in an HttpOnly cookie for one hour and shows `/gesprek/wijzigen`, so the link never sits in a page address that analytics read.
- **Switched off** (no `BOOKING_HOSTS`, no `BOOKING_SECRET`, or no Google credentials) every route answers 503, the forms show their old thank-you text, and `/gesprek` points to the contact form.

Set it up once:

1. In Google Cloud, enable the Google Calendar API and create an OAuth client of the type "Desktop app". Publish the consent screen. In "Testing" Google lets a refresh token expire after seven days.
2. Put `GOOGLE_OAUTH_CLIENT_ID` and `GOOGLE_OAUTH_CLIENT_SECRET` in `.env`. Run `node scripts/booking-connect.mjs` and sign in as the person who takes the calls. The refresh token appears in the terminal. Do this once per host.
3. Set `BOOKING_HOSTS`, `BOOKING_SECRET` and the two Google variables in Railway. `.env.example` has the format and the optional settings: hours, days, call length, notice and how far ahead.
4. In Resend, create a number contact property `meeting_booked`. The booking sets it to 1 and a cancellation to 0, so the follow-up automation can skip a lead who has a call.

Look at the pages without Google: `BOOKING_FAKE=1` with any `BOOKING_HOSTS` and `BOOKING_SECRET` uses a calendar in memory. It is ignored on Railway. Run `node --test tests/booking.test.mjs` for the slots, the links and the routes.

Limits are in memory per server instance, and so is the lock that stops two visitors from taking one slot. Use shared storage before running more than one replica.

## Newsletter popup → Resend

The compact NL/EN popup appears after 12 seconds, waits while visitors use another
form or chat, and is excluded from `/contact` and `/funnel-audit`. Closing it hides
it for 30 days; a successful signup hides it for one year in that browser.
On phones (up to 600px), only a small “Tips in je inbox” pill appears automatically;
the form opens on tap. The footer's newsletter button opens it on demand on any
page, including when a stored dismissal suppresses the automatic popup.

`POST /api/newsletter` uses the existing server-only `RESEND_API_KEY` (full access).
Contacts enter **Website nieuwsbrief** (`77506f2d-d387-4e75-97aa-bbaa003e7e0f`).
The `newsletter_consent` string property records timestamp, source, language,
version and checkbox text. This is single opt-in with an unchecked required
checkbox; no email or enquiry automation is triggered. Existing unsubscribes
are preserved and directed to contact the studio. Future newsletters should use
Resend Broadcasts with the unsubscribe link.

The endpoint validates input, checks a honeypot and limits requests per email
and IP. Limits are in-memory per server instance; use shared storage when scaling
to multiple replicas. Railway's final proxy is trusted for the client IP.
Run `node --test tests/newsletter.test.mjs` for isolated integration tests.

## Production domain migration

Connect `verkoop.studio` (and optionally `www.verkoop.studio`) to the existing Railway service and apply the DNS targets shown by Railway. Set `VITE_SITE_URL=https://verkoop.studio` in Railway before rebuilding. Redirect the old host to the new origin while preserving paths and query parameters. The verified legacy email sender remains in place until the new sending domain is verified in Resend; then set `LEAD_FROM` and `LEAD_REPLY_FROM` to the verified new address.

## OpenAI lead measurement

Confirmed contact/enquiry submissions send `lead_created` from the browser and, when configured, from the server to pixel `RVGNA5NGiGauDpbp33VAqq`. Set the server-only `OPENAI_CONVERSIONS_API_KEY` in Railway Variables using the Conversions API key from Ads Manager. Never use a `VITE_` variable or commit the key. An empty key disables only server delivery.

The server returns `openai_event_id`; the browser uses it as the Pixel `event_id`, matching the CAPI `id` to avoid counting the same lead twice. Retries reuse the event ID and timestamp. Events contain `customer_action`, server time, and a same-origin page URL with query and fragment removed (falling back to `/contact`). No customer details or form answers are sent. Matching identifiers are not added by this integration.

Delivery is best-effort: two attempts with two-second timeouts and a short backoff for network errors, 429s and 5xx responses. A failure never changes a saved lead into a failed form and logs only a failure category/status. There is no persistent retry queue. Test with `node --test tests/openai-conversions.test.mjs tests/lead-tracking.test.mjs`; use `validate_only: true` for authenticated API smoke tests to avoid creating fake leads.

Reference: https://developers.openai.com/ads/conversions-api

## Google Analytics lead measurement

Successful newsletter popup subscriptions also send GA4 `generate_lead` and Meta `Lead`, using `form_id: newsletter-popup`, GA4 `method: newsletter_signup` and Meta `content_name: Newsletter signup`. These fire only after `/api/newsletter` confirms storage in the newsletter segment. Opening the popup, failed requests and honeypot acknowledgements do not count. A stable browser submission ID deduplicates repeated callbacks independently per destination; email and consent text are never sent to analytics. Growth-analysis enquiries keep their existing form IDs. In GA4, inspect `generate_lead` in Realtime/DebugView and use `form_id` to distinguish the sources (register an event-scoped custom dimension for reporting if needed). Google Ads conversion imports/settings are separate from this website change.

The shared HTML initializes `G-VRKJP8K3SD` alongside the existing GA4 property using one asynchronous Google tag loader. A successful `/api/lead` receipt with persisted contact capture sends `generate_lead` explicitly to `G-VRKJP8K3SD`. Only `method` and `form_id` are included; contact details and free-text answers are excluded. Submission IDs deduplicate browser events in memory/session storage and are not sent to Google. Rejected requests and honeypot acknowledgements do not count as leads.

Run `node --test tests/analytics.test.mjs` for conversion checks. In the target GA4 property, mark `generate_lead` as a key event if it should count as a conversion. Receiving events and marking key events are separate settings. The website forwards optional Google-generated client/session IDs to the CRM with the successful enquiry. The CRM separately queues `meeting_booked` when the attributed lead enters the Meeting booked stage. This server integration requires its company-specific Measurement Protocol secret and activation; it does not fire from merely opening a calendar or submitting the form. Analytics blocked by the visitor does not produce a fabricated ID.
