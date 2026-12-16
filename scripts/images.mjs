#!/usr/bin/env node
/**
 * Responsive WebP variants for src/lib/picture.ts: name.webp → name-256/-512/-768.webp, beside it.
 *
 *   npm run images                          every original under src/assets/images missing a variant
 *   npm run images -- path/to/new.webp      just these files (variants are rewritten)
 *   npm run images -- --force               every original, all variants rewritten
 *
 * An original is any .webp that is not itself a variant. Cut-outs (with alpha) are encoded at
 * q 86, photos at q 82, matching the variants already in the repo. Sources are expected at
 * 1024 × 1024 (picture() lists the original as 1024w); a variant is never made larger than its source.
 */
import { existsSync, readdirSync, statSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import sharp from 'sharp'

const ROOT = resolve(import.meta.dirname, '../src/assets/images')
const WIDTHS = [256, 512, 768]
const QUALITY = { cutout: 86, photo: 82 }
const VARIANT = /-(256|512|768)\.webp$/

const args = process.argv.slice(2)
const force = args.includes('--force')
const named = args.filter((a) => !a.startsWith('--')).map((a) => resolve(a))

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    return statSync(path).isDirectory() ? walk(path) : [path]
  })

const originals = named.length ? named : walk(ROOT).filter((f) => f.endsWith('.webp') && !VARIANT.test(f))
const variantPath = (file, w) => file.replace(/\.webp$/, `-${w}.webp`)

let made = 0
for (const file of originals) {
  if (!file.endsWith('.webp') || VARIANT.test(file)) {
    console.error(`skip ${file}: give an original .webp, not a variant`)
    process.exitCode = 1
    continue
  }
  const missing = WIDTHS.filter((w) => !existsSync(variantPath(file, w)))
  const todo = named.length || force ? WIDTHS : missing
  if (!todo.length) continue

  const meta = await sharp(file).metadata()
  const quality = meta.hasAlpha ? QUALITY.cutout : QUALITY.photo
  const sizes = []
  for (const w of todo) {
    const out = variantPath(file, w)
    await sharp(file)
      .resize({ width: w, withoutEnlargement: true, kernel: 'lanczos3' })
      .webp({ quality, alphaQuality: 100, effort: 6, smartSubsample: true })
      .toFile(out)
    sizes.push(`${w}: ${Math.round(statSync(out).size / 1024)} KB`)
    made++
  }
  console.log(`${relative(process.cwd(), file)} (${meta.width}×${meta.height}, q${quality})  ${sizes.join('  ')}`)
}
console.log(made ? `${made} variant(s) written.` : 'All variants present. Pass a file or --force to rebuild.')
