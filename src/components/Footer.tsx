import { address, footer, hours, instagramUrl, mapsUrl } from '../content/site.ts'
import { Container } from './Container.tsx'
import { IconButton } from './IconButton.tsx'
import { InstagramIcon, LocationIcon } from './icons.tsx'
import { RoundButton } from './RoundButton.tsx'

/**
 * Site footer, on every page. Ink, with a curved top drawn as an SVG half-ellipse that sits on
 * the paper above. Holds the hash targets the nav links use: #contact (the footer), #about
 * (heading and story) and #hours (address and hours).
 *
 * Desktop: heading left, brass "Back to top" right; a hairline row of address, hours and the
 * round icon buttons; then a small row with the copyright and credit.
 * Mobile (390 frame): heading, then address and hours left with the brass button beside them.
 */
/** Read once when the module loads. */
const year = new Date().getFullYear()

export function Footer() {
  return (
    <footer id="contact" aria-labelledby="footer-title" className="scroll-mt-2">
      <svg
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="block h-[clamp(4.25rem,2.3rem+8vw,9.5rem)] w-full text-ink"
      >
        <path d="M0 100 A50 100 0 0 1 100 100 Z" fill="currentColor" />
      </svg>

      <div className="surface-ink -mt-px">
        <Container className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-6 pt-2 pb-8 lg:pt-4 lg:pb-10">
          <div id="about" className="col-span-2 min-w-0 scroll-mt-10 lg:col-span-1">
            <h2 data-reveal="lines" id="footer-title" className="min-w-0">
              <span className="type-display-l block">{footer.title}</span>
              <span className="type-display-italic mt-3 block text-accent lg:mt-6">{footer.titleItalic}</span>
            </h2>
            <p className="type-small mt-6 max-w-[27rem] text-muted lg:mt-8">{footer.story}</p>
          </div>

          <div data-reveal="pop" className="col-start-2 row-start-2 mt-10 self-start lg:row-start-1 lg:mt-0 lg:self-center">
            <RoundButton href="#top" arrow="up" size="lg">
              Back to top
            </RoundButton>
          </div>

          <div
            id="hours"
            className="col-start-1 row-start-2 mt-10 flex min-w-0 scroll-mt-10 flex-col gap-3 lg:col-span-2 lg:mt-14 lg:grid lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:items-center lg:gap-6 lg:border-t lg:border-line lg:pt-6"
          >
            <address className="type-nav-caps not-italic">{address}</address>
            <p className="type-nav-caps flex flex-wrap gap-x-5 gap-y-3">
              {hours.map((h) => (
                <span key={h.days}>
                  {h.days} {h.time}
                </span>
              ))}
            </p>
            <div className="mt-3 flex gap-2 lg:mt-0 lg:justify-self-end">
              <IconButton href={mapsUrl} target="_blank" rel="noreferrer" label="Kazimierz on Google Maps (opens in a new tab)">
                <LocationIcon />
              </IconButton>
              <IconButton href={instagramUrl} target="_blank" rel="noreferrer" label="Instagram (opens in a new tab)">
                <InstagramIcon />
              </IconButton>
            </div>
          </div>

          <div className="type-small col-span-2 mt-10 flex flex-col gap-1 border-t border-line pt-5 text-muted lg:mt-8 lg:flex-row lg:justify-between">
            <p>© {year} First Light</p>
            <p>
              Concept project by{' '}
              <a
                href={footer.author.href}
                target="_blank"
                rel="noreferrer"
                className="text-fg underline decoration-line underline-offset-4 transition-[text-decoration-color] duration-340 ease-ui hover:decoration-current"
              >
                {footer.author.name}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </p>
          </div>
        </Container>
      </div>
    </footer>
  )
}
