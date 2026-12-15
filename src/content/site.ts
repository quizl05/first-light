/** Shared site copy and links. Hash targets (#about, #hours, #contact) are filled in by later stages. */
export const navLinks = [
  { label: 'Menu', to: '/menu' },
  { label: 'About', to: '/#about' },
  { label: 'Hours', to: '/#hours' },
  { label: 'Contact', to: '/#contact' },
] as const

/** Placeholder: First Light is fictional, so this points at Instagram's home page. */
export const instagramUrl = 'https://www.instagram.com/'

/** Where the location button goes: the address and hours block on the home page (stage 4). */
export const locationHref = '/#hours'

/** Hero copy, from design/Desktop 1440 — Home. */
export const tagline = 'A coffee bar in Kazimierz that unlocks its door at seven, usually before the sun does.'
export const address = 'ul. Kafelkowa 7, Kraków'
export const hours = [
  { days: 'Mon–Fri', time: '07–16' },
  { days: 'Sat–Sun', time: '08–15' },
] as const
