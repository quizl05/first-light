/**
 * TEMPORARY: style check for stage 2. Shows every type style and primitive on each section
 * colour, with contrast measured from the rendered colours. Registered only in dev builds.
 */
import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { Container } from '../components/Container.tsx'
import { Navbar } from '../components/Navbar.tsx'
import { PillButton } from '../components/PillButton.tsx'
import { RoundButton } from '../components/RoundButton.tsx'
import { Section, type SectionTone } from '../components/Section.tsx'

const surfaces: { tone: SectionTone; name: string; rounded: boolean }[] = [
  { tone: 'paper', name: 'Paper', rounded: false },
  { tone: 'ink', name: 'Ink', rounded: true },
  { tone: 'green', name: 'Green', rounded: true },
  { tone: 'red', name: 'Red', rounded: true },
]

const swatches = [
  { name: 'ink', className: 'bg-ink' },
  { name: 'ink-soft', className: 'bg-ink-soft' },
  { name: 'paper', className: 'bg-paper' },
  { name: 'paper-light', className: 'bg-paper-light' },
  { name: 'paper-deep', className: 'bg-paper-deep' },
  { name: 'red', className: 'bg-red' },
  { name: 'green', className: 'bg-green' },
  { name: 'brass', className: 'bg-brass' },
  { name: 'brass-text', className: 'bg-brass-text' },
]

export default function Dev() {
  return (
    <main id="main" tabIndex={-1} className="flex flex-col gap-inset pb-inset">
      <Section tone="paper" padded={false} className="pt-section pb-8">
        <Container className="flex flex-col gap-8">
          <div className="flex flex-col gap-3">
            <h1 className="type-display-m">Base layout check</h1>
            <p className="type-body max-w-[46ch] text-muted">
              Every type style and primitive on each section colour. Tab through to see the focus
              ring; contrast is measured from what the browser renders.
            </p>
          </div>
          <ul className="flex flex-wrap gap-x-6 gap-y-4" aria-label="Colour tokens">
            {swatches.map((s) => (
              <li key={s.name} className="flex items-center gap-2.5">
                <span className={`size-8 rounded-full border border-line ${s.className}`} aria-hidden="true" />
                <span className="type-small">{s.name}</span>
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      <Section tone="paper" padded={false} aria-label="Navbar, dark tone preview" className="flex flex-col gap-3">
        <Container>
          <p className="type-small text-muted">Navbar, dark tone (preview, not sticky)</p>
        </Container>
        <Navbar tone="dark" sticky={false} />
      </Section>

      {surfaces.map((s) => (
        <SurfaceSample key={s.tone} {...s} />
      ))}
    </main>
  )
}

function SurfaceSample({ tone, name, rounded }: { tone: SectionTone; name: string; rounded: boolean }) {
  const ref = useRef<HTMLElement>(null)

  return (
    <Section ref={ref} tone={tone} rounded={rounded} id={`dev-${tone}`} aria-labelledby={`dev-${tone}-title`}>
      <Container className="grid grid-cols-1 gap-x-12 gap-y-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
        <div className="flex min-w-0 flex-col gap-12">
          <h2 id={`dev-${tone}-title`} className="type-nav-caps text-label" data-contrast="Label (nav caps)">
            {name} section{rounded ? ', rounded' : ''}
          </h2>

          <Spec name="Display XL" size="140 → 78, line 0.92">
            <p className="type-display-xl" data-contrast="Display XL">
              First Light
            </p>
          </Spec>

          <Spec name="Display L with italic second line" size="128 → 68 over 72 → 38">
            <p className="type-display-l" data-contrast="Display L">
              Coffee
            </p>
            <p className="type-display-italic text-accent" data-contrast="Display italic (accent)">
              poured slowly
            </p>
          </Spec>

          <Spec name="Display M, roman then italic" size="62 → 40, line 0.92">
            <p className="type-display-m" data-contrast="Display M">
              Huila,
              <br />
              <span className="italic">Colombia</span>
            </p>
          </Spec>

          <Spec name="Item and price on a hairline" size="36 → 24 and 13">
            <div className="flex max-w-xl items-baseline justify-between gap-6 border-y border-line py-4">
              <p className="type-item" data-contrast="Item">
                Flat white
              </p>
              <p className="type-price" data-contrast="Price">
                15 zł
              </p>
            </div>
          </Spec>

          <Spec name="Body" size="17 → 16, weight 300">
            <p className="type-body max-w-[42ch]" data-contrast="Body">
              Washed caturra, roasted light. Red apple, panela and a dry cocoa finish.
            </p>
          </Spec>

          <Spec name="Small, muted" size="15 → 14, weight 300">
            <p className="type-small max-w-[42ch] text-muted" data-contrast="Small (muted)">
              Double shot, whole milk from a farm near Myślenice. 180 ml.
            </p>
          </Spec>

          <Spec name="Nav caps" size="11 → 9.5, tracking 0.22em">
            <nav aria-label={`Sample links on ${name.toLowerCase()}`}>
              <ul className="flex flex-wrap gap-x-8 gap-y-3">
                {['Menu', 'About', 'Hours', 'Contact'].map((label) => (
                  <li key={label}>
                    <a href={`#dev-${tone}`} className="type-nav-caps" data-contrast={label === 'Menu' ? 'Nav link' : undefined}>
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </Spec>

          <Spec name="Pill buttons" size="44 tall, 32 dot">
            <div className="flex flex-wrap items-center gap-4">
              <PillButton to="/menu">
                <span data-contrast="Pill label">Menu</span>
              </PillButton>
              <PillButton to="/" arrow="left">
                Home
              </PillButton>
              <PillButton disabled>Sold out</PillButton>
            </div>
          </Spec>

          <Spec name="Round brass buttons" size="88, and 88 → 128">
            <div className="flex flex-wrap items-center gap-6">
              <RoundButton href={`#dev-${tone}`}>
                <span data-contrast="Round button label">Our story</span>
              </RoundButton>
              <RoundButton href={`#dev-${tone}`} size="lg">
                Our story
              </RoundButton>
            </div>
          </Spec>
        </div>

        <ContrastReadout scope={ref} />
      </Container>
    </Section>
  )
}

function Spec({ name, size, children }: { name: string; size: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-4">
      <p className="type-small text-muted">
        {name}
        <span className="opacity-80"> ({size})</span>
      </p>
      <div>{children}</div>
    </div>
  )
}

type Row = { name: string; ratio: number; large: boolean }

function ContrastReadout({ scope }: { scope: RefObject<HTMLElement | null> }) {
  const [rows, setRows] = useState<Row[]>([])

  useEffect(() => {
    let cancelled = false
    // Measure once the web fonts are in, so computed sizes are final.
    document.fonts.ready.then(() => {
      const root = scope.current
      if (!cancelled && root) setRows(measure(root))
    })
    return () => {
      cancelled = true
    }
  }, [scope])

  return (
    <aside aria-label="Measured contrast" className="lg:sticky lg:top-8 lg:self-start">
      <table className="w-full border-collapse type-small">
        <caption className="pb-3 text-start type-small text-muted">
          Measured contrast against this section. Small text needs 4.5, 24px and up needs 3.
        </caption>
        <thead>
          <tr className="border-b border-line">
            <th scope="col" className="py-2 text-start font-medium">
              Style
            </th>
            <th scope="col" className="py-2 text-end font-medium">
              Ratio
            </th>
            <th scope="col" className="py-2 text-end font-medium">
              Result
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const verdict = r.ratio >= 4.5 ? 'AA' : r.large && r.ratio >= 3 ? 'AA large' : 'Fails'
            return (
              <tr key={r.name} className="border-b border-line">
                <th scope="row" className="py-2 pe-3 text-start font-normal">
                  {r.name}
                </th>
                <td className="py-2 text-end tabular-nums">{r.ratio.toFixed(2)} : 1</td>
                <td className={`py-2 ps-3 text-end ${verdict === 'Fails' ? 'font-medium underline' : ''}`}>{verdict}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </aside>
  )
}

/** Contrast of every [data-contrast] element against the first opaque background above it. */
function measure(root: HTMLElement): Row[] {
  const rows: Row[] = []
  root.querySelectorAll<HTMLElement>('[data-contrast]').forEach((el) => {
    const style = getComputedStyle(el)
    const fg = parseRgb(style.color)
    const bg = backgroundOf(el)
    if (!fg || !bg) return
    const size = parseFloat(style.fontSize)
    const weight = parseInt(style.fontWeight, 10)
    rows.push({
      name: el.dataset.contrast ?? '',
      ratio: contrast(fg, bg),
      large: size >= 24 || (size >= 18.66 && weight >= 700),
    })
  })
  return rows
}

type Rgb = [number, number, number, number]

function parseRgb(value: string): Rgb | null {
  const nums = value.match(/[\d.]+/g)?.map(Number)
  if (!nums || nums.length < 3) return null
  if (value.startsWith('color(srgb')) {
    return [nums[0] * 255, nums[1] * 255, nums[2] * 255, nums[3] ?? 1]
  }
  if (value.startsWith('rgb')) return [nums[0], nums[1], nums[2], nums[3] ?? 1]
  return null
}

/** The first non-transparent background up the tree. */
function backgroundOf(el: HTMLElement): Rgb | null {
  let node: HTMLElement | null = el
  while (node) {
    const bg = parseRgb(getComputedStyle(node).backgroundColor)
    if (bg && bg[3] > 0) return bg
    node = node.parentElement
  }
  return null
}

function luminance([r, g, b]: Rgb): number {
  const lin = (c: number) => {
    const s = c / 255
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
}

function contrast(a: Rgb, b: Rgb): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}
