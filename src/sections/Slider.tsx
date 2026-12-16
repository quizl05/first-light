import { useCallback, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { gsap } from 'gsap'
import { Observer } from 'gsap/Observer'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { ArrowIcon } from '../components/ArrowIcon.tsx'
import { Container } from '../components/Container.tsx'
import { IconButton } from '../components/IconButton.tsx'
import { PillButton } from '../components/PillButton.tsx'
import { slides, type Slide } from '../content/slides.ts'
import { useLenis } from '../hooks/useLenis.ts'
import { useTilt } from '../hooks/useTilt.ts'
import { useMediaQuery } from '../hooks/useMediaQuery.ts'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion.ts'
import { cx } from '../lib/cx.ts'

gsap.registerPlugin(useGSAP, ScrollTrigger, Observer)

const toneClass = {
  ink: 'surface-ink',
  paper: 'surface-paper',
  green: 'surface-green',
  red: 'surface-red',
} as const

const pad = (n: number) => String(n).padStart(2, '0')
const clamp = gsap.utils.clamp

/** Space between slides at rest: 4px on mobile, 44px from lg (as in the 1440 and 390 frames). */
const GAP_MOBILE = 4
const GAP_DESKTOP = 44
/** Side slides sit at 85%; the circle photo trails the card by 12% of a slide; the text rises 20px as its slide arrives. */
const SIDE_SCALE = 0.85
const PHOTO_LAG = 0.12
const TITLE_RISE = 20
/** Swipe: tween to the target slide, and how far a fling's velocity reaches (s). */
const SETTLE = { duration: 0.5, ease: 'power2.out' }
const FLING = 0.18
/**
 * Pin, with dwell instead of snapping. Each slide owns PIN_PER_SLIDE viewports of scroll (one
 * "segment"): for the first HOLD of it the card stays still at the centre, fully active; the rest
 * moves on to the next slide. The last slide has only its hold, then the pin releases. So the pin
 * is (slides − 1 + HOLD) segments long, and entering it never moves anything at once.
 */
const PIN_PER_SLIDE = 2.56
const HOLD = 0.35
const PIN_SCRUB = 1.2
/**
 * The move between two slides follows power2.inOut; scale and ink run ahead of position (done by
 * 85% of the move), so the outgoing card shrinks and darkens a little before the incoming one
 * reaches the centre.
 */
const travelEase = gsap.parseEase('power2.inOut')
const LOOK_AHEAD = 0.85
/** Tabs, arrows and keys glide to the middle of a slide's hold. */
const JUMP = { duration: 1.2, easing: gsap.parseEase('power2.inOut') }
/** Reduced motion: slides cross-fade in place (s). */
const CROSSFADE = 0.3

/**
 * Pinned scroll, in segments (0 → last + HOLD), to slide positions: `at` places the cards, `look`
 * (slightly ahead) sets their scale and ink. Whole numbers during each hold.
 */
const dwell = (u: number, last: number) => {
  if (u >= last) return { at: last, look: last }
  const k = Math.floor(Math.max(0, u))
  const t = Math.max(0, u) - k
  if (t <= HOLD) return { at: k, look: k }
  const move = (t - HOLD) / (1 - HOLD)
  return { at: k + travelEase(move), look: k + travelEase(Math.min(1, move / LOOK_AHEAD)) }
}
/** Lead-in, before the pin: hero content at 0.4× scroll speed, side slides start 25% further out. */
const HERO_PARALLAX = 0.4
const LEAD_SPREAD = 1.25
const LEAD_TRACK = { scale: 0.9, y: 60 }
const LEAD_GROUND = 0.8

type Mode = 'pin' | 'swipe' | 'static'

/** Height of the sticky navbar; the pinned slider sits right under it. */
const navbarHeight = () => document.querySelector<HTMLElement>('[data-navbar]')?.offsetHeight ?? 0

/**
 * Home slider. One continuous position, p (0 → slides − 1), places every slide: its offset from
 * the centre, its scale (side slides 85%), the ink layer on side slides, a small parallax on the
 * circle photo and a short rise of the title. What drives p depends on the device:
 *
 * - pin (lg, fine pointer, motion allowed): the section pins under the navbar and vertical
 *   scroll scrubs p, resting on each slide for a while (no snapping); tabs, arrows and ←/→
 *   glide Lenis to that slide.
 * - swipe (touch or below lg): horizontal drag with a velocity fling, settling on a slide.
 * - static (reduced motion): no pin and no drag; arrows, tabs and ←/→ cross-fade to the slide.
 *
 * prev/next wrap around in every mode.
 */
export function Slider() {
  const count = slides.length
  const [active, setActive] = useState(0)
  const activeRef = useRef(0)
  const p = useRef({ value: 0 })
  const sectionRef = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const pinRef = useRef<ScrollTrigger | null>(null)
  const { scrollTo, getLenis } = useLenis()

  const reduced = usePrefersReducedMotion()
  const desktopFine = useMediaQuery('(min-width: 64rem) and (pointer: fine)')
  const mode: Mode = reduced ? 'static' : desktopFine ? 'pin' : 'swipe'

  const updateActive = useCallback((i: number) => {
    if (i === activeRef.current) return
    activeRef.current = i
    setActive(i)
  }, [])

  // Pin mode only: the lead-in's spread of the side slides (1 = at rest).
  const spread = useRef({ value: 1 })
  const still = mode === 'static'
  const stillRef = useRef(still)
  useLayoutEffect(() => {
    stillRef.current = still
  })

  /**
   * Places every slide for position `pos`; `look` (default `pos`) sets scale and ink, which the
   * pin runs slightly ahead. Called on every scrub, drag and resize.
   *
   * Static (reduced motion): no offsets, scale, ink or parallax. Every slide sits in the centre and
   * only the active one shows; `fade` cross-fades to it instead of switching at once.
   */
  const render = useCallback(
    (pos: number, look = pos, fade = false) => {
      const track = trackRef.current
      if (!track) return
      p.current.value = pos
      const cards = track.querySelectorAll<HTMLElement>('[data-slide]')
      if (stillRef.current) {
        const target = Math.round(pos)
        cards.forEach((card, i) => {
          gsap.set(card, { x: 0, scale: 1, zIndex: i === target ? 10 : 1 })
          gsap.set(card.querySelector('[data-overlay]'), { opacity: 0 })
          gsap.set(card.querySelector('[data-photo]'), { x: 0 })
          gsap.set(card.querySelector('[data-title]'), { y: 0 })
          gsap.to(card, { autoAlpha: i === target ? 1 : 0, duration: fade ? CROSSFADE : 0, ease: 'none', overwrite: true })
        })
        const bar = sectionRef.current?.querySelector('[data-progress]')
        if (bar) gsap.set(bar, { scaleX: (target + 1) / count })
        return
      }
      const width = cards[0]?.offsetWidth ?? 0
      const gap = window.matchMedia('(min-width: 64rem)').matches ? GAP_DESKTOP : GAP_MOBILE
      cards.forEach((card, i) => {
        const o = i - pos
        const near = Math.min(Math.abs(i - look), 1)
        const opacity = clamp(0, 1, 2 - Math.abs(o))
        gsap.set(card, {
          x: o * (width + gap) * spread.current.value,
          scale: 1 - (1 - SIDE_SCALE) * near,
          zIndex: 10 - Math.round(Math.abs(o) * 2),
          autoAlpha: opacity,
        })
        gsap.set(card.querySelector('[data-overlay]'), { opacity: near })
        gsap.set(card.querySelector('[data-photo]'), { x: -o * width * PHOTO_LAG })
        gsap.set(card.querySelector('[data-title]'), { y: near * TITLE_RISE })
      })
      const bar = sectionRef.current?.querySelector('[data-progress]')
      if (bar) gsap.set(bar, { scaleX: (clamp(0, count - 1, pos) + 1) / count })
    },
    [count],
  )

  // First paint and every resize: re-place at the current position.
  useLayoutEffect(() => {
    render(p.current.value)
    const ro = new ResizeObserver(() => render(p.current.value))
    if (trackRef.current) ro.observe(trackRef.current)
    return () => ro.disconnect()
  }, [render])

  // ---- pin: vertical scroll scrubs p ----
  useGSAP(
    () => {
      if (mode !== 'pin' || !sectionRef.current || !trackRef.current) return
      const section = sectionRef.current
      const steps = count - 1

      /*
       * Lead-in, scrubbed, no pin yet: from the top of the page (or from when the slider's top
       * enters the viewport, if later) until it reaches the navbar. The hero content drifts up at
       * 0.4× scroll speed and fades out, the track scales 0.9 → 1 and rises 60px, the side slides
       * close in from further out, and the ground arc flattens a little. The pin then simply
       * carries on.
       */
      const hero = document.querySelector<HTMLElement>('[data-hero-content]')
      const leadDistance = () => {
        const top = section.getBoundingClientRect().top + window.scrollY
        return top - navbarHeight() - Math.max(0, top - window.innerHeight)
      }
      const lead = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: section,
          start: 'clamp(top bottom)',
          end: () => `top ${navbarHeight()}px`,
          scrub: PIN_SCRUB,
          invalidateOnRefresh: true,
        },
      })
      if (hero) {
        lead
          .fromTo(hero, { y: 0 }, { y: () => leadDistance() * (1 - HERO_PARALLAX), duration: 1 }, 0)
          .fromTo(hero, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.7 }, 0)
      }
      lead
        .fromTo(trackRef.current, { scale: LEAD_TRACK.scale, y: LEAD_TRACK.y }, { scale: 1, y: 0, duration: 1, ease: 'power1.out' }, 0)
        .fromTo(
          spread.current,
          { value: LEAD_SPREAD },
          { value: 1, duration: 1, ease: 'power1.out', onUpdate: () => render(p.current.value) },
          0,
        )
        .fromTo('[data-ground]', { scaleY: 1 }, { scaleY: LEAD_GROUND, duration: 1 }, 0)

      // The scrub runs linearly through the segments; dwell() turns that into holds and moves.
      const segments = { value: 0 }
      const tween = gsap.fromTo(
        segments,
        { value: 0 },
        {
          value: steps + HOLD,
          ease: 'none',
          onUpdate: () => {
            const { at, look } = dwell(segments.value, steps)
            render(at, look)
            updateActive(Math.round(at))
          },
        },
      )
      const st = ScrollTrigger.create({
        trigger: sectionRef.current,
        start: () => `top ${navbarHeight()}px`,
        end: () => `+=${(steps + HOLD) * PIN_PER_SLIDE * window.innerHeight}`,
        pin: true,
        scrub: PIN_SCRUB,
        animation: tween,
        anticipatePin: 1,
        invalidateOnRefresh: true,
      })
      pinRef.current = st
      // No snapping: the holds give every slide a place to rest, and scroll is never corrected.

      // Web fonts change the hero's height, and with it where the pin starts.
      document.fonts?.ready.then(() => ScrollTrigger.refresh())
      return () => {
        spread.current.value = 1
        pinRef.current = null
      }
    },
    { scope: sectionRef, dependencies: [mode, count, render, updateActive], revertOnUpdate: true },
  )

  // ---- swipe: horizontal drag / fling ----
  const dragged = useRef(false)
  useGSAP(
    () => {
      if (mode !== 'swipe' || !trackRef.current) return
      const track = trackRef.current
      let from = 0
      const step = () => (track.querySelector<HTMLElement>('[data-slide]')?.offsetWidth ?? 1) + GAP_MOBILE
      const settle = (target: number) => {
        gsap.to(p.current, { value: target, ...SETTLE, overwrite: true, onUpdate: () => render(p.current.value) })
        updateActive(target)
      }
      const obs = Observer.create({
        target: track,
        type: 'touch,pointer',
        dragMinimum: 6,
        lockAxis: true,
        onPress: () => {
          gsap.killTweensOf(p.current)
          from = p.current.value
          dragged.current = false
        },
        onDrag: (self) => {
          if (self.axis !== 'x') return
          dragged.current = true
          let pos = from - (self.x! - self.startX!) / step()
          // Rubber band past the first and last slide.
          if (pos < 0) pos *= 0.3
          if (pos > count - 1) pos = count - 1 + (pos - (count - 1)) * 0.3
          render(pos)
        },
        onRelease: (self) => {
          if (!dragged.current) return
          const flung = p.current.value - (self.velocityX * FLING) / step()
          const base = Math.round(from)
          settle(clamp(Math.max(0, base - 1), Math.min(count - 1, base + 1), Math.round(flung)))
        },
      })
      return () => obs.kill()
    },
    { scope: trackRef, dependencies: [mode, count, render, updateActive], revertOnUpdate: true },
  )

  // Static mode (and the moment a mode changes): sit exactly on the active slide.
  useLayoutEffect(() => {
    if (mode === 'pin') return
    gsap.killTweensOf(p.current)
    render(activeRef.current)
  }, [mode, render])

  /** Go to slide i (wrapping). Pin: scroll to its place in the pin. Swipe: glide. Static: cross-fade. */
  const go = (i: number) => {
    const target = (i + count) % count
    if (mode === 'pin' && pinRef.current) {
      // The middle of the target slide's hold, so it arrives and rests, never mid-move.
      const st = pinRef.current
      const y = st.start + ((st.end - st.start) * (target + HOLD / 2)) / (count - 1 + HOLD)
      const lenis = getLenis()
      if (lenis) lenis.scrollTo(y, JUMP)
      else scrollTo(y)
      return
    }
    if (mode === 'swipe') {
      gsap.to(p.current, { value: target, ...SETTLE, overwrite: true, onUpdate: () => render(p.current.value) })
    } else {
      render(target, target, true)
    }
    updateActive(target)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    go(activeRef.current + (e.key === 'ArrowRight' ? 1 : -1))
  }

  return (
    <section
      ref={sectionRef}
      aria-roledescription="carousel"
      aria-labelledby="slider-title"
      onKeyDown={onKeyDown}
      className={cx(
        'surface-paper relative isolate flex min-h-[62svh] flex-col overflow-x-clip pt-2 pb-6 lg:pt-5',
        // Pinned, it fills the screen under the navbar so nothing else shows around it.
        mode === 'pin' && 'h-[calc(100svh-4.5rem-1px)] min-h-[34rem]',
      )}
    >
      <h2 id="slider-title" className="sr-only">
        This morning at First Light
      </h2>

      {/* Announces the active slide when it changes (arrows, tabs, keys, swipe or the pinned scroll). */}
      <p aria-live="polite" aria-atomic="true" className="sr-only">
        {`Slide ${active + 1} of ${count}: ${slides[active].label}`}
      </p>

      {/* Ground: a paper-deep ellipse 150% of the width, then flat to the bottom; clipped to the section so it never reaches the footer */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[16.5rem] bottom-0 -z-10 overflow-hidden">
        <span data-ground className="absolute top-0 left-[-25%] aspect-[18/5] w-[150%] rounded-[50%] bg-paper-deep" />
        <span className="absolute inset-x-0 top-[20.8vw] bottom-0 bg-paper-deep" />
      </div>

      {/* Track. --slide-x / --slide-w place the active slide; the next button sits on its right edge. */}
      <div
        ref={trackRef}
        id="slider-track"
        role="group"
        tabIndex={0}
        aria-label="Slides, use the left and right arrow keys"
        onClickCapture={(e) => {
          // A drag that ends on a link is not a click.
          if (dragged.current) {
            e.preventDefault()
            e.stopPropagation()
            dragged.current = false
          }
        }}
        className={cx(
          'relative h-[25rem] rounded-card lg:h-[27rem]',
          mode === 'swipe' && 'touch-pan-y cursor-grab select-none active:cursor-grabbing',
          // Pinned, the card grows with the viewport height (up to 68svh) and centres between navbar and tabs.
          mode === 'pin' && 'my-auto lg:h-[clamp(27rem,68svh,42rem)]',
          '[--slide-w:calc(100%-2*var(--gutter)-3rem)] [--slide-x:var(--gutter)]',
          'lg:[--slide-w:min(57%,51.25rem)] lg:[--slide-x:calc(50%-min(28.5%,25.625rem))]',
        )}
      >
        {slides.map((slide, i) => (
          <SlideCard key={slide.id} slide={slide} index={i} count={count} isActive={i === active} />
        ))}

        <button
          type="button"
          onClick={() => go(active + 1)}
          aria-label="Next slide"
          aria-controls="slider-track"
          className={cx(
            'absolute top-1/2 left-[calc(var(--slide-x)+var(--slide-w))] z-20 grid size-14 -translate-1/2 place-items-center rounded-full bg-brass text-ink lg:size-18',
            'transition-transform duration-340 ease-ui motion-safe:hover:scale-[1.05] motion-safe:active:scale-[0.96]',
          )}
        >
          <ArrowIcon className="size-4" />
        </button>
      </div>

      {/* Controls */}
      <Container className={cx('flex items-center justify-between gap-6 pt-8 lg:pt-10', mode !== 'pin' && 'mt-auto')}>
        <ul className="hidden flex-wrap gap-2 lg:flex" aria-label="Slides">
          {slides.map((slide, i) => (
            <li key={slide.id}>
              <button
                type="button"
                onClick={() => go(i)}
                aria-controls={`slide-${slide.id}`}
                aria-current={i === active ? 'true' : undefined}
                className={cx(
                  'type-nav-caps h-11 rounded-pill border px-6 transition-[background-color,color,border-color] duration-340 ease-ui',
                  i === active ? 'border-fg bg-fg text-surface' : 'border-line hover:bg-fg/6',
                )}
              >
                {slide.label}
              </button>
            </li>
          ))}
        </ul>

        <div className="flex w-full items-center gap-6 lg:w-auto lg:gap-8">
          <p aria-hidden="true" className="type-item whitespace-nowrap tabular-nums">
            {pad(active + 1)}
            <span className="opacity-55"> / {pad(count)}</span>
          </p>
          <span aria-hidden="true" className="relative h-px flex-1 bg-line lg:w-36 lg:flex-none">
            <span data-progress className="absolute inset-x-0 top-[-0.5px] h-0.5 origin-left bg-fg" />
          </span>
          {mode !== 'static' && (
            <span aria-hidden="true" className="type-nav-caps lg:hidden">
              Swipe
            </span>
          )}
          <IconButton label="Previous slide" onClick={() => go(active - 1)} className={mode === 'static' ? undefined : 'hidden lg:grid'}>
            <ArrowIcon direction="left" />
          </IconButton>
        </div>
      </Container>
    </section>
  )
}

type SlideCardProps = { slide: Slide; index: number; count: number; isActive: boolean }

/** One slide. Position, scale, ink layer, photo parallax and title rise are set by the Slider. */
function SlideCard({ slide, index, count, isActive }: SlideCardProps) {
  // Light tilt on the active slide's photo, on its own wrapper inside data-photo (the Slider's parallax layer).
  const tiltRef = useTilt<HTMLDivElement>({ max: 4, enabled: isActive })
  const from = slide.items.length ? Math.min(...slide.items.map((it) => it.price)) : null

  return (
    <div
      id={`slide-${slide.id}`}
      data-slide
      role="group"
      aria-roledescription="slide"
      aria-label={`${index + 1} of ${count}`}
      aria-hidden={isActive ? undefined : true}
      inert={!isActive}
      className={cx(
        toneClass[slide.tone],
        'absolute top-0 left-(--slide-x) h-full w-(--slide-w) origin-center overflow-hidden rounded-card lg:rounded-slide',
      )}
    >
      {/* Photo in a circle mask, with a brass hairline ring around it. The outer box is placed with
          CSS translate; GSAP moves only the inner data-photo layer (parallax), never the two together. */}
      <div className="absolute top-4 left-1/2 size-[13.75rem] -translate-x-1/2 lg:top-1/2 lg:left-[77%] lg:size-[clamp(18.75rem,7.06rem+18.27vw,23.5rem)] lg:-translate-1/2">
        <div data-photo className="absolute inset-0">
          {/* Tilt wrapper: its own transform, so it never fights the parallax on data-photo. */}
          <div ref={tiltRef} className="absolute inset-0 rounded-full">
            <span aria-hidden="true" className="absolute inset-0 rounded-full border border-brass/60" />
            <span className="absolute inset-[6%] overflow-hidden rounded-full bg-surface">
              <img
                src={slide.image.src}
                srcSet={slide.image.srcSet}
                // The circle: 194px on mobile, 265 → 331px from lg (88% of the ring).
                sizes="(min-width: 64rem) 21rem, 12.25rem"
                alt={slide.image.alt}
                width={1024}
                height={1024}
                // The first slide's photo is the LCP on mobile.
                loading={index === 0 ? 'eager' : 'lazy'}
                fetchPriority={index === 0 ? 'high' : undefined}
                decoding="async"
                draggable={false}
                className={cx('size-full', slide.image.fit === 'cover' ? 'object-cover' : 'object-contain p-[8%]')}
              />
            </span>
          </div>
        </div>
      </div>

      {/* Text */}
      <div data-title className="relative flex h-full flex-col gap-3 p-6 pt-[15.25rem] lg:w-[max(50%,20rem)] lg:gap-0 lg:p-[3.25rem] lg:pb-10">
        <p className="type-nav-caps flex flex-wrap gap-x-3 gap-y-1 text-label">
          <span>{pad(index + 1)}</span>
          <span>{slide.label}</span>
          {slide.meta && <span>{slide.meta}</span>}
        </p>

        <h3 className="type-display-m lg:mt-4">
          {slide.title} <span className="italic text-accent lg:block">{slide.titleItalic}</span>
        </h3>

        <p className="hidden max-w-[21rem] text-[0.9375rem] leading-[1.5] lg:mt-4 lg:block">{slide.text}</p>

        {slide.items.length > 0 && (
          <>
            {/* Desktop: full list with hairlines */}
            <ul className="mt-auto hidden max-w-[23rem] pt-4 lg:block">
              {slide.items.map((it) => (
                <li key={it.name} className="flex items-baseline justify-between gap-4 border-t border-line py-2">
                  <span className="text-[0.9375rem] font-normal">{it.name}</span>
                  <span className="text-[0.9375rem] font-medium tabular-nums">{it.price} zł</span>
                </li>
              ))}
            </ul>

            {/* Mobile: names on one line, lowest price on the right */}
            <div className="flex items-baseline justify-between gap-4 border-t border-line pt-3 lg:hidden">
              <ul className="flex flex-wrap gap-x-2.5 text-sm font-normal">
                {slide.items.map((it) => (
                  <li key={it.name}>{it.name}</li>
                ))}
              </ul>
              {from !== null && <span className="text-[0.9375rem] font-medium whitespace-nowrap">from {from} zł</span>}
            </div>
          </>
        )}

        {slide.link && (
          <div className="lg:mt-auto">
            <PillButton to={slide.link.to} draggable={false}>
              {slide.link.label}
            </PillButton>
          </div>
        )}
      </div>

      {/* Side slides are darkened with an ink layer rather than faded, so their colours stay clean on paper */}
      <span data-overlay aria-hidden="true" className="pointer-events-none absolute inset-0 bg-ink/35 opacity-0" />
    </div>
  )
}
