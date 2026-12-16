import type { ReactNode } from 'react'
import type { MenuImage } from '../../content/menu.ts'
import { useTilt } from '../../hooks/useTilt.ts'
import { pad } from './helpers.ts'
import { cx } from '../../lib/cx.ts'

/** "01  All day": number and serving time, tracked caps in the surface's label colour. */
export function SectionLabel({ number, meta, className }: { number: number; meta: string; className?: string }) {
  return (
    <p className={cx('type-nav-caps flex gap-3 text-label', className)}>
      <span>{pad(number)}</span>
      <span>{meta}</span>
    </p>
  )
}

/** Price in złoty, set small and tabular so the column lines up. */
export function Price({ value, className }: { value: number; className?: string }) {
  return <span className={cx('type-price whitespace-nowrap', className)}>{value} zł</span>
}

/** An item's name and price on one hairline, then its description. */
export function ItemText({
  name,
  description,
  price,
  className,
}: {
  name: string
  description: string
  price: number
  className?: string
}) {
  return (
    <div className={className}>
      <div className="flex items-baseline justify-between gap-4 border-t border-line pt-3">
        <h3 className="type-item">{name}</h3>
        <Price value={price} />
      </div>
      <p className="type-small mt-2 max-w-[21rem] text-muted">{description}</p>
    </div>
  )
}

/** Light tilt on menu photos: ±4°, no layers. */
const PHOTO_TILT = 4

/**
 * A cut-out inside a mask (circle, arch or stadium); the mask carries the shape and tint.
 * On a fine pointer the mask leans ±4° toward the cursor (useTilt); `tilt={false}` keeps it still.
 * `sizes`: the image's rendered width at each breakpoint, zoom (imgClassName scale) included.
 */
export function MaskedCutout({
  image,
  className,
  imgClassName,
  sizes,
  children,
  tilt = true,
}: {
  image: MenuImage
  className?: string
  imgClassName?: string
  sizes: string
  children?: ReactNode
  tilt?: boolean
}) {
  const ref = useTilt<HTMLSpanElement>({ max: PHOTO_TILT, enabled: tilt })
  return (
    <span ref={ref} data-reveal="photo" className={cx('relative block overflow-hidden', className)}>
      <img
        src={image.src}
        srcSet={image.srcSet}
        sizes={sizes}
        alt={image.alt}
        width={1024}
        height={1024}
        loading="lazy"
        decoding="async"
        className={cx('size-full object-contain', imgClassName)}
      />
      {children}
    </span>
  )
}
