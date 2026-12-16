import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { hours } from '../content/site.ts'
import { useLenis } from '../hooks/useLenis.ts'
import { useMediaQuery } from '../hooks/useMediaQuery.ts'
import { cx } from '../lib/cx.ts'
import { Container } from './Container.tsx'
import { Emblem } from './Emblem.tsx'
import { CloseIcon } from './icons.tsx'
import { RadialRing } from './RadialRing.tsx'

/** Hover intent before the menu opens, and grace before it closes on leave. */
const OPEN_DELAY = 120
const CLOSE_DELAY = 140

/** Desktop guide: 128px on a 180px emblem (design/Emblem — idle hover radial open dock). */
const INLINE_RADIUS = 128 / 180
const INLINE_TOKEN = 42
/** Mobile sheet: 156px emblem, 128px guide, 52px tokens (design/Mobile 390 — Radial menu on tap). */
const SHEET_EMBLEM = '9.75rem'
const SHEET_RADIUS = 128 / 156
/**
 * Short screens (landscape phones, small phones): a 100px emblem on a 120px guide. The ring then
 * fits about 320px of height, and the top token's label still clears the emblem's ring text.
 * Tokens stay 52px (tap targets).
 */
const SHORT_SCREEN = '(max-height: 42rem)'
const SHORT_EMBLEM = '6.25rem'
const SHORT_RADIUS = 1.2
const SHEET_TOKEN = 52

type OpenedBy = 'hover' | 'pointer' | 'keyboard'

type EmblemMenuProps = {
  /** Emblem diameter, any CSS length. */
  size: string
}

/**
 * The hero emblem as the site's radial menu.
 * Desktop (lg+): the ring opens around the emblem. Mouse: hover with a 120ms intent delay, or
 * click; closes when the pointer leaves the whole ring, on Escape or on an outside click.
 * Touch: tap toggles. Keyboard: Enter / Space open and focus the first item; arrows move.
 * Below lg: a tap opens a full-screen ink sheet with the ring, labels always shown.
 */
export function EmblemMenu({ size }: EmblemMenuProps) {
  const inline = useMediaQuery('(min-width: 64rem)')
  const [open, setOpen] = useState(false)
  const openedBy = useRef<OpenedBy | null>(null)
  const lastPointer = useRef<string>('mouse')
  const timer = useRef<number | undefined>(undefined)
  const areaRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const sheetRef = useRef<HTMLDivElement>(null)
  const listId = useId()
  const sheetId = useId()

  const clearTimer = () => window.clearTimeout(timer.current)

  const show = useCallback((by: OpenedBy) => {
    openedBy.current = by
    setOpen(true)
  }, [])

  const hide = useCallback((returnFocus = false) => {
    window.clearTimeout(timer.current)
    openedBy.current = null
    setOpen(false)
    if (returnFocus) buttonRef.current?.focus({ preventScroll: true })
  }, [])

  // Switching between inline and sheet layouts starts closed.
  const [prevInline, setPrevInline] = useState(inline)
  if (inline !== prevInline) {
    setPrevInline(inline)
    setOpen(false)
  }

  useEffect(() => () => clearTimer(), [])

  // Keyboard opens, and every sheet open, move focus to the first item once the ring is live.
  useEffect(() => {
    if (!open) return
    if (openedBy.current !== 'keyboard' && inline) return
    const id = requestAnimationFrame(() => listRef.current?.querySelector<HTMLElement>('a')?.focus({ preventScroll: true }))
    return () => cancelAnimationFrame(id)
  }, [open, inline])

  // Escape closes and returns focus; an outside press closes (inline).
  useEffect(() => {
    if (!open) return
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') hide(true)
    }
    const onDown = (e: globalThis.PointerEvent) => {
      if (!inline) return
      if (!areaRef.current?.contains(e.target as Node)) hide()
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onDown)
    }
  }, [open, inline, hide])

  // ---- Inline (desktop) pointer handling ----
  const onPointerEnter = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    clearTimer()
    if (!open) timer.current = window.setTimeout(() => show('hover'), OPEN_DELAY)
  }
  const onPointerLeave = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    clearTimer()
    if (open) timer.current = window.setTimeout(() => hide(), CLOSE_DELAY)
  }

  const onButtonClick = (e: MouseEvent) => {
    clearTimer()
    // detail 0: Enter or Space.
    if (e.detail === 0) {
      if (open) hide(true)
      else show('keyboard')
      return
    }
    // A mouse click on a ring that hover already opened keeps it open.
    if (inline && lastPointer.current === 'mouse' && open && openedBy.current === 'hover') {
      openedBy.current = 'pointer'
      return
    }
    if (open) hide()
    else show('pointer')
  }

  const trigger = (
    <button
      ref={buttonRef}
      type="button"
      aria-expanded={open}
      aria-controls={inline ? listId : sheetId}
      aria-haspopup={inline ? undefined : 'dialog'}
      onPointerDown={(e) => (lastPointer.current = e.pointerType)}
      onClick={onButtonClick}
      className="relative z-10 block size-full rounded-full"
    >
      {/* Named by text, not aria-label: the emblem's ring lettering is visible text, and the
          name must not contradict it (the SVG itself is aria-hidden). */}
      <span className="sr-only">Site menu</span>
      <Emblem size="100%" />
    </button>
  )

  if (inline) {
    return (
      <div
        ref={areaRef}
        onPointerEnter={onPointerEnter}
        onPointerLeave={onPointerLeave}
        onBlur={(e) => {
          // Tabbing out of the ring closes it.
          if (open && !e.currentTarget.contains(e.relatedTarget as Node | null)) hide()
        }}
        className="relative"
      >
        <RadialRing
          open={open}
          size={size}
          radius={INLINE_RADIUS}
          tokenSize={INLINE_TOKEN}
          labels="hover"
          listId={listId}
          listRef={listRef}
          onItemClick={() => hide()}
          dock
        >
          {trigger}
        </RadialRing>
      </div>
    )
  }

  return (
    <>
      <div className="relative" style={{ width: size, height: size }}>
        {trigger}
      </div>
      {createPortal(
        <MenuSheet
          id={sheetId}
          open={open}
          sheetRef={sheetRef}
          listId={listId}
          listRef={listRef}
          onClose={(returnFocus) => hide(returnFocus)}
        />,
        document.body,
      )}
    </>
  )
}

type MenuSheetProps = {
  id: string
  open: boolean
  sheetRef: RefObject<HTMLDivElement | null>
  listId: string
  listRef: RefObject<HTMLUListElement | null>
  onClose: (returnFocus: boolean) => void
}

/** Today's hours, from the shared hours list (weekdays first, then the weekend). */
function todaysHours() {
  const day = new Date().getDay()
  return (day === 0 || day === 6 ? hours[1] : hours[0]).time
}

/**
 * Mobile sheet (design/Mobile 390 — Radial menu on tap): full-screen ink, "Where to?" and
 * today's hours, "Good morning.", the large emblem with the ring, a close button below.
 * Page scroll is held while it is open; Tab stays inside it. A tap anywhere but a link or button
 * closes it, as do Escape and the close button. Short screens (landscape) drop the greeting and
 * the hint and move the close button to the corner, so the ring fits.
 */
function MenuSheet({ id, open, sheetRef, listId, listRef, onClose }: MenuSheetProps) {
  const { getLenis } = useLenis()
  const short = useMediaQuery(SHORT_SCREEN)
  const titleId = useId()

  useEffect(() => {
    if (!open) return
    const root = document.documentElement
    const prev = root.style.overflow
    root.style.overflow = 'hidden'
    getLenis()?.stop()
    return () => {
      root.style.overflow = prev
      getLenis()?.start()
    }
  }, [open, getLenis])

  const trapTab = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Tab') return
    const items = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('a[href], button'))
    if (!items.length) return
    const first = items[0]
    const last = items[items.length - 1]
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }

  return (
    <div
      id={id}
      ref={sheetRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      inert={!open}
      onKeyDown={trapTab}
      onClick={(e) => {
        if (!(e.target as Element).closest('a, button')) onClose(false)
      }}
      className={cx(
        'surface-ink fixed inset-0 z-50 flex flex-col overflow-hidden lg:hidden',
        // Visibility flips at once on open (so focus can land inside) and holds until the fade ends on close.
        'duration-340 ease-ui',
        open ? 'visible opacity-100 transition-opacity' : 'invisible opacity-0 transition-[opacity,visibility]',
      )}
    >
      {/* Ground: a soft ellipse rising from the bottom */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-[73%] left-1/2 h-[60rem] w-[180%] -translate-x-1/2 rounded-[50%] bg-paper/4"
      />

      <Container className="relative flex items-center justify-between pt-6">
        <p className="type-nav-caps">Where to?</p>
        <p className="type-nav-caps text-accent">Today {todaysHours()}</p>
      </Container>

      <Container className="relative mt-10 [@media(max-height:42rem)]:hidden">
        <h2 id={titleId} className="type-display-l">
          Good <span className="italic text-accent">morning.</span>
        </h2>
      </Container>

      <div className="relative grid flex-1 place-items-center">
        {/* Outer hairline circle, wider than the screen */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 size-[33rem] -translate-1/2 rounded-full border border-brass/25"
        />
        <RadialRing
          open={open}
          size={short ? SHORT_EMBLEM : SHEET_EMBLEM}
          radius={short ? SHORT_RADIUS : SHEET_RADIUS}
          tokenSize={SHEET_TOKEN}
          labels="always"
          listId={listId}
          listRef={listRef}
          onItemClick={() => onClose(false)}
        >
          {/* Tapping the emblem closes; keyboard users have the close button and Escape. */}
          <div aria-hidden="true" onClick={() => onClose(true)} className="relative z-10 size-full cursor-pointer">
            <Emblem size="100%" tone="dark" />
          </div>
        </RadialRing>
      </div>

      <div className="relative flex flex-col items-center gap-5 pt-6 pb-10 [@media(max-height:42rem)]:absolute [@media(max-height:42rem)]:right-[var(--gutter)] [@media(max-height:42rem)]:bottom-6 [@media(max-height:42rem)]:p-0">
        <button
          type="button"
          onClick={() => onClose(true)}
          aria-label="Close menu"
          className="grid size-14 place-items-center rounded-full border border-paper/35 text-fg transition-[transform,background-color] duration-340 ease-ui hover:bg-fg/8 motion-safe:active:scale-[0.96]"
        >
          <CloseIcon />
        </button>
        <p aria-hidden="true" className="type-nav-caps text-muted [@media(max-height:42rem)]:hidden">
          Tap the emblem to close
        </p>
      </div>
    </div>
  )
}
