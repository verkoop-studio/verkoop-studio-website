import { useLang } from '../../i18n/LanguageContext'
import Reveal from '../brand/Reveal'
import TextLink from '../brand/TextLink'
import RollingNumber from '../brand/RollingNumber'

const COPY = {
  nl: { body: 'ROAS over 30 dagen bij Pinacello. Van bijna geen online omzet naar een vaste inkomstenbron, met campagnes, landingspagina’s en conversie in één e-commerce verkoopmotor.', link: 'Lees de case' },
  en: { body: 'ROAS over 30 days at Pinacello. From almost no online revenue to a steady income stream, with campaigns, landing pages and conversion in one ecommerce sales engine.', link: 'Read the case' },
}

export default function ResultBand() {
  const { lang } = useLang()
  const t = COPY[lang]
  return (
    <section className="vs-wrap" aria-label="Pinacello" style={{ paddingBottom: 'clamp(72px, 10vw, 128px)' }}>
      <div className="vs-result">
        <div className="vs-result-figure">
          <RollingNumber value={7.87} separator={lang === 'nl' ? ',' : '.'} />
        </div>
        <Reveal>
          <p className="vs-lead">{t.body}</p>
          <p style={{ margin: '18px 0 0' }}><TextLink to="/cases/pinacello">{t.link}</TextLink></p>
        </Reveal>
      </div>
    </section>
  )
}
