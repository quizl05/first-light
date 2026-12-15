import { Container } from '../../components/Container.tsx'
import { Section } from '../../components/Section.tsx'
import { anchorProps, type BlockProps } from './helpers.ts'
import { Price, SectionLabel } from './parts.tsx'

/**
 * Coffee: ink rounded block. Desktop: heading, intro and the large circle photo on the left,
 * a 2 × 2 grid of items in small circles on the right, a faint curved ground behind.
 * Mobile: heading, the large circle, then one row per item (thumb, name and note, price).
 */
export function CoffeeBlock({ section, number }: BlockProps) {
  const { feature } = section
  return (
    <Section tone={section.tone} rounded {...anchorProps(section)}>
      {/* Curved ground and a hairline arc, decoration only */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-[78%] left-1/2 -z-10 hidden aspect-[3/1] w-[140%] -translate-x-1/2 rounded-[50%] bg-paper/[0.035] lg:block"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-[2rem] -right-[6rem] -z-10 size-[15rem] rounded-full border border-brass/40 lg:hidden"
      />

      <Container className="grid gap-y-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-x-16">
        <div className="min-w-0">
          <SectionLabel number={number} meta={section.meta} />
          <h2 id={`${section.id}-title`} className="mt-5 min-w-0">
            <span className="type-display-l block">{section.title}</span>
            <span className="type-display-italic mt-4 block text-accent lg:mt-7">{section.titleItalic}</span>
          </h2>
          {section.intro && <p className="type-small mt-6 hidden max-w-[20rem] text-muted lg:block">{section.intro}</p>}

          {feature && (
            <div className="relative mx-auto mt-10 aspect-square w-[min(100%,17.5rem)] lg:mx-0 lg:-ms-[1.5rem] lg:w-[26.5rem]">
              <span aria-hidden="true" className="absolute inset-0 rounded-full border border-brass/60" />
              <span className="absolute inset-[5%] overflow-hidden rounded-full">
                <img
                  src={feature.src}
                  alt={feature.alt}
                  width={1024}
                  height={1024}
                  loading="lazy"
                  decoding="async"
                  className="size-full object-cover"
                />
              </span>
            </div>
          )}
        </div>

        <ul className="grid min-w-0 lg:grid-cols-2 lg:gap-x-12 lg:gap-y-14 lg:self-center">
          {section.items.map((item) => (
            <li
              key={item.name}
              className="grid grid-cols-[4.5rem_minmax(0,1fr)_auto] items-center gap-x-4 border-t border-line py-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-stretch lg:gap-x-0 lg:border-t-0 lg:py-0"
            >
              {item.image && (
                <span className="row-span-2 size-18 overflow-hidden rounded-full bg-paper/8 lg:col-span-2 lg:row-span-1 lg:mb-5 lg:size-[9.5rem]">
                  <img
                    src={item.image.src}
                    alt={item.image.alt}
                    width={1024}
                    height={1024}
                    loading="lazy"
                    decoding="async"
                    className="size-full scale-[1.3] object-contain"
                  />
                </span>
              )}
              <h3 className="type-item self-end lg:border-t lg:border-line lg:pt-3">{item.name}</h3>
              <Price
                value={item.price}
                className="row-span-2 self-center lg:row-span-1 lg:flex lg:items-end lg:self-stretch lg:border-t lg:border-line lg:ps-4 lg:pt-3 lg:pb-1"
              />
              <p className="type-small col-start-2 mt-1 self-start text-muted lg:col-span-2 lg:col-start-1 lg:mt-2 lg:max-w-[21rem]">
                {item.description}
              </p>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  )
}
