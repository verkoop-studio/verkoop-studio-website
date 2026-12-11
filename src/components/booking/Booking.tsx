import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useLang } from '../../i18n/LanguageContext'
import { getGa4Context, trackEvent } from '../../lib/analytics'
import { bookSlot, changeBooking, dayParts, fetchSlots, manageHref, readBooking, timeLabel, whenLabel, type Booked, type BookingDay, type Managed } from '../../lib/booking'
import SuccessCheck from '../brand/SuccessCheck'
import Field from '../brand/forms/Field'
import SubmitButton from '../brand/forms/SubmitButton'
import { formatPhone, validEmail, validName, validPhone } from '../brand/forms/validate'
import './booking.css'

const COPY = {
  nl: {
    title: 'Kies meteen een moment.',
    moveTitle: 'Kies een nieuw moment.',
    sub: (length: number) => `${length} minuten, via videogesprek. Alle uren in Belgische tijd.`,
    days: 'Dag', times: 'Uur', loading: 'De agenda laadt…',
    confirm: (when: string) => `Bevestig ${when}`, choose: 'Kies eerst een moment', pending: 'Even geduld…',
    move: (when: string) => `Verplaats naar ${when}`,
    taken: 'Dit moment is net ingenomen. Kies een ander moment.',
    failed: 'Boeken lukt even niet. Probeer opnieuw of mail stef@verkoop.studio.',
    limited: 'Te veel pogingen. Probeer het over tien minuten opnieuw.',
    already: 'Op dit e-mailadres staat al een gesprek. Verplaats het met de link in je bevestigingsmail.',
    fields: 'Vul de drie velden in om te bevestigen.',
    name: 'Naam', email: 'E-mailadres', phone: 'Telefoonnummer',
    nameError: 'Vul je naam in.', emailError: 'Dit e-mailadres klopt niet helemaal.', phoneError: 'Vul een telefoonnummer in, bijvoorbeeld 0470 12 34 56.',
    emailHint: 'Hier sturen we je bevestiging naartoe.', phoneHint: 'Alleen als het videogesprek niet lukt.',
    later: 'Liever dat wij bellen? Dan hoef je niets te doen. We contacteren je binnen 24 uur.',
    privacy: 'Privacybeleid',
    doneTitle: 'Je gesprek staat vast.', movedTitle: 'Je gesprek is verplaatst.',
    done: (when: string, host: string) => `${when}, met ${host}.`,
    doneMail: 'Je krijgt een bevestiging en een agenda-uitnodiging per mail.',
    manage: 'Verplaatsen of annuleren',
    current: (when: string, host: string) => `Je gesprek met ${host} staat op ${when}.`,
    cancel: 'Annuleer het gesprek', cancelSure: 'Ja, annuleer het gesprek', keep: 'Toch houden',
    cancelledTitle: 'Je gesprek is geannuleerd.', cancelled: 'Je krijgt hier geen mail meer over. Later toch een gesprek?', again: 'Kies een nieuw moment',
    gone: 'Deze link werkt niet meer. Het gesprek is voorbij, verplaatst of geannuleerd.',
    none: 'Er zijn de komende dagen geen vrije momenten.',
  },
  en: {
    title: 'Pick a time right away.',
    moveTitle: 'Pick a new time.',
    sub: (length: number) => `${length} minutes, by video call. All times are Belgian time.`,
    days: 'Day', times: 'Time', loading: 'Loading the calendar…',
    confirm: (when: string) => `Confirm ${when}`, choose: 'Pick a time first', pending: 'One moment…',
    move: (when: string) => `Move to ${when}`,
    taken: 'This time was just taken. Please pick another one.',
    failed: 'We couldn’t book this. Try again or email stef@verkoop.studio.',
    limited: 'Too many attempts. Please try again in ten minutes.',
    already: 'This email address already has a call. Move it with the link in your confirmation email.',
    fields: 'Fill in the three fields to confirm.',
    name: 'Name', email: 'Email address', phone: 'Phone number',
    nameError: 'Enter your name.', emailError: 'This email address doesn’t look quite right.', phoneError: 'Enter a phone number, for example 0470 12 34 56.',
    emailHint: 'We send your confirmation here.', phoneHint: 'Only if the video call does not work.',
    later: 'Prefer that we call you? Then you don’t have to do anything. We’ll contact you within 24 hours.',
    privacy: 'Privacy policy',
    doneTitle: 'Your call is booked.', movedTitle: 'Your call has moved.',
    done: (when: string, host: string) => `${when}, with ${host}.`,
    doneMail: 'You’ll get a confirmation and a calendar invitation by email.',
    manage: 'Move or cancel',
    current: (when: string, host: string) => `Your call with ${host} is on ${when}.`,
    cancel: 'Cancel the call', cancelSure: 'Yes, cancel the call', keep: 'Keep it',
    cancelledTitle: 'Your call is cancelled.', cancelled: 'You won’t get any more email about it. Want a call later after all?', again: 'Pick a new time',
    gone: 'This link no longer works. The call is over, moved or cancelled.',
    none: 'There are no free times in the coming days.',
  },
}

const upper = (value: string) => value.charAt(0).toUpperCase() + value.slice(1)

export interface BookingProps {
  /** known: the form before it already has the lead. open: the page asks for the lead. manage: move or cancel the booking the visitor opened from their mail. */
  mode: 'known' | 'open' | 'manage'
  formId: string
  lead?: { naam: string; email: string; telefoon: string }
  submissionId?: string
  /** Shown instead of the calendar when the booking system is off or cannot be reached. */
  fallback?: ReactNode
}

export default function Booking({ mode, formId, lead, submissionId, fallback = null }: BookingProps) {
  const { lang } = useLang()
  const t = COPY[lang]
  const [load, setLoad] = useState<'loading' | 'ready' | 'off' | 'gone'>('loading')
  const [days, setDays] = useState<BookingDay[]>([])
  const [length, setLength] = useState(30)
  const [current, setCurrent] = useState<Managed | null>(null)
  const [day, setDay] = useState('')
  const [start, setStart] = useState('')
  const [status, setStatus] = useState<'idle' | 'pending' | 'done' | 'cancelled'>('idle')
  const [booked, setBooked] = useState<Booked | null>(null)
  const [error, setError] = useState('')
  const [sure, setSure] = useState(false)
  const [values, setValues] = useState({ naam: '', email: '', telefoon: '' })
  const [attempted, setAttempted] = useState(false)
  const honeypot = useRef('')
  const viewed = useRef(false)
  const busy = useRef(false)

  async function refresh() {
    const data = await fetchSlots()
    if (!data) { setLoad('off'); return }
    setDays(data.days)
    setLength(data.length)
    setDay((chosen) => (data.days.some((item) => item.date === chosen) ? chosen : data.days[0]?.date ?? ''))
    setLoad('ready')
  }

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        if (mode === 'manage') {
          const found = await readBooking()
          if (!alive) return
          if (!found || found.past) { setLoad('gone'); return }
          setCurrent(found)
        }
        await refresh()
      } catch { if (alive) setLoad('off') }
    })()
    return () => { alive = false }
    // Runs once: the calendar is read when the step appears.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (load !== 'ready' || viewed.current) return
    viewed.current = true
    trackEvent('calendar_opened', { form_id: formId, placement: mode })
  }, [load, formId, mode])

  const person = mode === 'open' ? { naam: values.naam.trim(), email: values.email.trim(), telefoon: values.telefoon.trim() } : lead
  const personReady = mode !== 'open' || (validName(values.naam) && validEmail(values.email) && validPhone(values.telefoon))
  const when = start ? whenLabel(start, lang) : ''

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (busy.current || !start) return
    if (!personReady) { setAttempted(true); setError(t.fields); return }
    busy.current = true; setStatus('pending'); setError('')
    try {
      const answer = mode === 'manage'
        ? await changeBooking({ action: 'move', start })
        : await bookSlot({ ...person, start, lang, form_id: formId, submission_id: submissionId, company_website: honeypot.current, ga4: await getGa4Context().catch(() => undefined) })
      if ('error' in answer || !('start' in answer)) {
        const code = 'error' in answer ? answer.error : 'failed'
        if (code === 'slot_taken') { setStart(''); await refresh().catch(() => {}) }
        setError(code === 'slot_taken' ? t.taken : code === 'rate_limited' ? t.limited : code === 'already_booked' ? t.already : code === 'not_found' ? t.gone : t.failed)
        setStatus('idle')
        return
      }
      trackEvent('meeting_booked', { form_id: formId, method: mode === 'manage' ? 'website_booking_moved' : 'website_booking' })
      setBooked(answer)
      setStatus('done')
    } catch {
      setError(t.failed)
      setStatus('idle')
    } finally { busy.current = false }
  }

  async function cancel() {
    if (busy.current) return
    busy.current = true; setStatus('pending'); setError('')
    try {
      const answer = await changeBooking({ action: 'cancel' })
      if ('cancelled' in answer) setStatus('cancelled')
      else { setError('error' in answer && answer.error === 'not_found' ? t.gone : t.failed); setStatus('idle') }
    } catch { setError(t.failed); setStatus('idle') } finally { busy.current = false }
  }

  if (load === 'off') return <>{fallback}</>
  if (load === 'gone') return <div className="vs-book"><p className="vs-book-lead" role="status">{t.gone}</p><Link className="vs-book-link" to="/gesprek">{t.again}</Link></div>
  if (load === 'loading') return <div className="vs-book" aria-busy="true"><p className="vs-book-sub" role="status">{t.loading}</p><div className="vs-book-skeleton" aria-hidden="true" /></div>

  if (status === 'cancelled') {
    return (
      <div className="vs-book vs-book-done" role="status">
        <h3 className="vs-book-title">{t.cancelledTitle}</h3>
        <p className="vs-book-lead">{t.cancelled}</p>
        <Link className="vs-book-link" to="/gesprek">{t.again}</Link>
      </div>
    )
  }

  if (status === 'done' && booked) {
    return (
      <div className="vs-book vs-book-done" role="status">
        {mode !== 'known' && <SuccessCheck />}
        <h3 className="vs-book-title">{mode === 'manage' ? t.movedTitle : t.doneTitle}</h3>
        <p className="vs-book-when">{upper(t.done(whenLabel(booked.start, lang), booked.host))}</p>
        <p className="vs-book-lead">{t.doneMail}</p>
        <a className="vs-book-link" href={manageHref(booked.manage)}>{t.manage}</a>
      </div>
    )
  }

  const slots = days.find((item) => item.date === day)?.slots ?? []
  const pending = status === 'pending'
  return (
    <div className="vs-book">
      <h3 className="vs-book-title">{mode === 'manage' ? t.moveTitle : t.title}</h3>
      {current && <p className="vs-book-when">{t.current(whenLabel(current.start, lang), current.host)}</p>}
      <p className="vs-book-sub">{t.sub(length)}</p>
      {days.length === 0 ? <p className="vs-book-lead" role="status">{t.none}</p> : (
        <>
          <div className="vs-book-days" role="group" aria-label={t.days}>
            {days.map((item) => {
              const parts = dayParts(item.date, lang)
              return (
                <button key={item.date} type="button" className="vs-book-day" aria-pressed={item.date === day} aria-label={parts.long} disabled={pending}
                  onClick={() => { setDay(item.date); setStart(''); setError('') }}>
                  <span>{parts.weekday}</span><b>{parts.day}</b><span>{parts.month}</span>
                </button>
              )
            })}
          </div>
          <div className="vs-book-times" role="group" aria-label={t.times}>
            {slots.map((iso) => (
              <button key={iso} type="button" className="vs-book-time" aria-pressed={iso === start} disabled={pending}
                onClick={() => { setStart(iso); setError(''); trackEvent('booking_slot_chosen', { form_id: formId }) }}>
                {timeLabel(iso, lang)}
              </button>
            ))}
          </div>
        </>
      )}
      <form className="vs-book-form" onSubmit={submit} noValidate data-clarity-mask="true">
        {mode === 'open' && start && (
          <div className="vs-book-fields">
            <Field name="naam" label={t.name} autoComplete="name" icon="person" disabled={pending}
              value={values.naam} onValueChange={(v) => setValues((prev) => ({ ...prev, naam: v }))} validate={validName} message={t.nameError} showError={attempted} />
            <Field name="email" type="email" inputMode="email" label={t.email} autoComplete="email" icon="mail" hint={t.emailHint} disabled={pending}
              value={values.email} onValueChange={(v) => setValues((prev) => ({ ...prev, email: v }))} validate={validEmail} message={t.emailError} showError={attempted} />
            <Field name="telefoon" type="tel" inputMode="tel" label={t.phone} autoComplete="tel" maxLength={60} icon="phone" prefix="BE" hint={t.phoneHint} disabled={pending}
              value={values.telefoon} onValueChange={(v) => setValues((prev) => ({ ...prev, telefoon: v }))} validate={validPhone} format={formatPhone} message={t.phoneError} showError={attempted} />
          </div>
        )}
        {mode === 'open' && (
          <div className="hero-request-trap" aria-hidden="true"><label>Website<input tabIndex={-1} autoComplete="off" onChange={(e) => { honeypot.current = e.target.value }} /></label></div>
        )}
        {error && <p className="hero-request-error" role="alert">{error}</p>}
        {days.length > 0 && (
          <SubmitButton
            state={pending ? 'pending' : start && personReady ? 'ready' : 'locked'}
            label={start ? (mode === 'manage' ? t.move(when) : t.confirm(when)) : t.choose}
            pendingLabel={t.pending}
          />
        )}
      </form>
      {mode === 'known' && <p className="vs-book-note">{t.later}</p>}
      {mode === 'open' && <p className="vs-book-note"><Link to="/privacy">{t.privacy}</Link></p>}
      {mode === 'manage' && (
        <div className="vs-book-cancel">
          {sure ? (
            <>
              {/* "Keep it" sits where the first button was, so a double click never cancels. */}
              <button type="button" className="vs-book-quiet" onClick={() => setSure(false)} disabled={pending}>{t.keep}</button>
              <button type="button" className="vs-book-danger" onClick={cancel} disabled={pending}>{t.cancelSure}</button>
            </>
          ) : <button type="button" className="vs-book-quiet" onClick={() => setSure(true)} disabled={pending}>{t.cancel}</button>}
        </div>
      )}
    </div>
  )
}
