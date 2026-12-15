import { Action, type ActionProps } from './Action.tsx'
import { cx } from '../lib/cx.ts'

type IconButtonProps = ActionProps & {
  /** Accessible name; the icon itself is hidden from assistive tech. */
  label: string
}

/** 52px round hairline button holding one icon (location, Instagram, menu toggle). */
export function IconButton({ label, className, children, ...rest }: IconButtonProps) {
  return (
    <Action
      {...(rest as ActionProps)}
      aria-label={label}
      title={label}
      className={cx(
        'grid size-13 shrink-0 place-items-center rounded-full border border-line text-fg',
        'transition-[transform,background-color] duration-340 ease-ui',
        'hover:bg-fg/8 motion-safe:active:scale-[0.96]',
        'disabled:pointer-events-none disabled:opacity-45',
        className,
      )}
    >
      {children}
    </Action>
  )
}
