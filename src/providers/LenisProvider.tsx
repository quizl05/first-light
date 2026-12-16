import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion.ts'
import { ScrollContext, type ScrollApi } from '../lib/scrollContext.ts'

gsap.registerPlugin(ScrollTrigger)

/** Height of the sticky navbar, measured live so it follows the breakpoints. */
function navbarHeight() {
  return document.querySelector<HTMLElement>('[data-navbar]')?.offsetHeight ?? 0
}

/**
 * An element's top in the document, from layout (offsetTop), so transforms don't count: a
 * section waiting for its reveal sits 56px lower until it plays, and a jump must land on where
 * it will be, not where it is drawn.
 */
function layoutTop(el: HTMLElement) {
  let top = 0
  for (let node: HTMLElement | null = el; node; node = node.offsetParent as HTMLElement | null) top += node.offsetTop
  return top
}

function scrollMargin(el: HTMLElement) {
  return Number.parseFloat(getComputedStyle(el).scrollMarginTop) || 0
}

/**
 * One Lenis instance for the whole app, driven by gsap.ticker so GSAP and the scroll share a
 * frame, with ScrollTrigger updated on every Lenis scroll. Under prefers-reduced-motion no
 * instance is made: the page keeps native scroll. Jumps (scrollTo) are always instant; only
 * wheel/trackpad scrolling is smoothed.
 */
export function LenisProvider({ children }: { children: ReactNode }) {
  const reduced = usePrefersReducedMotion()
  const lenisRef = useRef<Lenis | null>(null)

  useEffect(() => {
    // The router resets or restores scroll itself (useScrollToHash).
    history.scrollRestoration = 'manual'
  }, [])

  useEffect(() => {
    if (reduced) return

    // Calm, cinematic feel: a softer follow (lerp 0.08, default 0.1) and 80% wheel distance.
    // Touch stays native (syncTouch off): Lenis only smooths wheel input, and still reports
    // native touch scrolling to ScrollTrigger through its scroll event.
    const lenis = new Lenis({ autoRaf: false, lerp: 0.08, wheelMultiplier: 0.8, syncTouch: false })
    lenisRef.current = lenis
    lenis.on('scroll', ScrollTrigger.update)

    const tick = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    ScrollTrigger.refresh()

    return () => {
      gsap.ticker.remove(tick)
      gsap.ticker.lagSmoothing(500, 33)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [reduced])

  // Stable: reads the instance through the ref, so callers never re-run effects when it changes.
  const api = useMemo<ScrollApi>(
    () => ({
      getLenis: () => lenisRef.current,
      scrollTo(target) {
        const top = typeof target === 'number' ? target : layoutTop(target) - navbarHeight() - scrollMargin(target)
        const lenis = lenisRef.current
        if (lenis) lenis.scrollTo(top, { immediate: true, force: true })
        else window.scrollTo({ top, behavior: 'instant' })
      },
    }),
    [],
  )

  return <ScrollContext.Provider value={api}>{children}</ScrollContext.Provider>
}
