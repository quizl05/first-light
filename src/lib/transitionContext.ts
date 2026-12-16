import { createContext } from 'react'
import type { Location, Path } from 'react-router-dom'

export type GoOptions = { replace?: boolean; state?: unknown }

export type PageTransitionApi = {
  /**
   * The location the page is showing. It trails the URL while the red cover is still rising
   * (back/forward), so render routes and route-dependent UI from this, not useLocation().
   */
  location: Location
  /** Navigate with the curve transition; ignored while one is running. */
  go: (to: Partial<Path>, options?: GoOptions) => void
  /** Resolves once no transition is running: at once when idle, else when the cover has gone. */
  whenSettled: () => Promise<void>
}

export const PageTransitionContext = createContext<PageTransitionApi | null>(null)
