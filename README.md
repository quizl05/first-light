# First Light

A concept site for a fictional coffee bar in Kraków that opens at seven: "coffee at first light".
Two pages, Home and Menu. It's a portfolio piece about motion and front-end craft:

- the emblem opens a GSAP radial menu with macOS-dock magnification;
- a pinned scroll slider on desktop, a swipe slider on touch;
- a curved SVG page transition between Home and Menu;
- cursor-driven tilt on layered cards, and scroll reveals.

Every animation respects `prefers-reduced-motion`. The site is keyboard and screen-reader
accessible (Lighthouse accessibility 100).

**Live:** https://first-light.vercel.app _(placeholder until the first deploy)_

## Stack

Vite, React 19, TypeScript, Tailwind CSS 4, GSAP (ScrollTrigger, Observer, `@gsap/react`),
Lenis, React Router. Fonts: Geist and Instrument Serif, self-hosted.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server on http://localhost:5173 |
| `npm run build` | Type-check and build to `dist/`. Also writes `menu.html` (Menu's own meta tags), `robots.txt` and `sitemap.xml` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | oxlint |
| `npm run images` | Make the 256/512/768 WebP variants for any image in `src/assets/images` that lacks them. `npm run images -- path/to/new.webp` for one file, `-- --force` to rebuild all |

## Notes

- **Site URL.** `VITE_SITE_URL` in `.env` sets the canonical, Open Graph, robots and sitemap
  URLs. Set it to the real domain, either there or as a Vercel environment variable.
- **Images.** Every photo and cut-out is a 1024px WebP plus three smaller variants, served with
  `srcset`/`sizes` through `src/lib/picture.ts`.
- **Page meta.** Titles and descriptions live in `src/content/meta.ts`.
- **Social image.** `public/og-image.jpg` (1200×630) is a render of the Home hero.
- **Deploy.** `vercel.json` sets clean URLs, the single-page-app fallback and long-lived
  caching for hashed assets.
