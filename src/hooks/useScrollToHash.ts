import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * Scrolls to the element named by the URL hash once the route has rendered. The browser's own
 * jump happens before React draws the page, so links like /menu#contact would otherwise land
 * at the top. In-page hash clicks still scroll natively; this repeats it harmlessly.
 */
export function useScrollToHash() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (!hash) return
    document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView()
  }, [pathname, hash])
}
