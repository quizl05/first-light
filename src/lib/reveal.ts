import { gsap } from 'gsap'
import { splitLines } from './splitLines.ts'

/**
 * Scroll reveals, by `data-reveal` kind. Each `prepare` hides its element at once (from JS, so
 * nothing is hidden without it) and returns `play`, which runs the reveal and hands the element
 * back clean, and `revert`, which shows it as it was. Transforms, opacity and clip-path only.
 *
 * - lines:   display headlines; each line slides up from a mask, italic lines a beat later.
 * - photo:   circle/arch masks; a clip-path opens from small to full while the image settles from 1.15.
 * - row:     menu item rows; their hairlines draw in from the left, the text fades up.
 * - section: rounded colour blocks; a slight rise while the corners ease to their resting radius.
 * - pop:     a single control (the footer's brass button) pops in.
 */
export type RevealKind = 'lines' | 'photo' | 'row' | 'section' | 'pop'

export type Reveal = {
  el: HTMLElement
  kind: RevealKind
  play: (delay?: number) => void
  revert: () => void
}

const LINE = { duration: 0.9, ease: 'power3.out', stagger: 0.08, italicLag: 0.12 }

function lines(el: HTMLElement) {
  const split = splitLines(el)
  gsap.set(split.inners, { yPercent: 100 })
  gsap.set(split.atoms, { opacity: 0, scale: 0.85 })

  let tl: gsap.core.Timeline | null = null
  const done = () => {
    split.revert()
    gsap.set(split.atoms, { clearProps: 'opacity,transform' })
  }
  return {
    play(delay = 0) {
      tl = gsap.timeline({ delay, onComplete: done })
      split.lines().forEach((line, i) => {
        const at = i * LINE.stagger + (line.italic ? LINE.italicLag : 0)
        if (line.words.length) tl!.to(line.words, { yPercent: 0, duration: LINE.duration, ease: LINE.ease }, at)
        if (line.atoms.length) tl!.to(line.atoms, { opacity: 1, scale: 1, duration: LINE.duration, ease: LINE.ease }, at)
      })
    },
    revert() {
      tl?.kill()
      done()
    },
  }
}

function photo(el: HTMLElement) {
  const imgs = el.querySelectorAll('img')
  // Square masks open as a circle, tall ones (arches, stadiums) as an inset rising from the bottom.
  const round = Math.abs(el.offsetWidth - el.offsetHeight) < 2
  const from = round ? 'circle(18% at 50% 50%)' : 'inset(30% 22% 0% 22%)'
  const to = round ? 'circle(75% at 50% 50%)' : 'inset(0% 0% 0% 0%)'
  gsap.set(el, { clipPath: from })
  gsap.set(imgs, { scale: 1.15 })

  let tl: gsap.core.Timeline | null = null
  // scale only (not clearProps), so a tilt's x/y on the same layer is left alone.
  const done = () => {
    gsap.set(el, { clearProps: 'clipPath' })
    gsap.set(imgs, { scale: 1 })
  }
  return {
    play(delay = 0) {
      tl = gsap
        .timeline({ delay, onComplete: done })
        .to(el, { clipPath: to, duration: 1.1, ease: 'power3.inOut' }, 0)
        .to(imgs, { scale: 1, duration: 1.4, ease: 'power2.out' }, 0)
    },
    revert() {
      tl?.kill()
      done()
    },
  }
}

/** Elements in a row drawn with a top border: their hairline is redrawn as a scalable span while the reveal runs. */
function row(el: HTMLElement) {
  const bordered = [el, ...el.querySelectorAll<HTMLElement>('*')].filter((node) => {
    if (node.closest('[data-reveal="photo"]')) return false
    const s = getComputedStyle(node)
    return s.borderTopStyle !== 'none' && Number.parseFloat(s.borderTopWidth) > 0
  })
  const hairlines = bordered.map((node) => {
    const s = getComputedStyle(node)
    const line = document.createElement('span')
    line.setAttribute('aria-hidden', 'true')
    line.style.cssText = `position:absolute;left:0;right:0;top:-${s.borderTopWidth};height:${s.borderTopWidth};background:${s.borderTopColor};transform-origin:left center;pointer-events:none`
    const positioned = s.position !== 'static'
    if (!positioned) node.style.position = 'relative'
    node.style.borderTopColor = 'transparent'
    node.append(line)
    return { node, line, positioned }
  })
  const text = Array.from(el.children).filter((c): c is HTMLElement => c instanceof HTMLElement && !c.hasAttribute('data-reveal'))

  gsap.set(hairlines.map((h) => h.line), { scaleX: 0 })
  gsap.set(text, { opacity: 0, y: 16 })

  let tl: gsap.core.Timeline | null = null
  const done = () => {
    for (const h of hairlines) {
      h.line.remove()
      h.node.style.borderTopColor = ''
      if (!h.positioned) h.node.style.position = ''
    }
    gsap.set(text, { clearProps: 'opacity,transform' })
  }
  return {
    play(delay = 0) {
      tl = gsap
        .timeline({ delay, onComplete: done })
        .to(hairlines.map((h) => h.line), { scaleX: 1, duration: 0.9, ease: 'power3.inOut' }, 0)
        .to(text, { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out', stagger: 0.05 }, 0.15)
    },
    revert() {
      tl?.kill()
      done()
    },
  }
}

function section(el: HTMLElement) {
  const radius = Number.parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0
  gsap.set(el, { y: 56, borderRadius: radius * 2.2 })

  let tl: gsap.core.Tween | null = null
  const done = () => gsap.set(el, { clearProps: 'transform,borderRadius' })
  return {
    play(delay = 0) {
      tl = gsap.to(el, { y: 0, borderRadius: radius, duration: 1.1, ease: 'power3.out', delay, onComplete: done })
    },
    revert() {
      tl?.kill()
      done()
    },
  }
}

function pop(el: HTMLElement) {
  gsap.set(el, { opacity: 0, scale: 0.6 })
  let tl: gsap.core.Tween | null = null
  const done = () => gsap.set(el, { clearProps: 'opacity,transform' })
  return {
    play(delay = 0) {
      tl = gsap.to(el, { opacity: 1, scale: 1, duration: 0.8, ease: 'back.out(1.8)', delay, onComplete: done })
    },
    revert() {
      tl?.kill()
      done()
    },
  }
}

const kinds = { lines, photo, row, section, pop } satisfies Record<RevealKind, (el: HTMLElement) => unknown>

export function prepareReveal(el: HTMLElement): Reveal | null {
  const kind = el.dataset.reveal as RevealKind
  const make = kinds[kind]
  if (!make) return null
  return { el, kind, ...make(el) }
}
