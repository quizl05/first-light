import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { TiltCard } from '../../components/TiltCard.tsx'
import { useTiltAllowed } from '../../hooks/useTilt.ts'
import type { Showcase } from '../../content/menu.ts'
import { cx } from '../../lib/cx.ts'
import { pad } from './helpers.ts'
import { Price } from './parts.tsx'

type ShowcaseCardProps = { showcase: Showcase; className?: string }

/**
 * The featured item as a layered card that tilts toward the cursor (design/Menu card — tilt
 * state + layers). Back to front: the ink card (L0), a blurred backdrop in a circle mask (L1,
 * depth 0.15), the cut-out cup (L2, 0.5), falling grounds screen-blended so their black drops
 * out (L3, 1), and a soft glare that follows the cursor (L4).
 *
 * Touch and reduced motion: no tilt, no gyro. The layers sit still but slightly apart (as if the
 * card leaned toward its top-right), so the depth still reads. Set through GSAP x/y, so the
 * reveal's scale on the same layers keeps them (GSAP owns their transform).
 */
const REST = { x: 12, y: -9 }
export function ShowcaseCard({ showcase, className }: ShowcaseCardProps) {
  const [first, ...rest] = showcase.name.split(' ')
  const still = !useTiltAllowed()
  const pictureRef = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const layers = pictureRef.current?.querySelectorAll<HTMLElement>('[data-depth]')
    if (!layers) return
    layers.forEach((layer) => {
      const depth = Number(layer.dataset.depth) || 0
      gsap.set(layer, still ? { x: REST.x * depth, y: REST.y * depth } : { x: 0, y: 0 })
    })
  }, [still])

  return (
    <TiltCard glare className={cx('rounded-card border border-line bg-ink p-6 lg:p-8', className)}>
      {/* L1–L3: the picture, in a circle with a brass hairline ring. The card's picture is 17rem wide on
          mobile and 22.5rem from lg; sizes follow each layer (backdrop 100%, cup 88%, grounds 116%). */}
      <div ref={pictureRef} data-reveal="photo" className="relative aspect-square">
        <span aria-hidden="true" className="absolute inset-0 rounded-full border border-brass/60" />
        <span aria-hidden="true" className="absolute inset-[4%] overflow-hidden rounded-full">
          <img
            data-depth="0.15"
            aria-hidden="true"
            src={showcase.backdrop.src}
            srcSet={showcase.backdrop.srcSet}
            sizes="(min-width: 64rem) 22.5rem, 17rem"
            alt=""
            width={1024}
            height={1024}
            loading="lazy"
            decoding="async"
            className="size-full scale-[1.08] object-cover"
          />
        </span>
        <img
          data-depth="0.5"
          src={showcase.subject.src}
          srcSet={showcase.subject.srcSet}
          sizes="(min-width: 64rem) 20rem, 15rem"
          alt={showcase.subject.alt}
          width={1024}
          height={1024}
          loading="lazy"
          decoding="async"
          className="absolute inset-[6%] size-[88%] object-contain"
        />
        <img
          data-depth="1"
          aria-hidden="true"
          src={showcase.particles.src}
          srcSet={showcase.particles.srcSet}
          sizes="(min-width: 64rem) 26rem, 20rem"
          alt=""
          width={1024}
          height={1024}
          loading="lazy"
          decoding="async"
          className="pointer-events-none absolute -inset-[8%] size-[116%] max-w-none object-cover opacity-55 mix-blend-screen [mask-image:radial-gradient(closest-side,black_45%,transparent)]"
        />
      </div>

      {/* Name, price and note below the picture */}
      <div className="relative mt-6 lg:mt-8">
        <p className="type-nav-caps flex gap-3 text-label">
          <span>No. {pad(showcase.number)}</span>
          <span>{showcase.volume}</span>
        </p>
        <div className="mt-3 flex items-baseline justify-between gap-4">
          <p className="type-display-m">
            {first} {rest.length > 0 && <span className="italic">{rest.join(' ')}</span>}
          </p>
          <Price value={showcase.price} />
        </div>
        <p className="type-small mt-3 max-w-[21rem] text-muted">{showcase.note}</p>
      </div>
    </TiltCard>
  )
}
