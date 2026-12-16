import { useEffect, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react'
import { instagramUrl, locationHref, navLinks } from '../content/site.ts'
import { usePageTransition } from '../hooks/usePageTransition.ts'
import { useScrolledPast } from '../hooks/useScrolledPast.ts'
import { cx } from '../lib/cx.ts'
import { Container } from './Container.tsx'
import { Emblem } from './Emblem.tsx'
import { IconButton } from './IconButton.tsx'
import { CloseIcon, InstagramIcon, LinesIcon, LocationIcon } from './icons.tsx'
import { PillButton } from './PillButton.tsx'
import { TransitionLink } from './TransitionLink.tsx'

type NavbarProps = {
  /** light: paper bar, ink text. dark: ink bar, paper text. Later it follows the section underneath. */
  tone?: 'light' | 'dark'
  /** Sticks to the top of the viewport. Off only for previews. */
  sticky?: boolean
  /** Home: no fill at the top, so the hero's hairline circle shows through the bar. */
  transparentAtTop?: boolean
}

/** Scroll distance after which the bar takes its fill and hairline. */
const SCROLLED_AT = 40

/** Tiny caps link; the current page gets a brass underline, hover a currentColor one. */
const linkClass = cx(
  'type-nav-caps relative inline-block py-2',
  'after:absolute after:inset-x-0 after:bottom-1 after:h-px after:bg-current after:opacity-0',
  'hover:after:opacity-100 aria-[current=page]:after:bg-brass aria-[current=page]:after:opacity-100',
)

/**
 * Site header, three columns at every size with the emblem centred. Desktop (lg+): links left,
 * icon buttons and the Menu pill right. Below lg: the toggle left, the Menu pill right; the links
 * open in a panel under the bar, which closes on a link, Escape or a tap outside the header.
 */
export function Navbar({ tone = 'light', sticky = true, transparentAtTop = false }: NavbarProps) {
  const [open, setOpen] = useState(false)
  const scrolled = useScrolledPast(SCROLLED_AT)
  // The open mobile panel always gets the solid bar above it.
  const bare = transparentAtTop && !scrolled && !open
  const panelId = useId()
  const toggleRef = useRef<HTMLButtonElement>(null)
  // From the shown page, so the underline moves with the swap, not when the URL changes.
  const { pathname } = usePageTransition().location

  // Escape closes the panel and returns focus to the toggle; a tap outside the header closes it.
  const headerRef = useRef<HTMLElement>(null)
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      toggleRef.current?.focus()
    }
    const onDown = (e: PointerEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onDown)
    }
  }, [open])

  // Opening moves focus to the panel's first link.
  const panelRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (open) panelRef.current?.querySelector<HTMLElement>('a[href]')?.focus()
  }, [open])

  /**
   * Tab stays in the panel while it is open. The toggle sits in the bar above it (it is also the
   * close button), so the loop is: toggle, the panel's links and buttons, back to the toggle.
   */
  const trapTab = (e: ReactKeyboardEvent) => {
    if (!open || e.key !== 'Tab' || !panelRef.current || !toggleRef.current) return
    const loop = [toggleRef.current, ...panelRef.current.querySelectorAll<HTMLElement>('a[href], button')]
    const i = loop.indexOf(document.activeElement as HTMLElement)
    if (i < 0) return
    e.preventDefault()
    loop[(i + (e.shiftKey ? -1 : 1) + loop.length) % loop.length].focus()
  }

  // A new page closes the panel.
  const [prevPath, setPrevPath] = useState(pathname)
  if (pathname !== prevPath) {
    setPrevPath(pathname)
    setOpen(false)
  }

  return (
    <header
      ref={headerRef}
      onKeyDown={trapTab}
      data-navbar={sticky ? '' : undefined}
      className={cx(
        tone === 'dark' ? 'surface-ink' : 'surface-paper',
        sticky ? 'sticky top-0' : 'relative',
        'z-40 border-b transition-[background-color,border-color] duration-340 ease-ui',
        bare && 'bg-transparent',
        sticky && scrolled ? 'border-line' : 'border-transparent',
      )}
    >
      <Container
        as="nav"
        aria-label="Main"
        className="grid h-18 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-4"
      >
        {/* Mobile: the toggle for the links panel */}
        <div className="lg:hidden">
          <IconButton
            ref={toggleRef}
            label={open ? 'Close navigation' : 'Open navigation'}
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpen((v) => !v)}
            className="lg:hidden"
          >
            {open ? <CloseIcon /> : <LinesIcon />}
          </IconButton>
        </div>

        {/* Desktop links */}
        <ul className="hidden items-center gap-8 lg:flex">
          {navLinks.map((l) => (
            <li key={l.label}>
              {l.to === '/menu' ? (
                <TransitionLink to={l.to} aria-current={pathname === l.to ? 'page' : undefined} className={linkClass}>
                  {l.label}
                </TransitionLink>
              ) : (
                <a href={l.to} className={linkClass}>
                  {l.label}
                </a>
              )}
            </li>
          ))}
        </ul>

        {/* Emblem mark, links home */}
        <TransitionLink to="/" aria-label="First Light, home" className="shrink-0 justify-self-center rounded-full">
          <Emblem variant="mark" size={44} tone={tone} />
        </TransitionLink>

        {/* Actions */}
        <div className="flex items-center gap-2 justify-self-end">
          <IconButton href={locationHref} label="Location and hours" className="hidden lg:grid">
            <LocationIcon />
          </IconButton>
          <IconButton
            href={instagramUrl}
            target="_blank"
            rel="noreferrer"
            label="Instagram (opens in a new tab)"
            className="hidden lg:grid"
          >
            <InstagramIcon />
          </IconButton>
          <PillButton to="/menu" className="ms-1">
            Menu
          </PillButton>
        </div>
      </Container>

      {/* Mobile panel: a modal dialog, shown and hidden instantly (no motion to reduce) */}
      <div
        id={panelId}
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation"
        hidden={!open}
        className="absolute inset-x-0 top-full max-h-[calc(100svh-4.5rem)] overflow-y-auto overscroll-contain border-y border-line bg-surface text-fg lg:hidden"
      >
        <Container className="flex flex-col gap-6 py-6">
          <ul className="flex flex-col">
            {navLinks.map((l) => (
              <li key={l.label} className="border-b border-line last:border-b-0">
                {l.to === '/menu' ? (
                  <TransitionLink
                    to={l.to}
                    aria-current={pathname === l.to ? 'page' : undefined}
                    onClick={() => setOpen(false)}
                    className="type-nav-caps block py-4"
                  >
                    {l.label}
                  </TransitionLink>
                ) : (
                  <a href={l.to} onClick={() => setOpen(false)} className="type-nav-caps block py-4">
                    {l.label}
                  </a>
                )}
              </li>
            ))}
          </ul>
          <div className="flex gap-2">
            <IconButton href={locationHref} label="Location and hours" onClick={() => setOpen(false)}>
              <LocationIcon />
            </IconButton>
            <IconButton href={instagramUrl} target="_blank" rel="noreferrer" label="Instagram (opens in a new tab)">
              <InstagramIcon />
            </IconButton>
          </div>
        </Container>
      </div>
    </header>
  )
}
