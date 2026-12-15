import { useId } from 'react'
import { cx } from '../lib/cx.ts'

/** Ring lettering from design/Emblem — idle hover radial open dock.png. Ends on a dot so it loops. */
const DEFAULT_RING_TEXT = 'FIRST LIGHT · EST. 07:00 · KRAKÓW · COFFEE AT DAWN · '

type EmblemProps = {
  /** Rendered width and height in px, or any CSS length (e.g. a clamp()). */
  size?: number | string
  /** light: drawn in ink for paper and red. dark: drawn in paper for ink and green. Brass stays brass. */
  tone?: 'light' | 'dark'
  /** full: ring lettering and guide circle. mark: ring, cup and sun only, for small sizes (navbar). */
  variant?: 'full' | 'mark'
  ringText?: string
  /** Accessible name. Without it the emblem is decorative (aria-hidden), e.g. inside a labelled link. */
  title?: string
  className?: string
}

/**
 * The First Light emblem: a cup seen from above, the sun rising on its rim, lettering on a circle.
 * viewBox is 200 × 200, centre (100, 100). Parts carry data-part (and ids) for later animation:
 * ring, guide, ring-text, sun, cup.
 */
export function Emblem({
  size = 180,
  tone = 'light',
  variant = 'full',
  ringText = DEFAULT_RING_TEXT,
  title,
  className,
}: EmblemProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const id = (part: string) => `emblem-${uid}-${part}`
  const full = variant === 'full'
  const dimension = typeof size === 'number' ? `${size}px` : size

  // Text baseline circle, starting at about 8 o'clock and running clockwise.
  const r = 79
  const a = (160 * Math.PI) / 180
  const sx = 100 + r * Math.cos(a)
  const sy = 100 + r * Math.sin(a)
  const textPath = `M ${sx} ${sy} A ${r} ${r} 0 1 1 ${200 - sx} ${200 - sy} A ${r} ${r} 0 1 1 ${sx} ${sy}`

  // The mark scales the cup and sun up to fill the ring.
  const subjectTransform = full ? undefined : 'translate(100 100) scale(1.7) translate(-103 -102)'
  const cupStroke = full ? 2.4 : 3.2

  return (
    <svg
      viewBox="0 0 200 200"
      width="100%"
      height="100%"
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
      className={cx('block shrink-0 overflow-visible', tone === 'dark' ? 'text-paper' : 'text-ink', className)}
      style={{ width: dimension, height: dimension }}
    >
      <g id={id('ring')} data-part="ring">
        <circle cx="100" cy="100" r="99" fill="none" className="stroke-brass" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      </g>

      {full && (
        <>
          <g id={id('guide')} data-part="guide">
            <circle
              cx="100"
              cy="100"
              r="66"
              fill="none"
              className="stroke-brass"
              strokeOpacity="0.7"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
          </g>

          <g id={id('ring-text')} data-part="ring-text">
            <path id={id('text-path')} d={textPath} fill="none" />
            <text
              fill="currentColor"
              fontSize="10.5"
              fontWeight="500"
              className="font-sans"
              style={{ textTransform: 'uppercase' }}
            >
              <textPath href={`#${id('text-path')}`} textLength={2 * Math.PI * r - 1} lengthAdjust="spacing">
                {ringText}
              </textPath>
            </text>
          </g>
        </>
      )}

      <g transform={subjectTransform}>
        <g id={id('sun')} data-part="sun" className="fill-brass stroke-brass">
          <path d="M 88 72 A 12 12 0 0 1 112 72 Z" stroke="none" />
          <line x1="77" y1="72.5" x2="123" y2="72.5" strokeWidth="1.2" />
        </g>

        <g id={id('cup')} data-part="cup" fill="none" stroke="currentColor" strokeWidth={cupStroke}>
          <path d="M 133.5 103.5 h 2.5 a 6 6 0 0 1 0 12 h -2.5" strokeLinecap="round" />
          <circle cx="100" cy="109" r="32.5" />
          <circle cx="100" cy="109" r="25" fill="currentColor" stroke="none" />
        </g>
      </g>
    </svg>
  )
}
