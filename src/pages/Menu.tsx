import type { ComponentType } from 'react'
import { menu, type MenuSection } from '../content/menu.ts'
import { BakesBlock } from '../sections/menu/BakesBlock.tsx'
import { BreakfastBlock } from '../sections/menu/BreakfastBlock.tsx'
import { CoffeeBlock } from '../sections/menu/CoffeeBlock.tsx'
import { MenuIntro } from '../sections/menu/MenuIntro.tsx'
import type { BlockProps } from '../sections/menu/helpers.ts'
import { TeaBlock } from '../sections/menu/TeaBlock.tsx'

const blocks: Record<MenuSection['id'], ComponentType<BlockProps>> = {
  coffee: CoffeeBlock,
  breakfast: BreakfastBlock,
  bakes: BakesBlock,
  tea: TeaBlock,
}

/** Menu page, static: intro, then one block per section of src/content/menu.ts. */
export default function Menu() {
  return (
    <main id="main" tabIndex={-1} className="surface-paper flex flex-col gap-3 pb-section">
      <MenuIntro />
      {menu.map((section, i) => {
        const Block = blocks[section.id]
        return <Block key={section.id} section={section} number={i + 1} />
      })}
    </main>
  )
}
