import { lazy, type ComponentType } from 'react'

type PageModule = { default: ComponentType }

/**
 * A route page in its own chunk (React.lazy) that never shows a Suspense fallback once loaded.
 *
 * React.lazy suspends on its first render even when the chunk is already in, because a resolved
 * promise still calls back a microtask later. The page transition swaps routes under its cover
 * and then measures the new page (reveals, focus, ScrollTrigger), so the page must render in that
 * same commit. Here the factory hands React a thenable that resolves synchronously once the chunk
 * has arrived, and `preload()` (awaited under the cover, and by main.tsx on a direct visit) makes
 * sure it has.
 */
export function lazyPage(load: () => Promise<PageModule>) {
  let loaded: PageModule | null = null
  let pending: Promise<PageModule> | null = null

  const preload = () =>
    (pending ??= load().then(
      (m) => (loaded = m),
      (error: unknown) => {
        // Let a later visit try again (a flaky network, a stale chunk after a deploy).
        pending = null
        throw error
      },
    ))

  const sync = (m: PageModule) => ({ then: (resolve: (m: PageModule) => void) => resolve(m) }) as unknown as Promise<PageModule>

  const Page = lazy(() => (loaded ? sync(loaded) : preload()))
  return { Page, preload }
}
