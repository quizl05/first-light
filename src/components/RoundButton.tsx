import { Action, type ActionProps } from './Action.tsx'
import { ArrowIcon } from './ArrowIcon.tsx'
import { cx } from '../lib/cx.ts'

type RoundButtonProps = ActionProps & {
  /** md: 88px. lg: 88 → 128px with the viewport. */
  size?: 'md' | 'lg'
  /** Arrow under the label: right (go somewhere) or up (back to top). */
  arrow?: 'right' | 'up'
}

/** The brass round button ("Our story"): caps label over an arrow. One per screen. */
export function RoundButton({ size = 'md', arrow = 'right', className, children, ...rest }: RoundButtonProps) {
  return (
    <Action
      {...(rest as ActionProps)}
      className={cx(
        'group/round inline-grid shrink-0 place-content-center justify-items-center gap-2 rounded-full bg-brass px-1 text-center text-ink select-none',
        size === 'md' ? 'size-22' : 'size-[clamp(5.5rem,4.5714rem+3.8095vw,8rem)]',
        'transition-transform duration-500 ease-ui',
        'motion-safe:hover:scale-[1.04] motion-safe:active:scale-[0.97]',
        'disabled:pointer-events-none disabled:opacity-45',
        className,
      )}
    >
      <span className="type-nav-caps tracking-[0.12em] whitespace-nowrap">{children}</span>
      <ArrowIcon
        direction={arrow}
        className={cx(
          'transition-transform duration-500 ease-ui',
          arrow === 'up' ? 'motion-safe:group-hover/round:-translate-y-0.5' : 'motion-safe:group-hover/round:translate-x-0.5',
        )}
      />
    </Action>
  )
}
