import { Container } from '../../components/Container.tsx'
import { Section } from '../../components/Section.tsx'
import { anchorProps, type BlockProps } from './helpers.ts'
import { MaskedCutout, Price, SectionLabel } from './parts.tsx'

/**
 * Bakes: green rounded block. Desktop: a large featured circle inside a brass hairline ring on
 * the left, a smaller circle overlapping its lower right; heading and a hairline list with
 * round thumbnails on the right. Mobile: heading, the large circle, then the list.
 */
export function BakesBlock({ section, number }: BlockProps) {
  const { feature } = section
  return (
    <Section tone={section.tone} rounded {...anchorProps(section)}>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-[2rem] -right-[6rem] -z-10 size-[15rem] rounded-full border border-brass/40 lg:hidden"
      />

      <Container className="grid gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-x-16">
        <div className="min-w-0 lg:col-start-2 lg:row-start-1">
          <SectionLabel number={number} meta={section.meta} />
          <h2 data-reveal="lines" id={`${section.id}-title`} className="mt-5 min-w-0">
            <span className="type-display-l block">{section.title}</span>
            <span className="type-display-italic mt-4 block text-accent lg:mt-7">{section.titleItalic}</span>
          </h2>
        </div>

        {feature && (
          <div className="relative mx-auto aspect-square w-[min(100%,18.5rem)] lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:mx-0 lg:w-[min(100%,36rem)] lg:self-center">
            <span aria-hidden="true" className="absolute inset-0 rounded-full border border-brass/60" />
            {/* The circle (18.5 → 36rem) at 88%, zoomed 1.2×. */}
            <MaskedCutout
              image={feature}
              className="absolute! inset-[6%] rounded-full bg-paper/8"
              imgClassName="scale-[1.2]"
              sizes="(min-width: 64rem) min(38rem, 45vw), 19.5rem"
            />
            {feature.accent && (
              <MaskedCutout
                image={feature.accent}
                className="absolute! right-[-2%] bottom-[2%] size-[30%] rounded-full bg-green ring-1 ring-brass/60"
                imgClassName="scale-[1.45]"
                sizes="(min-width: 64rem) min(16rem, 19vw), 8rem"
              />
            )}
          </div>
        )}

        <ul className="min-w-0 border-b border-line lg:col-start-2 lg:row-start-2">
          {section.items.map((item) => (
            <li
              data-reveal="row"
              key={item.name}
              className="grid grid-cols-[3.75rem_minmax(0,1fr)_auto] items-center gap-x-4 border-t border-line py-4 lg:grid-cols-[5.25rem_minmax(0,1fr)_auto] lg:gap-x-6 lg:py-5"
            >
              {item.image ? (
                <MaskedCutout image={item.image} className="aspect-square rounded-full bg-paper/8" imgClassName="scale-[1.35]" sizes="(min-width: 64rem) 7rem, 5rem" />
              ) : (
                <span />
              )}
              <div className="min-w-0">
                <h3 className="type-item">{item.name}</h3>
                <p className="type-small mt-1.5 text-muted">{item.description}</p>
              </div>
              <Price value={item.price} />
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  )
}
