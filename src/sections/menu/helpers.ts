import type { MenuSection } from '../../content/menu.ts'

export type BlockProps = { section: MenuSection; number: number }

export const pad = (n: number) => String(n).padStart(2, '0')

/** Shared anchor props for a block: id for the intro pills, breathing room under the navbar (scrollTo adds its height). */
export const anchorProps = (section: MenuSection) => ({
  id: section.id,
  'aria-labelledby': `${section.id}-title`,
  className: 'scroll-mt-2',
})
