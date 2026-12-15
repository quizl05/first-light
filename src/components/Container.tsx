import type { ElementType, HTMLAttributes, Ref } from 'react'
import { cx } from '../lib/cx.ts'

type ContainerProps = HTMLAttributes<HTMLElement> & {
  ref?: Ref<HTMLElement>
  as?: 'div' | 'header' | 'footer' | 'nav' | 'section' | 'main' | 'article'
}

/**
 * Centred content column, capped at 1440px. Side padding is the page gutter (20 → 48px);
 * inside a rounded Section it picks up the wider block gutter (20 → 68px).
 */
export function Container({ as = 'div', className, ...rest }: ContainerProps) {
  const Tag = as as ElementType
  return <Tag className={cx('mx-auto w-full max-w-page px-(--gutter)', className)} {...rest} />
}
