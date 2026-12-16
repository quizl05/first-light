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
 * - Each history entry then jumps once, instantly: to its hash target, or to the top.
 * - `#top` has no element: it clears the hash and jumps to the top.
 */
export function useScrollToHash() {
  // The shown location: after a route change it updates at full cover, with the new page in place.
  const { pathname, hash, key } = usePageTransition().location
  const navigate = useNavigate()
  const { scrollTo } = useLenis()
  const lastPath = useRef<string | null>(null)
  const lastKey = useRef<string | null>(null)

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
    // A repeat run for the same history entry (StrictMode, first load) is not a jump.
    const newEntry = lastKey.current !== null && lastKey.current !== key
    lastKey.current = key
    // A new page: ScrollTrigger must not restore the old page's scroll position on its next refresh.
    if (routeChanged) ScrollTrigger.clearScrollMemory('manual')

    const target = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null
    scrollTo(target ?? 0)

    // A jump on the same page also moves focus, so Tab carries on from where the page now is
    // ("Back to top" lands at the start of <main>). After a route change useRouteA11y focuses the h1.
    if (routeChanged || !newEntry) return
    // Re-measure after the jump (the page transition does this itself after a route change).
    // Reveals passed on the way fire too: a once-trigger that is skipped still gets its onEnter.
    requestAnimationFrame(() => ScrollTrigger.refresh())
    const focusTarget = target ?? (hash === '' ? document.getElementById('main') : null)
    if (!focusTarget) return
    if (!focusTarget.hasAttribute('tabindex')) focusTarget.setAttribute('tabindex', '-1')
    focusTarget.focus({ preventScroll: true })
    // `key` changes on every navigation, including a repeat of the same hash.
  }, [key, pathname, hash, scrollTo])
}
