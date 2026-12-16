import { useEffect, useRef } from 'react'

const SITE = 'First Light'
const titles: Record<string, string> = {
  '/': `${SITE} — Coffee at first light`,
  '/menu': `Menu — ${SITE}`,
}

/**
 * Per page: sets document.title and, after a route change (not on first load), moves focus to the
 * page's h1, so screen readers announce the new page and Tab continues from its top. Runs on the
 * shown location, so it fires at full cover, once the new page is in place.
 */
export function useRouteA11y(pathname: string) {
  // The page last handled: a repeat run for the same page (StrictMode) moves nothing.
  const last = useRef<string | null>(null)

  useEffect(() => {
    document.title = titles[pathname] ?? SITE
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
