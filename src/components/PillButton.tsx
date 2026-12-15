import { Action, type ActionProps } from './Action.tsx'
import { ArrowIcon } from './ArrowIcon.tsx'
import { cx } from '../lib/cx.ts'

type PillButtonProps = ActionProps & {
  arrow?: 'right' | 'left'
}

/**
 * Pill, 44px tall, label then a 32px dot with an arrow. Inverts its section:
 * ink pill on paper, paper pill on ink and green, paper-light pill on red.
 */
export function PillButton({ arrow = 'right', className, children, ...rest }: PillButtonProps) {
  return (
    <Action
      {...(rest as ActionProps)}
      className={cx(
        'group/pill inline-flex h-11 shrink-0 items-center gap-3 rounded-pill bg-fg ps-5 pe-1.5',
        'text-[0.9375rem] leading-none font-medium text-surface select-none',
        'transition-[transform,background-color] duration-340 ease-ui',
        'hover:bg-fg/88 motion-safe:active:scale-[0.97]',
        'disabled:pointer-events-none disabled:opacity-45',
        className,
      )}
    >
      <span>{children}</span>
      <span aria-hidden="true" className="grid size-8 place-items-center rounded-full bg-surface text-fg">
        <ArrowIcon
          direction={arrow}
          className={cx(
            'transition-transform duration-340 ease-ui',
            arrow === 'right'
              ? 'motion-safe:group-hover/pill:translate-x-0.5'
              : 'motion-safe:group-hover/pill:-translate-x-0.5',
          )}
        />
      </span>
    </Action>
  )
}
