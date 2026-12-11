/* eslint-disable react/only-export-components -- Build-only entry; never used by Fast Refresh. */
import { renderToString } from 'react-dom/server'
import { articles } from './data/articles'
import App from './App'
import { LanguageProvider } from './i18n/LanguageContext'
import { services } from './data/services'
import { cases } from './data/cases'
import { giveaway } from './data/giveaway'
import { crmLanding } from './data/crmLanding'
import { performance } from './data/performance'
export { SITE_URL } from './lib/site'
export { DEFERRED_STYLES, PAGE_STYLES } from './lib/deferredStyles'
export const routes = ['/', '/blog', ...articles.map(a => `/blog/${a.slug}`), '/cases', '/agency', '/contact', '/gesprek', '/prijzen', '/privacy', '/voorwaarden', '/funnel-audit', giveaway.path, performance.path, crmLanding.path, ...services.map(s => `/${s.slug}`), ...cases.map(c => `/cases/${c.slug}`)]
/** Pages that exist but stay out of the sitemap: they only make sense with a personal link. */
export const hiddenRoutes = ['/gesprek/wijzigen']
export function render(location: string, lang: 'nl' | 'en' = 'nl') {
  return renderToString(<LanguageProvider initialLang={lang}><App location={location} /></LanguageProvider>)
}

export { faqItems } from './data/faq'
export { articles } from './data/articles'
