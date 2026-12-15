import espressoTop from '../assets/images/cutouts/emblem-espresso-top.webp'
import { Container } from '../components/Container.tsx'
import { EmblemMenu } from '../components/EmblemMenu.tsx'
import { RoundButton } from '../components/RoundButton.tsx'
import { address, hours, tagline } from '../content/site.ts'

/**
 * Home hero, static. Desktop: "First [cup] Light" on one line, tagline, address and hours,
 * the brass "Our story" button; the emblem sits right inside a large hairline circle.
 * Mobile: "First [cup]" over "Light", emblem beside the headline (as in the 390 frame).
 * z-10 lifts the section over the slider, so the open radial menu can overlap it.
 */
export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="surface-paper relative isolate z-10 overflow-x-clip">
      <Container className="grid min-h-[30svh] grid-cols-[minmax(0,1fr)_auto] content-center items-center gap-x-4 gap-y-8 pt-4 pb-10 lg:gap-y-4 lg:pt-0 lg:pb-2">
        <h1
          id="hero-title"
          className="type-display-xl col-start-1 row-start-1 min-w-0"
        >
          <span className="whitespace-nowrap">
          First{' '}
          <span
            aria-hidden="true"
            className="inline-block h-[0.66em] w-[1.26em] overflow-hidden rounded-pill bg-paper-deep align-baseline"
          >
            <img
              src={espressoTop}
              alt=""
              width={1024}
              height={1024}
              fetchPriority="high"
              decoding="async"
              className="size-full object-cover"
            />
          </span>
          </span>{' '}
          <span className="block italic lg:inline">Light</span>
        </h1>

        {/* Emblem (the radial menu trigger) with the hairline circle behind it */}
        <div className="relative col-start-2 row-start-1 self-center lg:row-span-2 lg:me-[6vw]">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-[79%] left-[77%] -z-10 size-[16.25rem] -translate-1/2 rounded-full border border-brass/45 lg:top-[36%] lg:left-[6%] lg:size-[29.5rem]"
          />
          <EmblemMenu size="clamp(5.625rem, 3.5357rem + 8.5714vw, 11.25rem)" />
        </div>

        <div className="col-span-2 flex flex-col gap-6 md:flex-row md:items-center md:gap-14 lg:col-span-1">
          <p className="type-body max-w-[23rem]">{tagline}</p>

          <address className="flex flex-col gap-2.5 not-italic">
            <span className="type-nav-caps">{address}</span>
            <span className="type-nav-caps flex flex-wrap gap-x-5 gap-y-2.5">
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
