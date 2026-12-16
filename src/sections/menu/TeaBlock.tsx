import { Container } from '../../components/Container.tsx'
import { Section } from '../../components/Section.tsx'
import { anchorProps, type BlockProps } from './helpers.ts'
import { MaskedCutout, Price, SectionLabel } from './parts.tsx'

/**
 * Tea & other: red rounded block. Desktop: a stadium-shaped photo, the heading beside it,
 * a hairline list of drinks on the right. Mobile: heading with the slot beside it, list below.
 * The photo is the tea-glass cut-out on a lighter tint of the red.
 */
export function TeaBlock({ section, number }: BlockProps) {
  return (
    <Section tone={section.tone} rounded {...anchorProps(section)}>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[6rem] -left-[4rem] -z-10 size-[14rem] rounded-full border border-paper-light/35 lg:-top-[11rem] lg:bottom-auto lg:-left-[1.5rem] lg:size-[27rem]"
      />

      <Container className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-8 lg:grid-cols-[16rem_minmax(0,1fr)_minmax(0,36rem)] lg:gap-x-10">
        {section.aside ? (
          <MaskedCutout
            image={section.aside}
            className="col-start-2 row-start-1 h-[8.75rem] w-[6.5rem] rounded-pill bg-paper-light/15 lg:col-start-1 lg:h-[21.25rem] lg:w-[16rem]"
            imgClassName="scale-[1.55]"
            sizes="(min-width: 64rem) 25rem, 10rem"
          />
        ) : (
          <span />
        )}

        <div className="col-start-1 row-start-1 min-w-0 lg:col-start-2">
          <SectionLabel number={number} meta={section.meta} />
          <h2 data-reveal="lines" id={`${section.id}-title`} className="type-display-l mt-5 min-w-0">
            <span className="block">{section.title}</span>
            <span className="block italic">{section.titleItalic}</span>
          </h2>
        </div>

        <ul className="col-span-2 min-w-0 lg:col-span-1 lg:col-start-3 lg:row-start-1">
          {section.items.map((item) => (
            <li
              data-reveal="row"
              key={item.name}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 border-t border-line py-3.5 lg:py-4"
            >
              <h3 className="type-item">{item.name}</h3>
              <Price value={item.price} />
              <p className="type-small col-span-2 mt-1 text-muted">{item.description}</p>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  )
}
