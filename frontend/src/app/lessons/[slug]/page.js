import Link from "next/link"
import { notFound } from "next/navigation"
import Markdown from "@/components/Markdown"
import LessonPreview from "@/components/lesson/LessonPreview"
import StartButton from "@/components/lesson/StartButton"
import { LANGUAGES, LEVELS, resolveSteps } from "@/lib/lessons/format"
import { getLesson, getLessons, lessonCard } from "@/lib/lessons/store"

export const dynamicParams = false
export const generateStaticParams = () => getLessons().map(({ slug }) => ({ slug }))

export async function generateMetadata({ params }) {
  const found = getLesson((await params).slug)
  return found ? { title: found.lesson.title, description: found.lesson.summary } : {}
}

export default async function LessonPage({ params }) {
  const found = getLesson((await params).slug)
  if (!found) notFound()
  const { lesson, links } = found
  const card = lessonCard(lesson)
  const steps = resolveSteps(lesson)
  const facts = [
    ["Level", LEVELS.find((l) => l.id === lesson.level).label],
    ["Languages", lesson.languages.map((l) => LANGUAGES[l].label).join(", ")],
    ["Time", lesson.minutes ? `About ${lesson.minutes} minutes` : null],
    ["Prerequisites", links.requires.length ? <Links key="r" lessons={links.requires} /> : "None"],
    ["Unlocks", links.unlocks.length ? <Links key="u" lessons={links.unlocks} /> : null],
    ["Related", links.related.length ? <Links key="l" lessons={links.related} /> : null],
  ].filter(([, value]) => value)

  return (
    <main className="mx-auto max-w-[1240px] px-4 py-8 sm:px-6 sm:py-12">
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        <div>
          <h1 className="text-3xl font-bold leading-[1.1] sm:text-5xl">{lesson.title}</h1>
          <p className="mt-4 text-lg text-muted-foreground">{lesson.summary}</p>
          <dl className="mt-6 grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-1.5">
            {facts.map(([name, value]) => (
              <div key={name} className="contents"><dt className="text-muted-foreground">{name}</dt><dd>{value}</dd></div>
            ))}
          </dl>
          <StartButton slug={card.slug} stepIds={steps.map((s) => s.id)} />
        </div>
        <LessonPreview html={lesson.preview} title={lesson.title} className="aspect-[16/10] self-start rounded-xl border" />
      </div>
      <div className="mt-12 grid gap-8 border-t pt-8 lg:grid-cols-2 lg:gap-12">
        <Markdown>{lesson.intro}</Markdown>
        <div>
          <h2 className="text-xl font-semibold">Steps</h2>
          <ol className="mt-3">
            {steps.map((s, i) => (
              <li key={s.id}>
                <Link href={`/lessons/${lesson.slug}/${i + 1}`} className="flex gap-4 border-b py-2.5 hover:text-primary">
                  <span className="w-5 text-right tabular-nums text-muted-foreground">{i + 1}</span>{s.title}
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </main>
  )
}

const Links = ({ lessons }) => lessons.map((l, i) => (
  <span key={l.slug}>{i ? ", " : ""}<Link className="text-primary underline underline-offset-2" href={`/lessons/${l.slug}`}>{l.title}</Link></span>
))
