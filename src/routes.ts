import { lazyPage } from './lib/lazyPage.ts'

/** /menu ships in its own chunk; Home stays in the entry, it is the landing page. */
export const menuPage = lazyPage(() => import('./pages/Menu.tsx'))

/** Loads the code a route needs. Resolves at once for routes in the entry chunk. */
export function preloadRoute(pathname: string): Promise<unknown> {
  if (pathname === '/menu') return menuPage.preload()
  return Promise.resolve()
}
