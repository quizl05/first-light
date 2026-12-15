import { cx } from '../lib/cx.ts'

type ArrowIconProps = {
  direction?: 'right' | 'left' | 'up'
  className?: string
}

/** Thin arrow used inside pill and round buttons. Decorative: the button carries the label. */
export function ArrowIcon({ direction = 'right', className }: ArrowIconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width="14"
      height="14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={cx(direction === 'left' && '-scale-x-100', direction === 'up' && '-rotate-90', className)}
    >
      <path d="M2.5 8h11M9 3.5 13.5 8 9 12.5" />
    </svg>
  )
}
