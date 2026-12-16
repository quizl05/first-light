import { useLayoutEffect } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { prepareReveal, type Reveal, type RevealKind } from '../lib/reveal.ts'
import { usePageTransition } from './usePageTransition.ts'
import { usePrefersReducedMotion } from './usePrefersReducedMotion.ts'

/** Reveals that have started: they never hide again (the footer stays across routes). */
const played = new WeakSet<HTMLElement>()

const START = 'top 85%'
/** Rows and photos that enter together follow each other by this much. */
const BATCH_STAGGER: Partial<Record<RevealKind, number>> = { row: 0.08, photo: 0.1 }

/**
 * Scroll reveals for every `[data-reveal]` on the shown page (see lib/reveal.ts), once each.
 *
 * - Runs per route: hidden in a layout effect (before paint, under the transition cover), then
 *   the triggers are made once the page transition has settled and web fonts are in (lines are
 *   measured). Anything already on screen, the hero and the first screen, plays right then,
 *   on load or as the cover leaves; the rest waits for "top 85%".
 * - Rows and photos are batched, so neighbours entering together stagger.
 * - Reduced motion: nothing is hidden and nothing is attached.
 * - The pinned slider has no `data-reveal`; its own animations are left alone.
 */
export function useReveals(routeKey: string) {
  const reduced = usePrefersReducedMotion()
  const { whenSettled } = usePageTransition()

  useLayoutEffect(() => {
    if (reduced) return

    const reveals = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'))
      .filter((el) => !played.has(el))
      .map(prepareReveal)
      .filter((r): r is Reveal => r !== null)
    const pending = new Set(reveals)
    const triggers: ScrollTrigger[] = []
    let cancelled = false

    const play = (r: Reveal, delay = 0) => {
      if (!pending.delete(r)) return
      played.add(r.el)
      r.play(delay)
    }

    void Promise.all([whenSettled(), document.fonts?.ready]).then(() => {
      if (cancelled) return
      const byEl = new Map(reveals.map((r) => [r.el, r]))
      const groups = new Map<RevealKind, Reveal[]>()
      for (const r of reveals) groups.set(r.kind, [...(groups.get(r.kind) ?? []), r])

      for (const [kind, group] of groups) {
        const stagger = BATCH_STAGGER[kind]
        if (stagger !== undefined) {
          triggers.push(
            ...ScrollTrigger.batch(
              group.map((r) => r.el),
              {
                start: START,
                once: true,
                onEnter: (els) => els.forEach((el, i) => play(byEl.get(el as HTMLElement)!, i * stagger)),
              },
            ),
          )
        } else {
          for (const r of group) {
            triggers.push(ScrollTrigger.create({ trigger: r.el, start: START, once: true, onEnter: () => play(r) }))
          }
        }
      }
    })

    return () => {
      cancelled = true
      triggers.forEach((t) => t.kill())
      // Not played yet (route left, setting changed): show as authored.
      pending.forEach((r) => r.revert())
    }
    // routeKey: a new page brings new elements to reveal.
  }, [routeKey, reduced, whenSettled])
}
