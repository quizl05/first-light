# First Light — coffee shop concept site

Portfolio concept project: a landing page + menu page for a fictional coffee shop "First Light" (opens at 7:00, "coffee at first light").
Goal: show modern frontend craft — smooth motion, a GSAP radial menu with a macOS-dock effect, swipe slider, SVG curve page transition, cursor-driven tilt.

## Working rules
- Work strictly step by step. Each prompt names ONE step — do that step and nothing else. Do not start the next step.
- After each step, report: what changed (files), anything not done or uncertain, how to check it in the browser.
- Use the `hallmark` skill for all design decisions.
- Design source of truth: exported frames in `/design`. Match them; don't invent new visual styles.
- All UI copy, alt texts, aria labels and meta tags in English.
- Respect `prefers-reduced-motion` in every animation (reduced = no movement, simple fades).
- Mobile matters: hover effects get tap equivalents; no dock effect on touch.
- Keep dependencies minimal. Ask before adding a library not listed below.
- Tracked uppercase nav labels are an approved exception to hallmark — the owner waives that rule.
- After finishing a stage: git add, commit with message 'Stage N: <name>', then report.

## Stack
Vite + React + TypeScript + Tailwind CSS, gsap + @gsap/react (useGSAP), lenis, react-router-dom.
Optional later: @react-three/fiber (only if a 3D model is added).

## Design tokens
Colors:
- ink `#121110` — dark sections
- paper `#F2EADB` — light sections
- paper-light `#FBF6EE` — small text on red
- red `#C23B22` — primary brand sections
- green `#1F4A3A` — secondary brand sections
- brass `#B8893A` — accents only (thin lines, round "Our story" button). Brass text only on ink/green, never on paper/red.

Type:
- Display: Instrument Serif (light, large 80–140px desktop, tight leading, italic second lines)
- UI/body: Geist (small, nav in tiny uppercase with wide tracking)

Shapes: circle and arch photo masks, thin hairline circles/arcs, large rounded section blocks, pill buttons with a small circle/arrow inside.

## Assets — `src/assets/images/`
- `cutouts/` — transparent PNG/WebP menu items: double-espresso, cappuccino, flat-white, iced-filter, croissant, eggs-soldiers, avocado-toast, granola, cheesecake, cinnamon-roll, poppy-seed-roll, brownie, emblem-espresso-top, tilt-subject
- `photos/` — dark shots: hero-espresso-dark, slide-croissant-dark, slide-iced-dark, tilt-bg, tilt-particles
- Use `.webp` in code. `tilt-particles` uses `mix-blend-mode: screen` (black background disappears).

## Page structure
1. Navbar — tiny uppercase links left, small emblem centered, "Menu" pill + icons right. Sticky.
2. Hero header (~33vh) — large serif "First Light", one-line description, address + hours, emblem logo.
3. Emblem — cup from above with rising sun arc, "EST. 07:00". Hover/click opens a GSAP radial menu (Menu, About, Hours, Contact, Instagram) on a thin circular guide. Hovered item gets macOS-dock magnification; neighbors grow slightly and items push outward along the radius.
4. Swipe slider (rest of viewport) — Coffee of the Day / Breakfast / Desserts / "Full menu →". Large center slide with circle-masked photo, smaller faded side slides, round arrow button, section colors per slide.
5. Menu page (`/menu`) — editorial layout, alternating ink / paper / green / red blocks, items with circle/arch photos, tilt on cards.
6. Home ↔ Menu transition — curved red SVG shape sweeping across along a soft arc.
7. Footer — ink, curved top, "See you at seven."

## Stages (update the checkbox when a step is done)
- [x] 1. Project setup (Vite, deps, fonts, Tailwind tokens, two empty routes, folders)
- [x] 2. Base layout: typography scale, global styles, section/container primitives
- [x] 3. Navbar (static)
- [x] 4. Hero header (static) + emblem SVG (static)
- [x] 5. Slider markup (static, no swipe)
- [x] 6. Menu page markup (static)
- [x] 7. Footer
- [x] 8. Lenis smooth scroll + GSAP ScrollTrigger sync
- [x] 9. Emblem radial menu open/close (GSAP)
- [x] 10. Dock magnification in the radial menu
- [x] 11. Slider swipe/drag + arrows + keyboard
- [x] 12. SVG curve page transition Home ↔ Menu
- [x] 13. Cursor-driven tilt + layered parallax cards
- [x] 14. Scroll reveal animations (headlines, photos)
- [x] 15. Mobile pass (tap radial menu, layouts at 390px)
- [ ] 16. Reduced motion + accessibility pass
- [ ] 17. Performance (image sizes, lazy loading, Lighthouse) + deploy
