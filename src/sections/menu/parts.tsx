import type { ReactNode } from 'react'
import type { MenuImage } from '../../content/menu.ts'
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

/** A cut-out inside a mask (circle, arch or stadium); the mask carries the shape and tint. */
export function MaskedCutout({
  image,
  className,
  imgClassName,
  children,
}: {
  image: MenuImage
  className?: string
  imgClassName?: string
  children?: ReactNode
}) {
  return (
    <span className={cx('relative block overflow-hidden', className)}>
      <img
        src={image.src}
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
