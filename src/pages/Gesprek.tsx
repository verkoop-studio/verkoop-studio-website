import { motion } from 'motion/react'
import BookingSlot from '../components/booking/BookingSlot'
import Cta from '../components/brand/Cta'
import SplitHeadline from '../components/brand/SplitHeadline'
import { useArrive } from '../components/brand/useArrive'
import Seo from '../components/Seo'
import { introCallSteps, introCallTitle } from '../data/introCall'
import { useLang } from '../i18n/LanguageContext'
import { PAGES_STYLES, usePageStyles } from '../lib/deferredStyles'
import stefSmall from '../assets/stef-desk-640.webp'

const COPY = {
  nl: {
    seoTitle: 'Plan een gesprek',
    seoDescription: 'Kies zelf een moment voor een kennismaking met Verkoop Studio. We bespreken je doel en wat vandaag vastloopt.',
    label: 'Gesprek',
    title: [{ text: 'Kies zelf' }, { text: 'een moment.', tone: 'accent' as const }],
    body: 'Plan je kennismaking rechtstreeks in onze agenda. Je krijgt meteen een bevestiging per mail.',
    who: 'Je spreekt met iemand van het team, niet met een verkoper.',
    off: 'De agenda is even niet bereikbaar. Stuur je aanvraag via het formulier, dan contacteren we je binnen 24 uur.',
    offCta: 'Naar het formulier',
    manageTitle: [{ text: 'Je gesprek' }, { text: 'wijzigen.', tone: 'accent' as const }],
    manageSeo: 'Gesprek wijzigen',
    manageDescription: 'Verplaats of annuleer je kennismaking met Verkoop Studio.',
    manageBody: 'Kies een ander moment of annuleer het gesprek. Je krijgt een nieuwe bevestiging per mail.',
    manageOff: 'We vinden je gesprek niet. Open de link uit je bevestigingsmail opnieuw, of mail stef@verkoop.studio.',
  },
  en: {
    seoTitle: 'Book a call',
    seoDescription: 'Pick a time for an intro call with Verkoop Studio. We discuss your goal and what is stuck today.',
    label: 'Call',
    title: [{ text: 'Pick a time' }, { text: 'yourself.', tone: 'accent' as const }],
    body: 'Book your intro call straight into our calendar. You get a confirmation by email right away.',
    who: 'You talk to someone on the team, not to a salesperson.',
    off: 'The calendar can’t be reached right now. Send your enquiry through the form and we’ll contact you within 24 hours.',
    offCta: 'Go to the form',
    manageTitle: [{ text: 'Change' }, { text: 'your call.', tone: 'accent' as const }],
    manageSeo: 'Change your call',
    manageDescription: 'Move or cancel your intro call with Verkoop Studio.',
    manageBody: 'Pick another time or cancel the call. You get a new confirmation by email.',
    manageOff: 'We can’t find your call. Open the link in your confirmation email again, or email stef@verkoop.studio.',
  },
}

/** /gesprek books a call. /gesprek/wijzigen moves or cancels the call a visitor opened from their mail. */
export default function Gesprek({ manage = false }: { manage?: boolean }) {
  usePageStyles(PAGES_STYLES)
  const { lang } = useLang()
  const t = COPY[lang]
  const arrive = useArrive()
  return (
    <div className="vs-page ct-page">
      <Seo
        title={manage ? t.manageSeo : t.seoTitle}
        description={manage ? t.manageDescription : t.seoDescription}
        path={manage ? '/gesprek/wijzigen' : '/gesprek'}
        noindex={manage}
      />
      <section className="vs-wrap ct-book" aria-labelledby="gesprek-title">
        <div className="ct-copy">
          <motion.p className="vs-label" {...arrive(0)}>{t.label}</motion.p>
          <SplitHeadline as="h1" id="gesprek-title" className="vs-h1 ct-h1" parts={manage ? t.manageTitle : t.title} onMount />
          <motion.p className="vs-lead" {...arrive(0.55)}>{manage ? t.manageBody : t.body}</motion.p>
          {!manage && (
            <motion.div className="ct-call" {...arrive(0.7)}>
              <h2 className="ct-call-title">{introCallTitle[lang]}</h2>
              <ol>
                {introCallSteps[lang].map(([title, line], i) => (
                  <li key={title}><span className="ct-call-num">0{i + 1}</span><span><b>{title}</b>{line}</span></li>
                ))}
              </ol>
            </motion.div>
          )}
          {!manage && (
            <motion.div className="ct-who" {...arrive(0.8)}>
              <img src={stefSmall} alt="" width={56} height={56} decoding="async" />
              <span><strong>Stef Keppens</strong><em>{t.who}</em></span>
            </motion.div>
          )}
        </div>
        <div className="ct-panel">
          <div className="hero-request">
            {manage ? (
              <BookingSlot mode="manage" formId="gesprek-wijzigen" fallback={<p className="vs-lead" role="status">{t.manageOff}</p>} />
            ) : (
              <BookingSlot
                mode="open" formId="gesprek"
                fallback={<div className="gs-off"><p role="status">{t.off}</p><Cta to="/contact">{t.offCta}</Cta></div>}
              />
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
