import type { ElementType, HTMLAttributes, Ref } from 'react'
import { cx } from '../lib/cx.ts'

export type SectionTone = 'ink' | 'paper' | 'green' | 'red'

const toneClass: Record<SectionTone, string> = {
  ink: 'surface-ink',
  paper: 'surface-paper',
  green: 'surface-green',
  red: 'surface-red',
}

type SectionProps = HTMLAttributes<HTMLElement> & {
  ref?: Ref<HTMLElement>
  as?: 'section' | 'div' | 'header' | 'footer' | 'article' | 'aside'
  /** Background and the text colours that go with it. */
  tone?: SectionTone
  /** Large rounded block, inset from the viewport edge (10 → 20px), corners 32 → 48px. */
  rounded?: boolean
  /** Vertical padding 56 → 96px. On by default. */
  padded?: boolean
}

/** A full-width band or a rounded colour block. Put a Container inside for the content column. */
export function Section({
  as = 'section',
  tone = 'paper',
  rounded = false,
  padded = true,
  className,
  ...rest
}: SectionProps) {
  const Tag = as as ElementType
  return (
    <Tag
      data-surface={tone}
      // Rounded blocks rise and ease their corners in as they enter (useReveals).
      data-reveal={rounded ? 'section' : undefined}
      className={cx(
        'relative',
        toneClass[tone],
        rounded && 'section-rounded isolate mx-inset overflow-clip rounded-section',
        padded && 'py-section',
        className,
      )}
      {...rest}
    />
  )
}
