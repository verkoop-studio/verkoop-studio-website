import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from 'react'
import { useLang } from '../../i18n/LanguageContext'
import type { BookingProps } from './Booking'

// The calendar and its styles are their own chunk: they load when a visitor reaches this step, not with the page.
const Booking = lazy(() => import('./Booking'))

/** A calendar that cannot load must never take the page down with it: the fallback shows instead. */
class Guard extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}

/** The booking calendar, loaded on demand. `fallback` shows when it fails to load and when booking is switched off. */
export default function BookingSlot(props: BookingProps) {
  const { lang } = useLang()
  // The calendar only exists in the browser. A prerendered page shows the loading line, and so does the first client render.
  const [mounted, setMounted] = useState(false)
  useEffect(() => { setMounted(true) }, [])
  const loading = <p className="hero-request-note" role="status">{lang === 'nl' ? 'De agenda laadt…' : 'Loading the calendar…'}</p>
  if (!mounted) return loading
  return (
    <Guard fallback={props.fallback ?? null}>
      <Suspense fallback={loading}>
        <Booking {...props} />
      </Suspense>
    </Guard>
  )
}
