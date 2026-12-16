import { useEffect, useRef } from 'react'
import { pageMeta, SITE_NAME, type PagePath } from '../content/meta.ts'

const SITE_URL = (import.meta.env.VITE_SITE_URL ?? '').replace(/\/$/, '')

/** Sets a <meta>/<link> attribute if the tag is in index.html. */
function setAttr(selector: string, attr: string, value: string) {
  document.head.querySelector(selector)?.setAttribute(attr, value)
}

/**
 * Per page: sets document.title, the meta description and the canonical / og:url (from
 * content/meta.ts), and after a route change (not on first load) moves focus to the page's h1,
 * so screen readers announce the new page and Tab continues from its top. Runs on the shown
 * location, so it fires at full cover, once the new page is in place.
 */
export function useRouteA11y(pathname: string) {
  // The page last handled: a repeat run for the same page (StrictMode) moves nothing.
  const last = useRef<string | null>(null)

  useEffect(() => {
    const meta = pageMeta[pathname as PagePath]
    document.title = meta?.title ?? SITE_NAME
    if (meta) {
      setAttr('meta[name="description"]', 'content', meta.description)
      const url = `${SITE_URL}${pathname}`
      setAttr('link[rel="canonical"]', 'href', url)
      setAttr('meta[property="og:url"]', 'content', url)
    }

    const firstLoad = last.current === null
    const samePage = last.current === pathname
    last.current = pathname
    if (firstLoad || samePage) return
    const h1 = document.querySelector<HTMLElement>('main h1')
    if (!h1) return
    if (!h1.hasAttribute('tabindex')) h1.setAttribute('tabindex', '-1')
    h1.focus({ preventScroll: true })
  }, [pathname])
}
