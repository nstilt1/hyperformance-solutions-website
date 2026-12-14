import Catalog from "@/components/catalog/Catalog"
import { FLOWERS } from "@/lib/flowers"
import { getLessons, lessonCard } from "@/lib/lessons/store"

/* eslint-disable @next/next/no-img-element -- small local SVGs */

// One flower, twelve hue shifts: the effect the first lesson teaches.
const SHIFTS = Array.from({ length: 12 }, (_, i) => i * 30)

export default function Home() {
  return (
    <main>
      <div className="mx-auto max-w-[1240px] px-4 pb-8 pt-10 sm:px-6 sm:pt-14">
        <h1 className="text-4xl font-bold leading-[1.05] sm:text-5xl">Programming lessons</h1>
        <p className="mt-4 max-w-xl text-lg text-muted-foreground">
          Pick a project, write real code in your browser, and watch the page change as you go.
        </p>
      </div>
      <div aria-hidden="true" className="grid grid-cols-6 md:grid-cols-12">
        {SHIFTS.map((deg) => (
          <img key={deg} src={FLOWERS[0].src} alt="" className="aspect-square w-full" style={{ filter: `hue-rotate(${deg}deg)` }} />
        ))}
      </div>
      <Catalog lessons={getLessons().map(lessonCard)} />
    </main>
  )
}
