import { useContext } from 'react'
import { PageTransitionContext } from '../lib/transitionContext.ts'

/** The shown location and `go()`, from PageTransitionProvider. */
export function usePageTransition() {
  const api = useContext(PageTransitionContext)
  if (!api) throw new Error('usePageTransition needs a PageTransitionProvider')
  return api
}
