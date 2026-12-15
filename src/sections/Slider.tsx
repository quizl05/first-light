import { useState } from 'react'
import { ArrowIcon } from '../components/ArrowIcon.tsx'
import { Container } from '../components/Container.tsx'
import { IconButton } from '../components/IconButton.tsx'
import { PillButton } from '../components/PillButton.tsx'
import { slides, type Slide } from '../content/slides.ts'
import { cx } from '../lib/cx.ts'

const toneClass = {
  ink: 'surface-ink',
  paper: 'surface-paper',
  green: 'surface-green',
  red: 'surface-red',
} as const

const pad = (n: number) => String(n).padStart(2, '0')

/**
 * Where a slide sits relative to the active one. Static for now (stage 11 animates it):
 * the active slide is centred (desktop) or at the left gutter (mobile); its neighbours are
 * scaled to 85% in full colour, darkened by an ink layer (see SlideCard) and peek in from the
 * edges; the rest are hidden.
 */
const positionClass = (offset: number) => {
  if (offset === 0) return 'z-10'
  if (offset === 1)
    return 'z-0 translate-x-[calc(100%+0.25rem)] scale-[0.85] lg:translate-x-[calc(100%+2.75rem)]'
  if (offset === -1)
    return 'z-0 translate-x-[calc(-100%-0.25rem)] scale-[0.85] lg:translate-x-[calc(-100%-2.75rem)]'
  return cx('invisible opacity-0', offset > 0 ? 'translate-x-[200%]' : '-translate-x-[200%]')
}

/**
 * Home slider, static markup: one large slide, darkened neighbours, a brass "next" button on the
 * active slide's right edge, and below it category tabs, a counter and a "previous" button.
 * Arrows and tabs change the index directly; prev/next wrap around.
 */
export function Slider() {
  const [active, setActive] = useState(0)
  const count = slides.length
  const go = (i: number) => setActive((i + count) % count)

  return (
    <section
      aria-roledescription="carousel"
      aria-labelledby="slider-title"
      className="surface-paper relative isolate flex min-h-[62svh] flex-col overflow-x-clip pt-2 pb-6 lg:pt-5"
    >
      <h2 id="slider-title" className="sr-only">
        This morning at First Light
      </h2>

      {/* Ground: a paper-deep ellipse 150% of the width, then flat to the bottom; clipped to the section so it never reaches the footer */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[16.5rem] bottom-0 -z-10 overflow-hidden">
        <span className="absolute top-0 left-1/2 aspect-[18/5] w-[150%] -translate-x-1/2 rounded-[50%] bg-paper-deep" />
        <span className="absolute inset-x-0 top-[20.8vw] bottom-0 bg-paper-deep" />
      </div>

      {/* Track. --slide-x / --slide-w place the active slide; the next button sits on its right edge. */}
      <div
        id="slider-track"
        aria-live="polite"
        className={cx(
          'relative h-[25rem] lg:h-[27rem]',
          '[--slide-w:calc(100%-2*var(--gutter)-3rem)] [--slide-x:var(--gutter)]',
          'lg:[--slide-w:min(57%,51.25rem)] lg:[--slide-x:calc(50%-min(28.5%,25.625rem))]',
        )}
      >
        {slides.map((slide, i) => (
          <SlideCard key={slide.id} slide={slide} index={i} count={count} offset={i - active} />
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
      <Container className="mt-auto flex items-center justify-between gap-6 pt-8 lg:pt-10">
        <ul className="hidden flex-wrap gap-2 lg:flex" aria-label="Slides">
          {slides.map((slide, i) => (
            <li key={slide.id}>
              <button
                type="button"
                onClick={() => go(i)}
                aria-controls={`slide-${slide.id}`}
                aria-current={i === active ? 'true' : undefined}
                className={cx(
                  'type-nav-caps h-11 rounded-pill border px-6 transition-[background-color] duration-340 ease-ui',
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
            <span
              className="absolute top-[-0.5px] left-0 h-0.5 bg-fg"
              style={{ width: `${((active + 1) / count) * 100}%` }}
            />
          </span>
          <span aria-hidden="true" className="type-nav-caps lg:hidden">
            Swipe
          </span>
          <IconButton label="Previous slide" onClick={() => go(active - 1)} className="hidden lg:grid">
            <ArrowIcon direction="left" />
          </IconButton>
        </div>
      </Container>
    </section>
  )
}

type SlideCardProps = { slide: Slide; index: number; count: number; offset: number }

function SlideCard({ slide, index, count, offset }: SlideCardProps) {
  const isActive = offset === 0
  const from = slide.items.length ? Math.min(...slide.items.map((it) => it.price)) : null

  return (
    <article
      id={`slide-${slide.id}`}
      role="group"
      aria-roledescription="slide"
      aria-label={`${index + 1} of ${count}`}
      aria-hidden={isActive ? undefined : true}
      inert={!isActive}
      className={cx(
        toneClass[slide.tone],
        'absolute top-0 left-(--slide-x) h-full w-(--slide-w) origin-center overflow-hidden rounded-card lg:rounded-slide',
        positionClass(offset),
      )}
    >
      {/* Photo in a circle mask, with a brass hairline ring around it */}
      <div className="absolute top-4 left-1/2 size-[13.75rem] -translate-x-1/2 lg:top-1/2 lg:left-[77%] lg:size-[clamp(18.75rem,7.06rem+18.27vw,23.5rem)] lg:-translate-1/2"
      >
        <span aria-hidden="true" className="absolute inset-0 rounded-full border border-brass/60" />
        <span className="absolute inset-[6%] overflow-hidden rounded-full bg-surface">
          <img
            src={slide.image.src}
            alt={slide.image.alt}
            width={1024}
            height={1024}
            loading={index === 0 ? 'eager' : 'lazy'}
            decoding="async"
            className={cx('size-full', slide.image.fit === 'cover' ? 'object-cover' : 'object-contain p-[8%]')}
          />
        </span>
      </div>

      {/* Text */}
      <div className="relative flex h-full flex-col gap-3 p-6 pt-[15.25rem] lg:w-[max(50%,20rem)] lg:gap-0 lg:p-[3.25rem] lg:pb-10">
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
            <PillButton to={slide.link.to}>{slide.link.label}</PillButton>
          </div>
        )}
      </div>

      {/* Side slides are darkened with an ink layer rather than faded, so their colours stay clean on paper */}
      {!isActive && <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-ink/35" />}
    </article>
  )
}
