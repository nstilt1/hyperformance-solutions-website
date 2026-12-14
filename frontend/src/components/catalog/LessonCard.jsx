"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import LessonPreview from "@/components/lesson/LessonPreview"
import { LANGUAGES } from "@/lib/lessons/format"
import { readProgress } from "@/lib/progress"

export const lessonFacts = (l) =>
  [`${l.stepCount} ${l.stepCount === 1 ? "step" : "steps"}`, l.minutes ? `about ${l.minutes} minutes` : null].filter(Boolean).join(", ")

export default function LessonCard({ lesson, titles }) {
  const [done, setDone] = useState(0)
  useEffect(() => setDone(Math.min(Object.keys(readProgress(lesson.slug).done).length, lesson.stepCount)), [lesson])
  const requires = lesson.requires.map((slug) => titles[slug]).filter(Boolean)
  return (
    <article className="flex flex-col overflow-hidden rounded-xl border bg-white">
      <LessonPreview html={lesson.preview} title={lesson.title} className="aspect-[16/10]" />
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-xl font-semibold leading-snug">
          <Link href={`/lessons/${lesson.slug}`} className="hover:text-primary">{lesson.title}</Link>
        </h3>
        <p className="mt-2 leading-relaxed text-muted-foreground">{lesson.summary}</p>
        <p className="mt-3 text-sm">{lesson.languages.map((l) => LANGUAGES[l].label).join(", ")}</p>
        <p className="text-sm text-muted-foreground">{lessonFacts(lesson)}</p>
        <p className="text-sm text-muted-foreground">{requires.length ? `Do first: ${requires.join(", ")}` : "No prerequisites"}</p>
        <div className="mt-auto flex items-center gap-3 pt-4">
          <Link href={`/lessons/${lesson.slug}`} className="inline-flex h-11 items-center rounded-md bg-primary px-5 text-sm font-medium text-white hover:bg-primary/90">
            {done === 0 ? "View lesson" : done === lesson.stepCount ? "View again" : "Continue"}
          </Link>
          {done ? <span className="text-sm text-muted-foreground">{done} of {lesson.stepCount} done</span> : null}
        </div>
      </div>
    </article>
  )
}
