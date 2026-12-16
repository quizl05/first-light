/**
 * Per-page title and description. Read in two places:
 * - vite.config.ts (pageMeta plugin): fills index.html for "/" and writes menu.html for "/menu",
 *   so crawlers and link previews get each page's own tags without running JS;
 * - useRouteA11y: keeps <title>, the description and the canonical URL right after in-app
 *   navigation.
 */
export const SITE_NAME = 'First Light'

export type PageMeta = { title: string; description: string }

export const pageMeta = {
  '/': {
    title: 'First Light — Coffee at first light',
    description:
      'First Light is a coffee bar in Kazimierz, Kraków, that opens at seven. Filter and espresso, breakfast until half past eleven, bakes from ten.',
  },
  '/menu': {
    title: 'Menu — First Light',
    description:
      'The First Light menu: coffee poured slowly, breakfast before the tram, bakes until the tray is empty, tea and other drinks. Prices in złoty.',
  },
} as const satisfies Record<string, PageMeta>

export type PagePath = keyof typeof pageMeta
