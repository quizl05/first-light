import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  type Ref,
} from 'react'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import { TransitionLink } from './TransitionLink.tsx'
import { radialItems, type RadialItem } from '../content/site.ts'
import { useMediaQuery } from '../hooks/useMediaQuery.ts'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion.ts'
import { cx } from '../lib/cx.ts'
import { tokenPoint } from '../lib/radial.ts'
import { ClockIcon, InfoIcon, InstagramIcon, LocationIcon, MenuIcon } from './icons.tsx'

gsap.registerPlugin(useGSAP)

const icons = { menu: MenuIcon, info: InfoIcon, clock: ClockIcon, location: LocationIcon, instagram: InstagramIcon }

/**
 * Dock: scale at the cursor; across the ring a token is back to 1× 90px from its guide circle,
 * along the ring 1.5 token spacings away, so the two neighbours grow a little (≈1.15×, the
 * frame's 1.18) while the far tokens stay put.
 */
const DOCK_MAX = 1.6
const DOCK_REACH = 90
const DOCK_ALONG = 1.5
const DOCK_TWEEN = { duration: 0.35, ease: 'power3.out' }

/** Cosine falloff: 1 at 0, 0 at `reach` and beyond. */
const falloff = (d: number, reach: number) => (d >= reach ? 0 : (1 + Math.cos((Math.PI * d) / reach)) / 2)

/** Smallest difference between two angles, in radians (0 to π). */
const angleGap = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)))

type DockSetters = { x: gsap.QuickToFunc; y: gsap.QuickToFunc; s: gsap.QuickToFunc }

type RadialRingProps = {
  open: boolean
  /** The centre: the emblem, usually inside a button. Sized by `size`. */
  children: ReactNode
  /** Emblem diameter, any CSS length. */
  size: string
  /** Guide radius as a fraction of the emblem's rendered diameter (128 / 180 on desktop). */
  radius: number
  /** Token diameter in px. */
  tokenSize: number
  /** hover: label shows on hover and focus (always on touch screens). always: label always shown. */
  labels: 'hover' | 'always'
  listId: string
  listRef?: Ref<HTMLUListElement>
  /** Called when an item is activated, so the owner can close. */
  onItemClick?: () => void
  /**
   * Desktop: macOS-dock magnification under a fine pointer, plus a hover area covering the whole
   * ring while open, so moving from the emblem to a token never leaves it. Off on touch and
   * under reduced motion.
   */
  dock?: boolean
  className?: string
}

/**
 * The emblem with its radial menu: a brass guide circle and five round tokens. Opening plays one
 * GSAP timeline (the guide draws in, the tokens fly out from the centre 30ms apart with a slight
 * back ease, the ring lettering turns 20° and the sun rises on the rim); closing reverses it
 * faster. Reduced motion: guide and tokens fade in place, the emblem stays still.
 */
export function RadialRing({
  open,
  children,
  size,
  radius,
  tokenSize,
  labels,
  listId,
  listRef,
  onItemClick,
  dock = false,
  className,
}: RadialRingProps) {
  const scope = useRef<HTMLDivElement>(null)
  const tl = useRef<gsap.core.Timeline | null>(null)
  const openRef = useRef(open)
  const reduced = usePrefersReducedMotion()
  // No dock on touch: only a hovering, fine pointer magnifies.
  const finePointer = useMediaQuery('(hover: hover) and (pointer: fine)')
  const dockOn = dock && finePointer && !reduced
  const docks = useRef<DockSetters[]>([])
  const [diameter, setDiameter] = useState(0)
  // Tokens stay visible while the close plays, then hide (visibility) so they leave the tab order.
  const [shown, setShown] = useState(open)
  const [prevOpen, setPrevOpen] = useState(open)
  if (open !== prevOpen) {
    setPrevOpen(open)
    if (open) setShown(true)
  }
  const radiusPx = diameter * radius

  useLayoutEffect(() => {
    const el = scope.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setDiameter(entry.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useGSAP(
    () => {
      if (!radiusPx) return
      const tokens = gsap.utils.toArray<HTMLElement>('[data-token]')
      const points = radialItems.map((it) => tokenPoint(it.angle, radiusPx))
      const timeline = gsap.timeline({ paused: true, onReverseComplete: () => setShown(false) })

      if (reduced) {
        gsap.set(tokens, { x: (i) => points[i].x, y: (i) => points[i].y, scale: 1 })
        gsap.set('[data-guide]', { strokeDashoffset: 0 })
        timeline.fromTo(['[data-guide]', ...tokens], { opacity: 0 }, { opacity: 1, duration: 0.2, ease: 'none' })
      } else {
        timeline
          .fromTo('[data-guide]', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.7, ease: 'power2.inOut' }, 0)
          .fromTo(
            tokens,
            { x: 0, y: 0, scale: 0.4, opacity: 0 },
            {
              x: (i) => points[i].x,
              y: (i) => points[i].y,
              scale: 1,
              opacity: 1,
              duration: 0.55,
              ease: 'back.out(1.5)',
              stagger: 0.03,
            },
            0.1,
          )
          .to('[data-part="ring-text"]', { rotation: 20, svgOrigin: '100 100', duration: 0.7, ease: 'power2.out' }, 0)
          .to('[data-part="sun"]', { y: -5, duration: 0.7, ease: 'power2.out' }, 0)
      }

      // A rebuild (resize, motion setting) lands on the current state without playing.
      timeline.progress(openRef.current ? 1 : 0)
      tl.current = timeline
    },
    { scope, dependencies: [radiusPx, reduced], revertOnUpdate: true },
  )

  // Dock layer: a wrapper inside each flying token, so its push and scale compose with the open
  // timeline instead of fighting it. Scale goes through --dock-s, which the label divides out.
  useGSAP(
    () => {
      if (!dockOn) return
      const layers = gsap.utils.toArray<HTMLElement>('[data-dock]')
      gsap.set(layers, { x: 0, y: 0, '--dock-s': 1 })
      docks.current = layers.map((el) => ({
        x: gsap.quickTo(el, 'x', DOCK_TWEEN),
        y: gsap.quickTo(el, 'y', DOCK_TWEEN),
        s: gsap.quickTo(el, '--dock-s', DOCK_TWEEN),
      }))
      return () => {
        docks.current = []
      }
    },
    { scope, dependencies: [dockOn], revertOnUpdate: true },
  )

  const resetDock = () => {
    for (const d of docks.current) {
      d.x(0)
      d.y(0)
      d.s(1)
    }
  }

  /**
   * Each token scales by the cursor's distance from its resting centre (never its moved one, so
   * the motion can't feed back on itself), split into across-the-ring and along-the-ring parts.
   * It then moves out along its own ray by the radius it gained, tokenPoint(angle, radius + extra),
   * so its inner edge stays put: grown tokens never cover the emblem or each other.
   */
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dockOn || !open || e.pointerType !== 'mouse' || !docks.current.length || !scope.current) return
    const rect = scope.current.getBoundingClientRect()
    const dx = e.clientX - (rect.left + rect.width / 2)
    const dy = e.clientY - (rect.top + rect.height / 2)
    const across = falloff(Math.abs(Math.hypot(dx, dy) - radiusPx), DOCK_REACH)
    const cursorAngle = Math.atan2(dy, dx)
    const alongReach = DOCK_ALONG * radiusPx * ((2 * Math.PI) / radialItems.length)
    radialItems.forEach((item, i) => {
      const along = falloff(angleGap(cursorAngle, (item.angle * Math.PI) / 180) * radiusPx, alongReach)
      const s = 1 + (DOCK_MAX - 1) * across * along
      const push = tokenPoint(item.angle, (tokenSize / 2) * (s - 1))
      docks.current[i]?.x(push.x)
      docks.current[i]?.y(push.y)
      docks.current[i]?.s(s)
    })
  }

  useEffect(() => {
    openRef.current = open
    if (!open) resetDock()
    const timeline = tl.current
    if (!timeline) return
    if (open) timeline.timeScale(1).play()
    else timeline.timeScale(1.8).reverse()
  }, [open])

  // Arrow keys move round the ring; Home and End jump to the ends.
  const onKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    const links = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('a'))
    const i = links.indexOf(document.activeElement as HTMLElement)
    let next = -1
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (i + 1) % links.length
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (i - 1 + links.length) % links.length
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = links.length - 1
    if (next < 0) return
    e.preventDefault()
    links[next].focus()
  }

  return (
    <div
      ref={scope}
      onPointerMove={onPointerMove}
      onPointerLeave={resetDock}
      className={cx('relative', className)}
      style={{ width: size, height: size }}
    >
      {/* Hover area: the ring plus a grown token and 16px, live only while open. */}
      {dock && (
        <span
          aria-hidden="true"
          className={cx(
            'absolute top-1/2 left-1/2 -translate-1/2 rounded-full',
            open ? 'pointer-events-auto' : 'pointer-events-none',
          )}
          style={{ width: (radiusPx + tokenSize + 16) * 2, height: (radiusPx + tokenSize + 16) * 2 }}
        />
      )}
      {children}

      {/* Guide circle, drawn from 12 o'clock. pathLength 1 lets the dash offset run 1 → 0. */}
      <svg
        aria-hidden="true"
        focusable="false"
        className="pointer-events-none absolute top-1/2 left-1/2 max-w-none -translate-1/2 overflow-visible"
        width={radiusPx * 2}
        height={radiusPx * 2}
        viewBox={`0 0 ${radiusPx * 2 || 1} ${radiusPx * 2 || 1}`}
      >
        <circle
          data-guide
          cx={radiusPx}
          cy={radiusPx}
          r={radiusPx}
          fill="none"
          pathLength={1}
          strokeDasharray="1"
          strokeDashoffset="1"
          strokeWidth="1"
          transform={`rotate(-90 ${radiusPx} ${radiusPx})`}
          className="stroke-brass"
          strokeOpacity="0.8"
        />
      </svg>

      <ul
        id={listId}
        ref={listRef}
        aria-label="Site menu"
        inert={!open}
        onKeyDown={onKeyDown}
        className={cx('absolute top-1/2 left-1/2 z-20 size-0', !shown && 'invisible')}
      >
        {radialItems.map((item) => (
          <li
            key={item.id}
            data-token
            className="absolute opacity-0"
            style={{ left: -tokenSize / 2, top: -tokenSize / 2, width: tokenSize, height: tokenSize }}
          >
            <div data-dock className="size-full">
              <Token item={item} labels={labels} dock={dock} onClick={onItemClick} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

type TokenProps = { item: RadialItem; labels: 'hover' | 'always'; dock: boolean; onClick?: () => void }

/**
 * One round token. Its disc scales with --dock-s (set by the dock tween, 1 otherwise); the label
 * divides it back out so it stays at reading size under the grown disc. With the dock, the
 * hovered token turns brass (design/Emblem — dock state).
 */
function Token({ item, labels, dock, onClick }: TokenProps) {
  const Icon = icons[item.icon]
  const className = cx(
    'group/token relative grid size-full place-items-center rounded-full bg-fg text-surface [scale:var(--dock-s,1)]',
    dock && 'transition-[background-color,color] duration-340 ease-ui hover:bg-brass hover:text-ink',
  )
  const content = (
    <>
      <Icon />
      <span
        className={cx(
          'type-nav-caps pointer-events-none absolute top-full left-1/2 mt-2.5 origin-top -translate-x-1/2 whitespace-nowrap text-fg [scale:calc(1/var(--dock-s,1))]',
          labels === 'hover' &&
            'opacity-0 transition-opacity duration-340 ease-ui group-hover/token:opacity-100 group-focus-visible/token:opacity-100 [@media(hover:none)]:opacity-100',
        )}
      >
        {item.label}
        {'external' in item && <span className="sr-only"> (opens in a new tab)</span>}
      </span>
    </>
  )

  if ('to' in item) {
    return (
      <TransitionLink to={item.to} onClick={onClick} className={className}>
        {content}
      </TransitionLink>
    )
  }
  return (
    <a
      href={item.href}
      onClick={onClick}
      className={className}
      {...('external' in item ? { target: '_blank', rel: 'noreferrer' } : {})}
    >
      {content}
    </a>
  )
}
