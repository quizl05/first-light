/**
 * A small line splitter for display headlines (no SplitText).
 *
 * Every word is wrapped in a mask (inline-block, clip-path) holding an inner span that can slide
 * up from under it. Words keep their own parents (italic spans, nowrap groups, block lines), so
 * nested markup survives; spaces stay plain text, so lines wrap exactly as before. Words are then
 * grouped into lines by where they sit, so each line moves as one.
 *
 * Elements inside the headline with no text of their own (the cup pills) are "atoms": left in
 * place, animated as a whole with their line. `revert()` puts the original text nodes back, so
 * the DOM React rendered is the DOM that stays.
 */

/**
 * The display faces run with leading under 1 (0.88–0.92), so glyphs overhang their box. The
 * inner span is padded past them and the mask's clip reaches as far, so nothing is cut at rest,
 * and yPercent 100 (a full padded height) still hides the word completely below the clip.
 */
const PAD_TOP = 0.32
const PAD_BOTTOM = 0.26
const PAD_SIDE = 0.18

export type SplitWord = { inner: HTMLElement; mask: HTMLElement }
export type SplitLine = { words: HTMLElement[]; atoms: HTMLElement[]; italic: boolean }

export type Split = {
  /** Inner spans of every word, in document order: the elements to move. */
  inners: HTMLElement[]
  atoms: HTMLElement[]
  /** Groups words and atoms into visual lines. Measure after fonts load. */
  lines: () => SplitLine[]
  revert: () => void
}

const isAtom = (el: Element) => !el.textContent?.trim() || el.matches('img, svg, picture, video')

export function splitLines(root: HTMLElement): Split {
  const words: SplitWord[] = []
  const atoms: HTMLElement[] = []
  const restores: (() => void)[] = []

  const splitText = (text: Text) => {
    const parts = text.data.split(/(\s+)/).filter(Boolean)
    const created: Node[] = []
    for (const part of parts) {
      if (/^\s+$/.test(part)) {
        created.push(document.createTextNode(part))
        continue
      }
      const mask = document.createElement('span')
      mask.style.cssText = `display:inline-block;clip-path:inset(-${PAD_TOP}em -${PAD_SIDE}em -${PAD_BOTTOM}em -${PAD_SIDE}em)`
      const inner = document.createElement('span')
      inner.style.cssText = `display:inline-block;padding:${PAD_TOP}em 0 ${PAD_BOTTOM}em;margin:-${PAD_TOP}em 0 -${PAD_BOTTOM}em`
      inner.textContent = part
      mask.append(inner)
      created.push(mask)
      words.push({ inner, mask })
    }
    const parent = text.parentNode!
    for (const node of created) parent.insertBefore(node, text)
    text.remove()
    restores.push(() => {
      const first = created[0]
      if (first?.parentNode) first.parentNode.insertBefore(text, first)
      for (const node of created) (node as ChildNode).remove()
    })
  }

  const walk = (node: Node) => {
    for (const child of Array.from(node.childNodes)) {
      if (child.nodeType === Node.TEXT_NODE) {
        if ((child as Text).data.trim()) splitText(child as Text)
      } else if (child instanceof HTMLElement) {
        if (child.classList.contains('sr-only')) continue
        if (isAtom(child)) atoms.push(child)
        else walk(child)
      }
    }
  }
  walk(root)

  const lines = () => {
    const items = [
      ...words.map((w) => ({ el: w.inner, box: w.mask, atom: false })),
      ...atoms.map((a) => ({ el: a, box: a, atom: true })),
    ].map((it) => {
      const r = it.box.getBoundingClientRect()
      return { ...it, mid: r.top + r.height / 2, height: r.height }
    })
    items.sort((a, b) => a.mid - b.mid)

    const out: (SplitLine & { mid: number; height: number })[] = []
    for (const it of items) {
      const line = out.at(-1)
      // Same line while the centres sit within half a line of each other.
      if (line && Math.abs(it.mid - line.mid) < Math.max(line.height, it.height) * 0.5) {
        if (it.atom) line.atoms.push(it.el)
        else line.words.push(it.el)
      } else {
        out.push({ words: it.atom ? [] : [it.el], atoms: it.atom ? [it.el] : [], italic: false, mid: it.mid, height: it.height })
      }
    }
    for (const line of out) {
      line.italic = line.words.length > 0 && line.words.every((w) => getComputedStyle(w).fontStyle === 'italic')
    }
    return out
  }

  return {
    inners: words.map((w) => w.inner),
    atoms,
    lines,
    revert: () => {
      while (restores.length) restores.pop()!()
    },
  }
}
