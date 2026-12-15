/**
 * Shared site copy and links. #about, #hours and #contact live in the footer, which is on every
 * page, so the hash links stay on the current page instead of reloading home.
 */
export const navLinks = [
  { label: 'Menu', to: '/menu' },
  { label: 'About', to: '#about' },
  { label: 'Hours', to: '#hours' },
  { label: 'Contact', to: '#contact' },
] as const

/** Placeholder: First Light is fictional, so this points at Instagram's home page. */
export const instagramUrl = 'https://www.instagram.com/'

/** Where the location button goes: the address and hours in the footer. */
export const locationHref = '#hours'

/** The footer location button opens a map. The shop is fictional, so it shows Kazimierz. */
export const mapsUrl = 'https://www.google.com/maps/search/?api=1&query=Kazimierz%2C%20Krak%C3%B3w'

/**
 * The emblem's radial menu, clockwise from the top (design/Emblem — idle hover radial open dock,
 * Mobile 390 — Radial menu on tap). Angles in degrees, 0 = 3 o'clock, -90 = 12 o'clock.
 */
export const radialItems = [
  { id: 'menu', label: 'Menu', to: '/menu', icon: 'menu', angle: -90 },
  { id: 'about', label: 'About', href: '#about', icon: 'info', angle: -18 },
  { id: 'hours', label: 'Hours', href: '#hours', icon: 'clock', angle: 54 },
  { id: 'contact', label: 'Contact', href: '#contact', icon: 'location', angle: 126 },
  { id: 'instagram', label: 'Instagram', href: instagramUrl, external: true, icon: 'instagram', angle: 198 },
] as const

export type RadialItem = (typeof radialItems)[number]

/** Hero copy, from design/Desktop 1440 — Home. */
export const tagline = 'A coffee bar in Kazimierz that unlocks its door at seven, usually before the sun does.'
export const address = 'ul. Kafelkowa 7, Kraków'
export const hours = [
  { days: 'Mon–Fri', time: '07–16' },
  { days: 'Sat–Sun', time: '08–15' },
] as const

/** Footer copy, from design/Desktop 1440 — Menu and Mobile 390 — Menu. */
export const footer = {
  title: 'See you at seven.',
  titleItalic: 'the kettle is already on',
  story:
    'We roast in Nowa Huta, bake with the bakery across the courtyard and open the door at seven, so the first cup of the day can be a good one.',
  author: { name: 'Nikita Demianets', href: 'https://github.com/quizl05' },
}
