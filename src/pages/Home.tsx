import { Hero } from '../sections/Hero.tsx'
import { Slider } from '../sections/Slider.tsx'

export default function Home() {
  return (
    <main id="main" tabIndex={-1} className="pb-10 lg:pb-14">
      <Hero />
      <Slider />
    </main>
  )
}
