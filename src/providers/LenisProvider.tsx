import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion.ts'
import { ScrollContext, type ScrollApi } from '../lib/scrollContext.ts'

gsap.registerPlugin(ScrollTrigger)

/** Anchor jumps: about a second, fast out of the gate, long soft landing. */
const JUMP_DURATION = 1.1
const easeOutExpo = (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t))

/** Height of the sticky navbar, measured live so it follows the breakpoints. */
function navbarHeight() {
  return document.querySelector<HTMLElement>('[data-navbar]')?.offsetHeight ?? 0
}

/**
 * One Lenis instance for the whole app, driven by gsap.ticker so GSAP and the scroll share a
 * frame, with ScrollTrigger updated on every Lenis scroll. Under prefers-reduced-motion no
 * instance is made: the page keeps native scroll and every jump is instant.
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
      scrollTo(target, { immediate = false } = {}) {
        const lenis = lenisRef.current
        const offset = typeof target === 'number' ? 0 : -navbarHeight()

        if (lenis) {
          // Lenis subtracts the element's scroll-margin-top itself.
          lenis.scrollTo(target, { offset, immediate, force: true, duration: JUMP_DURATION, easing: easeOutExpo })
          return
        }

        let top = target as number
        if (typeof target !== 'number') {
          const margin = Number.parseFloat(getComputedStyle(target).scrollMarginTop) || 0
          top = target.getBoundingClientRect().top + window.scrollY + offset - margin
        }
        window.scrollTo({ top, behavior: 'instant' })
      },
    }),
    [],
  )

  return <ScrollContext.Provider value={api}>{children}</ScrollContext.Provider>
}
