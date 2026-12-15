import type { ComponentPropsWithoutRef } from 'react'
import { useTilt, type TiltOptions } from '../hooks/useTilt.ts'
import { cx } from '../lib/cx.ts'

type TiltCardProps = ComponentPropsWithoutRef<'div'> &
  TiltOptions & {
    /** A soft paper highlight that follows the cursor, clipped to the card. */
    glare?: boolean
  }

/**
 * A block that tilts toward the cursor (useTilt). Put `data-depth` on children to layer them.
 * Clips its children, so layers and the glare stay inside the rounded shape.
 */
export function TiltCard({ max, travel, enabled, glare = false, className, children, ...rest }: TiltCardProps) {
  const ref = useTilt<HTMLDivElement>({ max, travel, enabled })
  return (
    <div ref={ref} className={cx('relative isolate overflow-hidden', className)} {...rest}>
      {children}
      {glare && (
        <span
          data-glare
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 z-10 aspect-square w-[130%] rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--color-paper)_14%,transparent),transparent)] opacity-0"
        />
      )}
    </div>
  )
}
