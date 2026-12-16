import { useLenis } from '../hooks/useLenis.ts'

/**
 * First stop in the tab order: hidden until focused, then an ink pill over the navbar's left
 * edge. Moves focus into <main id="main"> (not just the scroll position), so the next Tab
 * continues inside the page. Handles its own click, so the hash router (useScrollToHash) skips it.
 */
export function SkipLink() {
  const { scrollTo } = useLenis()
  return (
    <a
      href="#main"
      onClick={(e) => {
        const main = document.getElementById('main')
        if (!main) return
        e.preventDefault()
        main.focus({ preventScroll: true })
        scrollTo(main, { immediate: true })
      }}
      className="surface-ink fixed top-3 left-3 z-60 inline-flex h-11 items-center rounded-pill px-5 text-[0.9375rem] font-medium not-focus:sr-only"
    >
      Skip to content
    </a>
  )
}
