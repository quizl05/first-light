import { useContext } from 'react'
import { ScrollContext } from '../lib/scrollContext.ts'

/** The app's scroll API: `scrollTo` (navbar-aware, Lenis or native) and `getLenis`. */
export function useLenis() {
  return useContext(ScrollContext)
}
