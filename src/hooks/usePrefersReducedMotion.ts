import { useMediaQuery } from './useMediaQuery.ts'

/** True while the user asks for reduced motion; follows the setting live. */
export function usePrefersReducedMotion() {
  return useMediaQuery('(prefers-reduced-motion: reduce)')
}
