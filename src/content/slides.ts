import cappuccino from '../assets/images/cutouts/cappuccino.webp'
import espressoDark from '../assets/images/photos/hero-espresso-dark.webp'
import croissantDark from '../assets/images/photos/slide-croissant-dark.webp'
import icedDark from '../assets/images/photos/slide-iced-dark.webp'
import type { SectionTone } from '../components/Section.tsx'
import { menuIntro, menuItem, type MenuItem } from './menu.ts'

export type Slide = {
  id: string
  /** Category name, used for the slide label and its tab. */
  label: string
  /** Extra label text, e.g. serving hours. */
  meta?: string
  tone: SectionTone
  title: string
  /** Italic second line of the title. */
  titleItalic: string
  text: string
  /** Read from src/content/menu.ts with menuItem(), never typed in here. */
  items: MenuItem[]
  image: { src: string; alt: string; fit: 'cover' | 'contain' }
  /** Turns the slide's action into a link (the Full menu slide). */
  link?: { to: string; label: string }
}

/** Home slider. Copy from design/Desktop 1440 — Home; items and prices come from the menu data. */
export const slides: Slide[] = [
  {
    id: 'coffee-of-the-day',
    label: 'Coffee of the day',
    tone: 'red',
    title: 'Huila,',
    titleItalic: 'Colombia',
    text: 'Washed caturra, roasted light. Red apple, panela and a dry cocoa finish.',
    items: [menuItem('coffee', 'Coffee of the day'), menuItem('coffee', 'Espresso'), menuItem('coffee', 'Cappuccino')],
    // Dark photo on purpose: the pour-over cut-out is the menu's Coffee of the day.
    image: {
      src: espressoDark,
      alt: 'Espresso in a dark cup seen from above, ringed by ground coffee and beans',
      fit: 'cover',
    },
  },
  {
    id: 'breakfast',
    label: 'Breakfast',
    meta: '07:00–11:30',
    tone: 'green',
    title: 'Before',
    titleItalic: 'the tram',
    text: 'Cooked to order, with bread from the bakery across the courtyard.',
    items: [menuItem('breakfast', 'Croissant'), menuItem('breakfast', 'Soft eggs'), menuItem('breakfast', 'Avocado on rye')],
    image: {
      src: croissantDark,
      alt: 'A croissant torn in half, flakes of pastry falling around it',
      fit: 'cover',
    },
  },
  {
    id: 'cold-and-sweet',
    label: 'Cold & sweet',
    meta: 'From 10:00',
    tone: 'ink',
    title: 'Iced filter,',
    titleItalic: 'then cake',
    text: 'Filter poured over ice, and the bakes from ten until the tray is empty.',
    items: [menuItem('coffee', 'Iced filter'), menuItem('bakes', 'Sernik'), menuItem('bakes', 'Makowiec')],
    image: {
      src: icedDark,
      alt: 'Iced coffee in a tall glass, milk swirling through it, ice cubes splashing out',
      fit: 'cover',
    },
  },
  {
    id: 'full-menu',
    label: 'Full menu',
    tone: 'red',
    title: 'Coffee',
    titleItalic: 'at first light',
    text: menuIntro.text,
    items: [],
    image: { src: cappuccino, alt: 'A cappuccino in a cream cup with a leaf of latte art', fit: 'contain' },
    link: { to: '/menu', label: 'See the full menu' },
  },
]
