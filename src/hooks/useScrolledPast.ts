import { useEffect, useState } from 'react'

/**
 * True once the page is scrolled more than `threshold` px. Lenis moves the real window scroll,
 * so the native scroll event covers both smooth and reduced-motion modes.
 */
export function useScrolledPast(threshold: number) {
  const [past, setPast] = useState(false)

  useEffect(() => {
    const update = () => setPast(window.scrollY > threshold)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [threshold])

  return past
}
