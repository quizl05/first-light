/**
 * Responsive images. Every photo and cut-out is 1024 × 1024, with 256, 512 and 768px WebP
 * variants beside it (name-256.webp …). `picture('cutouts/croissant')` returns the original as
 * `src` and all four widths as `srcSet`; each <img> adds its own `sizes`.
 *
 * The variants were resized from the originals in headless Chrome (canvas, high-quality
 * smoothing, WebP q 0.86 cut-outs / 0.82 photos). A new image needs the same three files.
 */
const files = import.meta.glob<string>(['../assets/images/**/*.webp', '!**/flat-white*'], {
  eager: true,
  import: 'default',
})

const VARIANTS = [256, 512, 768] as const
const FULL = 1024

export type Picture = { src: string; srcSet: string }

export function picture(name: string): Picture {
  const url = (suffix = '') => {
    const found = files[`../assets/images/${name}${suffix}.webp`]
    if (!found) throw new Error(`picture: no ${name}${suffix}.webp in src/assets/images`)
    return found
  }
  const src = url()
  return {
    src,
    srcSet: [...VARIANTS.map((w) => `${url(`-${w}`)} ${w}w`), `${src} ${FULL}w`].join(', '),
  }
}
