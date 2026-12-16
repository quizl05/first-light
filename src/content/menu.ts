import { picture, type Picture } from '../lib/picture.ts'
import type { SectionTone } from '../components/Section.tsx'

export type MenuImage = Picture & { alt: string }

export type MenuItem = {
  name: string
  description: string
  /** Price in złoty. */
  price: number
  /** Transparent cut-out, shown in the section's mask (circle or arch). */
  image?: MenuImage
}

export type MenuSection = {
  /** Anchor id, used by the intro's category pills. */
  id: 'coffee' | 'breakfast' | 'bakes' | 'tea'
  /** Short name for the category pill. */
  label: string
  /** Serving time, shown in the section label. */
  meta: string
  tone: SectionTone
  title: string
  /** Italic line of the heading. */
  titleItalic: string
  intro?: string
  /** Photo in the stadium beside the heading (Tea & other). */
  aside?: MenuImage
  /** Large photo beside the list (Coffee, Bakes), with an optional small one overlapping it. */
  feature?: MenuImage & { cutout?: boolean; accent?: MenuImage }
  /** Layered tilt card in place of the feature photo (Coffee; design/Menu card — tilt state + layers). */
  showcase?: Showcase
  items: MenuItem[]
}

export type Showcase = {
  /** The featured item. It is not repeated in the section's list. */
  name: string
  price: number
  /** "No. 02" on the card (design/Menu card — tilt state + layers). */
  number: number
  volume: string
  note: string
  /** Back to front: blurred backdrop in the circle, the cut-out, falling grounds (screen-blended). */
  backdrop: Picture
  subject: MenuImage
  particles: Picture
}

/** Menu intro copy (design/Desktop 1440 — Menu). */
export const menuIntro = {
  title: 'Coffee',
  titleEnd: 'at',
  titleItalic: 'first light',
  note: 'The menu, repainted every morning',
  text: 'Made here between seven and four. Order at the counter and we bring it to your table. Prices in złoty.',
  cup: picture('cutouts/cappuccino'),
}

/**
 * The four menu blocks. Layout per block is in src/sections/menu. Copy and prices follow the
 * Menu frame; items the frame drew without a matching cut-out were swapped for ones we have
 * a photo of, so every photo shows the dish it is named for.
 */
export const menu: MenuSection[] = [
  {
    id: 'coffee',
    label: 'Coffee',
    meta: 'All day',
    tone: 'ink',
    title: 'Coffee',
    titleItalic: 'poured slowly',
    intro: 'Beans roasted twice a week in Nowa Huta. One single origin on filter, one house blend for milk.',
    showcase: {
      name: 'Flat white',
      price: 15,
      number: 2,
      volume: '180 ml',
      note: 'Double shot, whole milk from a farm near Myślenice.',
      backdrop: picture('photos/tilt-bg'),
      subject: { ...picture('cutouts/tilt-subject'), alt: 'Flat white with a latte-art leaf in a cream cup on a saucer' },
      particles: picture('photos/tilt-particles'),
    },
    items: [
      {
        name: 'Coffee of the day',
        description: 'One single origin, poured over by hand. Ask what is on this morning. 250 ml.',
        price: 14,
        image: { ...picture('cutouts/coffee-of-day-pourover'), alt: 'Filter coffee in a glass server' },
      },
      {
        name: 'Espresso',
        description: 'A double shot, short and thick, with a glass of water. 40 ml.',
        price: 9,
        image: { ...picture('cutouts/double-espresso'), alt: 'Espresso in a cream cup with a thick crema' },
      },
      {
        name: 'Cappuccino',
        description: 'A single shot under steamed whole milk and a deep cap of foam. 180 ml.',
        price: 14,
        image: { ...picture('cutouts/cappuccino'), alt: 'Cappuccino with a leaf of latte art in a cream cup' },
      },
      {
        name: 'Iced filter',
        description: 'This morning’s filter, brewed strong and poured over ice. 300 ml.',
        price: 16,
        image: { ...picture('cutouts/iced-filter'), alt: 'Iced filter coffee in a tall glass full of ice' },
      },
    ],
  },
  {
    id: 'breakfast',
    label: 'Breakfast',
    meta: '07:00–11:30',
    tone: 'paper',
    title: 'Breakfast',
    titleItalic: 'before the tram',
    intro: 'Cooked to order. Bread from the bakery across the courtyard. The kitchen closes at half past eleven.',
    items: [
      {
        name: 'Croissant',
        description: 'Laminated by hand the night before, baked at six. Butter and jam on the side.',
        price: 11,
        image: { ...picture('cutouts/croissant'), alt: 'A golden croissant' },
      },
      {
        name: 'Soft eggs',
        description: 'Two six-minute eggs, sourdough soldiers, salted butter.',
        price: 19,
        image: { ...picture('cutouts/eggs-soldiers'), alt: 'Two soft-boiled eggs in cups, one opened, with toast soldiers' },
      },
      {
        name: 'Avocado on rye',
        description: 'Sliced avocado, lemon and chilli flakes on dark sourdough rye.',
        price: 24,
        image: { ...picture('cutouts/avocado-toast'), alt: 'Sliced avocado on a thick slice of toasted rye bread' },
      },
      {
        name: 'Granola',
        description: 'Oats baked with honey, thick yoghurt, berries and last autumn’s plum jam.',
        price: 17,
        image: { ...picture('cutouts/granola'), alt: 'A bowl of yoghurt topped with granola, raspberries and blueberries' },
      },
    ],
  },
  {
    id: 'bakes',
    label: 'Bakes',
    meta: 'From 10:00',
    tone: 'green',
    title: 'Bakes',
    titleItalic: 'until the tray is empty',
    feature: {
      ...picture('cutouts/cheesecake'),
      alt: 'A slice of baked cheesecake on a cream plate',
      cutout: true,
      accent: { ...picture('cutouts/poppy-seed-roll'), alt: 'A cut slice of makowiec showing its poppy-seed spiral' },
    },
    items: [
      {
        name: 'Sernik',
        description: 'Baked cheesecake, Kraków style, on a thin shortbread base.',
        price: 15,
        image: { ...picture('cutouts/cheesecake'), alt: 'A slice of baked cheesecake' },
      },
      {
        name: 'Makowiec',
        description: 'Poppy seed roll, lemon zest, thin icing.',
        price: 14,
        image: { ...picture('cutouts/poppy-seed-roll'), alt: 'A slice of poppy seed roll' },
      },
      {
        name: 'Cinnamon roll',
        description: 'Cardamom dough, cinnamon butter, a thin glaze while still warm.',
        price: 12,
        image: { ...picture('cutouts/cinnamon-roll'), alt: 'A glazed cinnamon roll' },
      },
      {
        name: 'Brownie',
        description: 'Dark chocolate and sea salt, still soft in the middle.',
        price: 13,
        image: { ...picture('cutouts/brownie'), alt: 'A square of brownie with a crackled top' },
      },
    ],
  },
  {
    id: 'tea',
    label: 'Tea & other',
    meta: 'All day',
    tone: 'red',
    title: 'Tea &',
    titleItalic: 'other',
    aside: { ...picture('cutouts/tea-glass'), alt: 'Black tea with a slice of lemon, in a glass set in an engraved metal holder' },
    items: [
      { name: 'Black tea, lemon, in a glass', description: 'Loose leaf, in a metal holder.', price: 8 },
      { name: 'Fresh mint', description: 'A handful of leaves and hot water.', price: 10 },
      { name: 'Kompot of the day', description: 'Stewed fruit, served cold.', price: 9 },
      { name: 'Dark hot chocolate', description: '70% chocolate melted into whole milk.', price: 16 },
      { name: 'Cold kefir', description: 'From the same farm as our milk.', price: 7 },
    ],
  },
]

/**
 * One item from the menu by section and name, so other pages (the home slider) show the same
 * names and prices. Throws at load if the item is renamed or removed, rather than drifting.
 */
export function menuItem(section: MenuSection['id'], name: string): MenuItem {
  const item = menu.find((s) => s.id === section)?.items.find((i) => i.name === name)
  if (!item) throw new Error(`menuItem: no "${name}" in "${section}"`)
  return item
}
