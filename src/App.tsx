import { BrowserRouter, StaticRouter, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Blog from './pages/Blog'
import Home from './pages/Home'
import NotFound from './pages/NotFound'
import ServicePage from './pages/ServicePage'
import CasesIndex from './pages/CasesIndex'
import CaseStudyPage from './pages/CaseStudyPage'
import FunnelAudit from './pages/FunnelAudit'
import OverStef from './pages/OverStef'
import Contact from './pages/Contact'
import Pricing from './pages/Pricing'
import LegalPage from './pages/LegalPage'
import GratisWebsite from './pages/GratisWebsite'
import SalesCrm from './pages/SalesCrm'
import Performance from './pages/Performance'
import Gesprek from './pages/Gesprek'

export default function App({ location }: { location?: string }) {
  const Router = location ? StaticRouter : BrowserRouter
  return (
    <Router location={location ?? "/"}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="blog" element={<Blog />} />
          <Route path="blog/:slug" element={<Blog />} />

          <Route path="landing-pages" element={<ServicePage slug="landing-pages" />} />
          <Route path="funnels" element={<ServicePage slug="funnels" />} />
          <Route path="meta-ads" element={<ServicePage slug="meta-ads" />} />
          <Route path="google-ads" element={<ServicePage slug="google-ads" />} />
          <Route path="ecommerce-conversie" element={<ServicePage slug="ecommerce-conversie" />} />
          <Route path="ai-automatiseringen" element={<ServicePage slug="ai-automatiseringen" />} />
          <Route path="distributie" element={<ServicePage slug="distributie" />} />

          <Route path="cases" element={<CasesIndex />} />
          <Route path="cases/pinacello" element={<CaseStudyPage slug="pinacello" />} />
          <Route path="cases/e-kart" element={<CaseStudyPage slug="e-kart" />} />
          <Route path="cases/nooms" element={<CaseStudyPage slug="nooms" />} />
          <Route path="cases/healthfactor" element={<CaseStudyPage slug="healthfactor" />} />
          <Route path="cases/olearys" element={<CaseStudyPage slug="olearys" />} />

          <Route path="funnel-audit" element={<FunnelAudit />} />
          <Route path="gratis-website" element={<GratisWebsite />} />
          <Route path="crm" element={<SalesCrm />} />
          <Route path="performance" element={<Performance />} />
          <Route path="agency" element={<OverStef />} />
          <Route path="email-marketing" element={<ServicePage slug="email-marketing" />} />
          <Route path="data-analytics" element={<ServicePage slug="data-analytics" />} />
          <Route path="websites" element={<ServicePage slug="websites" />} />
          <Route path="software" element={<ServicePage slug="software" />} />
          <Route path="over-stef" element={<OverStef />} />
          <Route path="contact" element={<Contact />} />
          <Route path="gesprek" element={<Gesprek />} />
          <Route path="gesprek/wijzigen" element={<Gesprek manage />} />
          <Route path="prijzen" element={<Pricing />} />
          <Route path="privacy" element={<LegalPage slug="privacy" />} />
          <Route path="voorwaarden" element={<LegalPage slug="terms" />} />

          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Router>
  )
}
