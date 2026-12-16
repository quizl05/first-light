import { picture } from '../lib/picture.ts'
import { Container } from '../components/Container.tsx'
import { EmblemMenu } from '../components/EmblemMenu.tsx'
import { RoundButton } from '../components/RoundButton.tsx'
import { address, hours, tagline } from '../content/site.ts'

const espressoTop = picture('cutouts/emblem-espresso-top')

/**
 * Home hero, static. Desktop: "First [cup] Light" on one line, tagline, address and hours,
 * the brass "Our story" button; the emblem sits right inside a large hairline circle.
 * Mobile: "First [cup]" over "Light", emblem beside the headline (as in the 390 frame).
 * z-10 lifts the section over the slider, so the open radial menu can overlap it.
 */
export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="surface-paper relative isolate z-10 overflow-x-clip">
      {/* data-hero-content: the Home slider's lead-in moves and fades this as the slider rises (pin mode). */}
      <Container data-hero-content className="grid min-h-[30svh] grid-cols-[minmax(0,1fr)_auto] content-center items-center gap-x-4 gap-y-8 pt-4 pb-10 lg:gap-y-4 lg:pt-0 lg:pb-2">
        <h1
          data-reveal="lines"
          id="hero-title"
          className="type-display-xl col-start-1 row-start-1 min-w-0"
        >
          <span className="whitespace-nowrap">
          First{' '}
          <span
            aria-hidden="true"
            className="inline-block h-[0.66em] w-[1.26em] overflow-hidden rounded-pill bg-paper-deep align-baseline"
          >
            {/* A 98 → 176px wide pill (1.26em of the display size); the square image covers it. */}
            <img
              src={espressoTop.src}
              srcSet={espressoTop.srcSet}
              sizes="(min-width: 64rem) 11rem, 6.25rem"
              alt=""
              width={1024}
              height={1024}
              decoding="async"
              className="size-full object-cover"
            />
          </span>
          </span>{' '}
          <span className="block italic lg:inline">Light</span>
        </h1>

        {/*
          Emblem (the radial menu trigger) with the hairline circle behind it. --emblem is its diameter;
          from lg it runs 120 → 180px over 1024 → 1440, and ms reserves the open ring's overhang
          (radius 128/180 of the emblem plus half a 42px token, minus the emblem's own half);
          mb reserves the same overhang plus 16px, mt adds 25px more for a fully docked top token
          (1.6×, pushed out along its ray), so the ring clears the navbar.
        */}
        <div className="relative col-start-2 row-start-1 self-center [--emblem:clamp(5.625rem,3.5357rem+8.5714vw,11.25rem)] lg:row-span-2 lg:ms-[calc(var(--emblem)*0.2111+1.3125rem)] lg:mt-[calc(var(--emblem)*0.2111+3.9rem)] lg:mb-[calc(var(--emblem)*0.2111+2.3125rem)] lg:me-[6vw] lg:[--emblem:clamp(7.5rem,-1.731rem+14.423vw,11.25rem)]">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-[79%] left-[77%] -z-10 size-[16.25rem] -translate-1/2 rounded-full border border-brass/45 lg:top-[36%] lg:left-[6%] lg:size-[29.5rem]"
          />
          <EmblemMenu size="var(--emblem)" />
        </div>

        <div className="col-span-2 flex flex-col gap-6 md:flex-row md:items-center md:gap-14 lg:col-span-1 lg:gap-8 xl:gap-14">
          <p className="type-body max-w-[23rem]">{tagline}</p>

          <address className="flex flex-col gap-2.5 not-italic">
            <span className="type-nav-caps whitespace-nowrap">{address}</span>
            <span className="type-nav-caps flex flex-wrap gap-x-5 gap-y-2.5 whitespace-nowrap lg:flex-nowrap">
              {hours.map((h) => (
                <span key={h.days}>
                  {h.days} {h.time}
                </span>
              ))}
            </span>
          </address>

          {/* Not in the 390 frame: the button shows from md up */}
          <div className="hidden md:block">
            <RoundButton href="#about">Our story</RoundButton>
          </div>
        </div>
      </Container>
    </section>
  )
}
