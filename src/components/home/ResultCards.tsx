import { motion, useReducedMotion } from 'motion/react'
import { Dumbbell, Flag, Leaf, ShoppingBag, Trophy } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cases } from '../../data/cases'
import { RESULTS, type Figure } from '../../data/workResults'
import { useLang } from '../../i18n/LanguageContext'
import { trackEvent } from '../../lib/analytics'
import Cta from '../brand/Cta'
import RollingNumber from '../brand/RollingNumber'
import SplitHeadline from '../brand/SplitHeadline'
import { EASE, VIEWPORT } from '../brand/motion'

const COPY = {
  nl: {
    title: [{ text: 'Wat onze klanten' }, { text: 'bereikten', tone: 'accent' as const }],
    lead: 'Vijf samenwerkingen die vandaag allemaal lopen. We tonen alleen cijfers die de cases zelf publiceren; waar nog geen gevalideerd cijfer is, tonen we er geen.',
    live: 'Lopende samenwerking',
    all: 'Bekijk alle cases',
    read: 'Lees de case',
  },
  en: {
    title: [{ text: 'What our clients' }, { text: 'achieved', tone: 'accent' as const }],
    lead: 'Five collaborations, all running today. We only show figures the cases publish themselves; where there is no validated figure yet, we show none.',
    live: 'Ongoing collaboration',
    all: 'View all cases',
    read: 'Read the case',
  },
}

/**
 * One card per case, all of them running collaborations. Figures come from workResults.ts, the same ones
 * the case pages state. Cases without a validated figure yet name the work itself instead of a number.
 */
const CARDS: { slug: string; icon: typeof Flag; line: Record<'nl' | 'en', string>; figures: Figure[] }[] = [
  { slug: 'pinacello', icon: ShoppingBag, line: { nl: 'Online verkoop als vaste inkomstenbron', en: 'Online sales as a steady income stream' }, figures: RESULTS.pinacello.slice(0, 2) },
  { slug: 'nooms', icon: Leaf, line: { nl: 'Pre-sale volledig uitverkocht', en: 'Pre-sale sold out completely' }, figures: RESULTS.nooms },
  {
    slug: 'e-kart',
    icon: Flag,
    line: { nl: 'Van zin in een race naar een boeking', en: 'From the thrill of racing to a booking' },
    figures: [{ text: { nl: 'B2C + B2B', en: 'B2C + B2B' }, label: { nl: 'rijders en bedrijfsgroepen, elk met een eigen route', en: 'drivers and company groups, each with their own route' } }],
  },
  {
    slug: 'olearys',
    icon: Trophy,
    line: { nl: 'De volledige flow, van advertentie tot e-mail', en: 'The full flow, from ad to email' },
    figures: [{ text: { nl: 'Ads → e-mail', en: 'Ads → email' }, label: { nl: 'advertenties, landingspagina’s, funnels en e-mailmarketing', en: 'ads, landing pages, funnels and email marketing' } }],
  },
  {
    slug: 'healthfactor',
    icon: Dumbbell,
    line: { nl: 'Een gezicht bij de gym', en: 'A face behind the gym' },
    figures: [{ text: { nl: 'Persoonlijk', en: 'Personal' }, label: { nl: 'videoadvertentie, gefilmd in de gym', en: 'video ad, filmed in the gym' } }],
  },
]

/** Every case as a tall card: the client, the outcome in one line, the figures, and the client's site on a stack of paper. */
export default function ResultCards() {
  const { lang } = useLang()
  const t = COPY[lang]
  const reduce = useReducedMotion()
  const rise = (delay: number, y = 26) =>
    reduce ? {} : { initial: { opacity: 0, y }, whileInView: { opacity: 1, y: 0 }, viewport: VIEWPORT, transition: { duration: 0.8, delay, ease: EASE } }

  return (
    <section className="vs-wrap vs-section rc" aria-labelledby="results-title">
      <div className="rc-head">
        <SplitHeadline id="results-title" className="vs-h2" parts={t.title} />
        <motion.p className="rc-lead" {...rise(0.15, 12)}>{t.lead}</motion.p>
        <motion.span className="rc-rule" aria-hidden="true" initial={reduce ? false : { scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={VIEWPORT} transition={{ duration: 0.9, delay: 0.25, ease: EASE }} />
      </div>
      <ul className="rc-cards">
        {CARDS.map((card, i) => {
          const study = cases.find((item) => item.slug === card.slug)
          if (!study) return null
          const Icon = card.icon
          return (
            <motion.li key={card.slug} {...rise(0.3 + i * 0.12)}>
              <Link to={`/cases/${card.slug}`} className={`rc-card rc-card--${i}`} onClick={() => trackEvent('case_viewed', { case: card.slug, placement: 'home_bento' })}>
                <span className="rc-top">
                  <span className="rc-name"><em className="rc-live"><i aria-hidden="true" />{t.live}</em><b>{study.name}</b><span>{card.line[lang]}</span></span>
                  <span className="rc-mark" aria-hidden="true"><Icon size={20} strokeWidth={1.6} /></span>
                </span>
                <span className={`rc-stats${card.figures.length === 1 ? ' rc-stats--one' : ''}`}>
                  {card.figures.map((figure) => (
                    <span className="rc-stat" key={figure.label.en}>
                      <b>{figure.text ? figure.text[lang] : <RollingNumber value={figure.value ?? 0} prefix={figure.prefix} suffix={figure.suffix} separator={lang === 'nl' ? ',' : '.'} />}</b>
                      <span>{figure.label[lang]}</span>
                    </span>
                  ))}
                </span>
                <span className="rc-photo">
                  <i aria-hidden="true" /><i aria-hidden="true" />
                  <img src={study.image} alt="" width={640} height={427} loading="lazy" decoding="async" />
                  <span className="rc-read">{t.read}</span>
                </span>
              </Link>
            </motion.li>
          )
        })}
      </ul>
      <motion.p className="rc-more" {...rise(0.7, 14)}><Cta to="/cases">{t.all}</Cta></motion.p>
    </section>
  )
}
