import { createContext } from 'react'
import type Lenis from 'lenis'

export type ScrollApi = {
  /** The live Lenis instance, or null while reduced motion keeps native scroll. */
  getLenis: () => Lenis | null
  /**
   * Jumps instantly (never eased) to a y position or an element. Elements land under the sticky navbar
   * (its measured height) plus their own `scroll-margin-top` as breathing room.
   */
  scrollTo: (target: number | HTMLElement) => void
}

/** Fallback when no provider is mounted (Dev previews): plain native jumps. */
export const ScrollContext = createContext<ScrollApi>({
  getLenis: () => null,
  scrollTo: (target) => window.scrollTo({ top: typeof target === 'number' ? target : target.offsetTop, behavior: 'instant' }),
})
