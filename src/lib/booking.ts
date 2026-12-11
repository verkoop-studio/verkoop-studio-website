import type { Lang } from '../data/types'

/** The studio's time zone. Every moment on the booking pages is shown in it, and says so. */
const TZ = 'Europe/Brussels'

export interface BookingDay { date: string; slots: string[] }
export interface Booked { start: string; length: number; host: string; manage: string; first_name: string }
export interface Managed { start: string; length: number; host: string; first_name: string; past: boolean }

const locale = (lang: Lang) => (lang === 'nl' ? 'nl-BE' : 'en-GB')

/** "di", "15" and "dec" for a YYYY-MM-DD date. */
export function dayParts(date: string, lang: Lang) {
  const at = new Date(`${date}T12:00:00Z`)
  const part = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale(lang), { timeZone: 'UTC', ...options }).format(at).replace('.', '')
  return { weekday: part({ weekday: 'short' }), day: part({ day: 'numeric' }), month: part({ month: 'short' }), long: part({ weekday: 'long', day: 'numeric', month: 'long' }) }
}

/** "14:00" */
export function timeLabel(iso: string, lang: Lang) {
  return new Intl.DateTimeFormat(locale(lang), { timeZone: TZ, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(iso))
}

/** "dinsdag 15 december om 14:00" */
export function whenLabel(iso: string, lang: Lang) {
  const day = new Intl.DateTimeFormat(locale(lang), { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(iso))
  return `${day} ${lang === 'nl' ? 'om' : 'at'} ${timeLabel(iso, lang)}`
}

async function json(response: Response) {
  try { return await response.json() } catch { return {} }
}

/** Where the "move or cancel" link points: the server stores the signed link in a cookie and shows the manage page. */
export const manageHref = (token: string) => `/api/booking/open?t=${encodeURIComponent(token)}`

/** The open slots. `null` means the booking system is switched off, so the page shows its fallback. */
export async function fetchSlots(): Promise<{ length: number; days: BookingDay[] } | null> {
  const response = await fetch('/api/booking/slots', { signal: AbortSignal.timeout(15_000) })
  if (response.status === 503) return null
  const data = await json(response)
  if (!response.ok || !Array.isArray(data.days)) throw new Error('slots_failed')
  return { length: Number(data.length) || 30, days: data.days }
}

export type BookingAnswer = ({ ok: true } & Booked) | { ok?: false; error: string }

export async function bookSlot(body: Record<string, unknown>): Promise<BookingAnswer> {
  const response = await fetch('/api/booking', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(25_000), body: JSON.stringify(body),
  })
  const data = await json(response)
  return response.ok && data.ok === true && typeof data.start === 'string' ? data : { error: data.error || 'failed' }
}

/** The booking the visitor opened through the link in their mail. The server knows which one from a cookie. */
export async function readBooking(): Promise<Managed | null> {
  const response = await fetch('/api/booking/manage', { signal: AbortSignal.timeout(15_000) })
  if (response.status === 404 || response.status === 503) return null
  const data = await json(response)
  if (!response.ok || data.ok !== true) throw new Error('manage_failed')
  return data
}

export async function changeBooking(body: { action: 'move' | 'cancel'; start?: string }): Promise<BookingAnswer | { ok: true; cancelled: true }> {
  const response = await fetch('/api/booking/manage', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(25_000), body: JSON.stringify(body),
  })
  const data = await json(response)
  return response.ok && data.ok === true ? data : { error: data.error || 'failed' }
}
