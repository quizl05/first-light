import cappuccino from '../assets/images/cutouts/cappuccino.webp'
import espressoDark from '../assets/images/photos/hero-espresso-dark.webp'
import croissantDark from '../assets/images/photos/slide-croissant-dark.webp'
import icedDark from '../assets/images/photos/slide-iced-dark.webp'
import type { SectionTone } from '../components/Section.tsx'

export type SlideItem = {
  name: string
  /** Shown after the name on desktop ("Filter, 250 ml"); dropped in the compact mobile list. */
  detail?: string
  /** Price in złoty. */
  price: number
}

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
  items: SlideItem[]
  image: { src: string; alt: string; fit: 'cover' | 'contain' }
  /** Turns the slide's action into a link (the Full menu slide). */
  link?: { to: string; label: string }
}

/** Home slider. Copy and prices from design/Desktop 1440 — Home and Desktop 1440 — Menu. */
export const slides: Slide[] = [
  {
    id: 'coffee-of-the-day',
    label: 'Coffee of the day',
    tone: 'red',
    title: 'Huila,',
    titleItalic: 'Colombia',
    text: 'Washed caturra, roasted light. Red apple, panela and a dry cocoa finish.',
    items: [
      { name: 'Filter', detail: '250 ml', price: 14 },
      { name: 'Espresso', price: 9 },
      { name: 'Flat white', price: 15 },
    ],
    // Placeholder until a coffee-of-the-day cut-out exists.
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
    tone: 'ink',
    title: 'Before',
    titleItalic: 'the tram',
    text: 'Three plates, cooked to order, with bread from the bakery across the courtyard.',
    items: [
      { name: 'Twaróg on rye', detail: 'radish', price: 22 },
      { name: 'Soft eggs', detail: 'soldiers', price: 19 },
      { name: 'Buckwheat', detail: 'plum jam', price: 17 },
    ],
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
    tone: 'green',
    title: 'Iced filter,',
    titleItalic: 'then cake',
    text: 'Filter poured over ice, and the bakes from ten until the tray is empty.',
    items: [
      { name: 'Szarlotka', detail: 'served warm', price: 16 },
      { name: 'Sernik', detail: 'Kraków style', price: 15 },
      { name: 'Makowiec', price: 14 },
    ],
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
    text: 'Twenty-one things, made between seven and four. Order at the counter and we bring it to your table.',
    items: [],
    image: { src: cappuccino, alt: 'A cappuccino in a cream cup with a leaf of latte art', fit: 'contain' },
    link: { to: '/menu', label: 'See the full menu' },
  },
]
