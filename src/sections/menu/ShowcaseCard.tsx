import { TiltCard } from '../../components/TiltCard.tsx'
import type { Showcase } from '../../content/menu.ts'
import { cx } from '../../lib/cx.ts'
import { pad } from './helpers.ts'
import { Price } from './parts.tsx'

type ShowcaseCardProps = { showcase: Showcase; className?: string }

/**
 * The featured item as a layered card that tilts toward the cursor (design/Menu card — tilt
 * state + layers). Back to front: the ink card (L0), a blurred backdrop in a circle mask (L1,
 * depth 0.15), the cut-out cup (L2, 0.5), falling grounds screen-blended so their black drops
 * out (L3, 1), and a soft glare that follows the cursor (L4). Still on touch and reduced motion.
 */
export function ShowcaseCard({ showcase, className }: ShowcaseCardProps) {
  const [first, ...rest] = showcase.name.split(' ')

  return (
    <TiltCard glare className={cx('rounded-card border border-line bg-ink p-6 lg:p-8', className)}>
      {/* L1–L3: the picture, in a circle with a brass hairline ring */}
      <div data-reveal="photo" className="relative aspect-square">
        <span aria-hidden="true" className="absolute inset-0 rounded-full border border-brass/60" />
        <span className="absolute inset-[4%] overflow-hidden rounded-full">
          <img
            data-depth="0.15"
            src={showcase.backdrop}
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
          alt={showcase.subject.alt}
          width={1024}
          height={1024}
          loading="lazy"
          decoding="async"
          className="absolute inset-[6%] size-[88%] object-contain"
        />
        <img
          data-depth="1"
          src={showcase.particles}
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
