import { Container } from '../../components/Container.tsx'
import { Section } from '../../components/Section.tsx'
import { anchorProps, type BlockProps } from './helpers.ts'
import { ItemText, MaskedCutout, SectionLabel } from './parts.tsx'

/**
 * Breakfast: a plain paper band (no rounded block). Heading with its italic line inline,
 * the note on the right; four arch photos below, every second one dropped to stagger the row.
 * Mobile: italic line on its own row, arches two by two, still staggered.
 */
export function BreakfastBlock({ section, number }: BlockProps) {
  return (
    <Section tone={section.tone} {...anchorProps(section)}>
      <Container>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <div className="min-w-0">
            <SectionLabel number={number} meta={section.meta} />
            <h2 data-reveal="lines" id={`${section.id}-title`} className="mt-4 min-w-0 lg:mt-5">
              <span className="type-display-l">{section.title}</span>{' '}
              <span className="type-display-italic mt-3 block lg:ms-3 lg:mt-0 lg:inline">{section.titleItalic}</span>
            </h2>
          </div>
          {section.intro && <p className="type-small max-w-[19rem] text-muted lg:mb-3">{section.intro}</p>}
        </div>

        <ul className="mt-10 grid grid-cols-2 gap-x-3 gap-y-10 lg:mt-16 lg:grid-cols-4 lg:gap-x-8">
          {section.items.map((item, i) => (
            <li data-reveal="row" key={item.name} className={i % 2 === 1 ? 'pt-12 lg:pt-16' : undefined}>
              {item.image && (
                <MaskedCutout
                  image={item.image}
                  className="aspect-[302/380] rounded-t-full rounded-b-[0.375rem] bg-paper-deep"
                  imgClassName="scale-[1.25]"
                  // Two columns, then four (capped with the container at 1440), zoomed 1.25×.
                  sizes="(min-width: 90rem) 24.5rem, (min-width: 64rem) 28vw, 56vw"
                />
              )}
              <ItemText name={item.name} description={item.description} price={item.price} className="mt-4" />
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  )
}
