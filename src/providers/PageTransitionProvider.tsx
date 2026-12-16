import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLocation, useNavigate, type Location } from 'react-router-dom'
import { ArrowIcon } from '../components/ArrowIcon.tsx'
import { useLenis } from '../hooks/useLenis.ts'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion.ts'
import { PageTransitionContext, type PageTransitionApi } from '../lib/transitionContext.ts'
import { preloadRoute } from '../routes.ts'

gsap.registerPlugin(ScrollTrigger)

/**
 * The red shape, in a 100 × 100 viewBox stretched over the viewport. Every state is the same
 * path, so GSAP morphs `d` number by number: a top edge (left, control, right) and a bottom edge
 * (right, control, left), each a quadratic curve. The left side always leads a little, so the
 * shape rises from the bottom-left and sets through the top-right (design/Home → Menu transition).
 */
type Edge = readonly [left: number, control: number, right: number]
const shape = (top: Edge, bottom: Edge) =>
  `M0 ${top[0]} Q50 ${top[1]} 100 ${top[2]} L100 ${bottom[2]} Q50 ${bottom[1]} 0 ${bottom[0]} Z`

const FLAT_BOTTOM: Edge = [100, 100, 100]
const FLAT_TOP: Edge = [0, 0, 0]
const D = {
  /** A flat line on the bottom edge. */
  hidden: shape(FLAT_BOTTOM, FLAT_BOTTOM),
  /** Rising: the top edge bulges up (convex), its centre leading. */
  rising: shape([40, 8, 60], FLAT_BOTTOM),
  full: shape(FLAT_TOP, FLAT_BOTTOM),
  /** Setting: the trailing bottom edge curves the other way (concave), its centre still leading. */
  setting: shape(FLAT_TOP, [42, 14, 62]),
  /** A flat line on the top edge. */
  gone: shape(FLAT_TOP, FLAT_TOP),
}

/** About 1.2s in all: cover 0.58, hold 0.08 (the route swaps here), reveal 0.56. */
const COVER = [0.3, 0.28] as const
const HOLD = 0.08
const REVEAL = [0.24, 0.32] as const
const FADE = 0.2

type Phase = 'idle' | 'covering' | 'covered' | 'revealing'

const labels: Record<string, { text: string; arrow: 'left' | 'right' }> = {
  '/': { text: 'Home', arrow: 'left' },
  '/menu': { text: 'Menu', arrow: 'right' },
}

const wait = (seconds: number) => new Promise<void>((resolve) => gsap.delayedCall(seconds, resolve))

/**
 * Plays the curve transition between routes and owns which location is shown.
 *
 * - Links call `go()`: cover, then navigate at full cover.
 * - Back/forward change the URL first; the shown location is held until the cover is up.
 * Either way, at full cover: scroll to the top (the old page, so its pin unmounts at 0 and the
 * new page's ScrollTriggers are built at 0, with nothing to scrub back), swap the route, refresh
 * ScrollTrigger, then reveal. Under reduced motion the overlay simply fades in and out.
 */
export function PageTransitionProvider({ children }: { children: ReactNode }) {
  const location = useLocation()
  const navigate = useNavigate()
  const { scrollTo, getLenis } = useLenis()
  const reduced = usePrefersReducedMotion()

  const [shown, setShown] = useState(location)
  // Same route (a hash or a repeat click): follow the URL at once.
  const displayed = location.pathname === shown.pathname ? location : shown

  const rootRef = useRef<HTMLDivElement>(null)
  const pathRef = useRef<SVGPathElement>(null)
  const labelRef = useRef<HTMLParagraphElement>(null)
  const [label, setLabel] = useState(labels['/menu'])

  const locationRef = useRef(location)
  const shownPath = useRef(location.pathname)
  const phase = useRef<Phase>('idle')
  const covering = useRef<Promise<void> | null>(null)
  const syncing = useRef(false)
  const settledWaiters = useRef<(() => void)[]>([])
  const committed = useRef<(() => void) | null>(null)
  const reducedRef = useRef(reduced)

  useLayoutEffect(() => {
    locationRef.current = location
    reducedRef.current = reduced
  })

  // The new page has committed (children's effects, the scroll reset included, ran first).
  useEffect(() => {
    committed.current?.()
    committed.current = null
  }, [shown])

  /** Brings the cover up; resolves at once if it is already up, or joins one on its way. */
  const cover = useCallback((pathname: string) => {
    if (phase.current === 'covered') return Promise.resolve()
    if (phase.current === 'covering' && covering.current) return covering.current

    phase.current = 'covering'
    // The page's code loads while the cover rises (sync() waits for it before the swap).
    void preloadRoute(pathname).catch(() => {})
    setLabel(labels[pathname] ?? labels['/'])
    const root = rootRef.current!
    const path = pathRef.current!
    gsap.killTweensOf([root, path, labelRef.current])
    gsap.set(root, { visibility: 'visible', pointerEvents: 'auto' })
    getLenis()?.stop()

    const tl = gsap.timeline()
    if (reducedRef.current) {
      gsap.set(path, { attr: { d: D.full } })
      gsap.set(labelRef.current, { opacity: 1, y: 0 })
      tl.fromTo(root, { opacity: 0 }, { opacity: 1, duration: FADE, ease: 'power1.out' })
    } else {
      gsap.set(root, { opacity: 1 })
      gsap.set(path, { attr: { d: D.hidden } })
      gsap.set(labelRef.current, { opacity: 0, y: 0 })
      tl.to(path, { attr: { d: D.rising }, duration: COVER[0], ease: 'power3.in' })
        .to(path, { attr: { d: D.full }, duration: COVER[1], ease: 'power2.out' })
        .to(labelRef.current, { opacity: 1, duration: 0.24, ease: 'power1.out' }, '-=0.2')
    }

    covering.current = new Promise<void>((resolve) => {
      tl.eventCallback('onComplete', () => {
        phase.current = 'covered'
        covering.current = null
        resolve()
      })
    })
    return covering.current
  }, [getLenis])

  const reveal = useCallback(() => {
    phase.current = 'revealing'
    const root = rootRef.current!
    const tl = gsap.timeline()
    if (reducedRef.current) {
      tl.to(root, { opacity: 0, duration: FADE, ease: 'power1.in' })
    } else {
      tl.to(pathRef.current, { attr: { d: D.setting }, duration: REVEAL[0], ease: 'power3.in' })
        .to(pathRef.current, { attr: { d: D.gone }, duration: REVEAL[1], ease: 'power2.out' })
        // The label rides up with the shape and is gone before the trailing edge reaches it.
        .to(labelRef.current, { opacity: 0, yPercent: -40, duration: 0.18, ease: 'power1.in' }, 0)
    }
    return tl.then(() => {
      gsap.set(root, { visibility: 'hidden', pointerEvents: 'none' })
      gsap.set(labelRef.current, { yPercent: 0 })
      phase.current = 'idle'
    })
  }, [])

  /** Swaps the shown location to the URL's, under the cover; loops if the URL moved meanwhile. */
  const sync = useCallback(async () => {
    if (syncing.current) return
    syncing.current = true
    try {
      while (locationRef.current.pathname !== shownPath.current) {
        await cover(locationRef.current.pathname)

        // Top of the old page first: its slider pin is reverted at 0 when it unmounts, and the
        // new page's pins are created at 0.
        scrollTo(0, { immediate: true })
        const target: Location = locationRef.current
        // The new page must render whole in this swap. If its chunk can't load (offline, a
        // stale deploy), fall back to a full page load of the URL.
        try {
          await preloadRoute(target.pathname)
        } catch {
          window.location.assign(target.pathname + target.search + target.hash)
          return
        }
        shownPath.current = target.pathname
        await new Promise<void>((resolve) => {
          committed.current = resolve
          setShown(target)
        })
        ScrollTrigger.refresh()
        getLenis()?.start()
        await wait(HOLD)

        // Back/forward again while covered: swap once more before revealing.
        if (locationRef.current.pathname !== shownPath.current) continue
        await reveal()
      }
    } finally {
      syncing.current = false
      if (phase.current === 'idle') {
        const waiters = settledWaiters.current
        settledWaiters.current = []
        waiters.forEach((resolve) => resolve())
      }
    }
  }, [cover, reveal, scrollTo, getLenis])

  // Back/forward (and any navigation that skipped go()): play the transition.
  useEffect(() => {
    if (location.pathname !== shownPath.current) void sync()
  }, [location, sync])

  const go = useCallback<PageTransitionApi['go']>(
    (to, options) => {
      if (phase.current !== 'idle' || syncing.current) return
      const pathname = to.pathname ?? locationRef.current.pathname
      if (pathname === shownPath.current) {
        navigate(to, options)
        return
      }
      const from = locationRef.current.key
      void cover(pathname).then(() => {
        // Back/forward during the cover took over; don't stack a second navigation on it.
        if (locationRef.current.key !== from) return
        navigate(to, options)
      })
    },
    [cover, navigate],
  )

  const whenSettled = useCallback(
    () =>
      new Promise<void>((resolve) => {
        const idle = phase.current === 'idle' && !syncing.current && locationRef.current.pathname === shownPath.current
        if (idle) resolve()
        else settledWaiters.current.push(resolve)
      }),
    [],
  )

  const api = useMemo<PageTransitionApi>(() => ({ location: displayed, go, whenSettled }), [displayed, go, whenSettled])

  return (
    <PageTransitionContext.Provider value={api}>
      {children}
      <div
        ref={rootRef}
        aria-hidden="true"
        className="pointer-events-none invisible fixed inset-0 z-100 grid select-none place-items-center"
      >
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full fill-red">
          <path ref={pathRef} d={D.hidden} />
        </svg>
        <p ref={labelRef} className="type-display-xl relative flex items-center gap-[0.2em] text-paper opacity-0">
          {label.arrow === 'left' && <ArrowIcon direction="left" className="size-[0.5em] [stroke-width:0.9]" />}
          {label.text}
          {label.arrow === 'right' && <ArrowIcon className="size-[0.5em] [stroke-width:0.9]" />}
        </p>
      </div>
    </PageTransitionContext.Provider>
  )
}
