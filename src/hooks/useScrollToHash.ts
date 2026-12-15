import { useEffect, useRef } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useNavigate } from 'react-router-dom'
import { useLenis } from './useLenis.ts'
import { usePageTransition } from './usePageTransition.ts'

/**
 * Owns every in-page jump and the scroll reset on route change.
 *
 * - Same-page hash links (`<a href="#about">`, the menu pills, "Back to top") are caught with
 *   one delegated click listener: no native jump, the hash goes into the router history instead.
 * - Each history entry then scrolls once: to its hash target (eased on the same page, instant
 *   after a route change or on first load), or to the top.
 * - `#top` has no element: it clears the hash and eases to the top.
 */
export function useScrollToHash() {
  // The shown location: after a route change it updates at full cover, with the new page in place.
  const { pathname, hash, key } = usePageTransition().location
  const navigate = useNavigate()
  const { scrollTo } = useLenis()
  const lastPath = useRef<string | null>(null)

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const link = (e.target as Element | null)?.closest?.('a[href^="#"]')
      if (!link || link.hasAttribute('target') || link.hasAttribute('download')) return

      const id = decodeURIComponent(link.getAttribute('href')!.slice(1))
      const toTop = id === '' || id === 'top'
      if (!toTop && !document.getElementById(id)) return

      e.preventDefault()
      const next = toTop ? '' : `#${id}`
      // Same hash again: replace, so repeat clicks don't pile up history entries.
      navigate({ hash: next }, { replace: next === window.location.hash })
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [navigate])

  useEffect(() => {
    const routeChanged = lastPath.current !== pathname
    lastPath.current = pathname
    // A new page: ScrollTrigger must not restore the old page's scroll position on its next refresh.
    if (routeChanged) ScrollTrigger.clearScrollMemory('manual')

    const target = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null
    if (target) scrollTo(target, { immediate: routeChanged })
    else scrollTo(0, { immediate: routeChanged })
    // `key` changes on every navigation, including a repeat of the same hash.
  }, [key, pathname, hash, scrollTo])
}
