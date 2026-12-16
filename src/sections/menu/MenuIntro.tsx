import { ArrowIcon } from '../../components/ArrowIcon.tsx'
import { Container } from '../../components/Container.tsx'
import { TransitionLink } from '../../components/TransitionLink.tsx'
import { menu, menuIntro } from '../../content/menu.ts'

/**
 * Menu intro, static. "Coffee [cup] at" over an italic "first light", a large brass hairline
 * circle behind, and on the right the note plus category pills that jump to each block.
 * Mobile: a Home link on top, everything in one column (design/Mobile 390 — Menu).
 */
export function MenuIntro() {
  return (
    <section aria-labelledby="menu-title" className="surface-paper relative isolate overflow-x-clip">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-[9rem] left-[54%] -z-10 size-[20rem] rounded-full border border-brass/40 lg:-top-[11rem] lg:left-[36%] lg:size-[38.75rem]"
      />

      <Container className="grid gap-y-6 pt-6 pb-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:items-end lg:gap-x-12 lg:pt-12 lg:pb-14">
        <div className="min-w-0">
          <TransitionLink
            to="/"
            className="type-nav-caps mb-6 inline-flex items-center gap-2.5 py-2 lg:hidden"
          >
            <ArrowIcon direction="left" className="size-3" />
            Home
          </TransitionLink>

          <p className="type-nav-caps hidden lg:mb-8 lg:block">{menuIntro.note}</p>

          <h1 data-reveal="lines" id="menu-title" className="type-display-xl min-w-0 max-lg:text-[clamp(3.5rem,2rem+6vw,4.875rem)]">
            <span className="whitespace-nowrap">
              {menuIntro.title}{' '}
              <span
                aria-hidden="true"
                className="inline-block h-[0.6em] w-[1.15em] lg:h-[0.74em] lg:w-[1.5em] overflow-hidden rounded-pill bg-paper-deep align-baseline"
              >
                {/* A 64 → 210px pill, the cup zoomed 1.35×. */}
                <img
                  src={menuIntro.cup.src}
                  srcSet={menuIntro.cup.srcSet}
                  sizes="(min-width: 64rem) 18rem, 5.5rem"
                  alt=""
                  width={1024}
                  height={1024}
                  decoding="async"
                  className="size-full scale-[1.35] object-contain"
                />
              </span>{' '}
              {menuIntro.titleEnd}
            </span>{' '}
            <span className="block italic">{menuIntro.titleItalic}</span>
          </h1>
        </div>

        <div className="lg:pb-3">
          <p className="type-body max-w-[22rem]">{menuIntro.text}</p>
          <nav aria-label="Menu sections" className="mt-6">
            <ul className="flex flex-wrap gap-2">
              {menu.map((s) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className="type-nav-caps inline-flex h-11 items-center rounded-pill border border-line px-5 transition-[background-color] duration-340 ease-ui hover:bg-fg/6"
                  >
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </Container>
    </section>
  )
}
