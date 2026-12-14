// Server-only: reads lessons/*.md from disk. An invalid lesson fails the build.
import fs from "node:fs"
import path from "node:path"
import { LEVELS, lessonProblems, parseLesson, prerequisiteLoop } from "./format.js"

export const LESSONS_DIR = path.join(process.cwd(), "lessons")

export function readLessonSources() {
  return fs.readdirSync(LESSONS_DIR)
    .filter((f) => f.endsWith(".md") && f !== "README.md")
    .map((f) => ({ slug: f.slice(0, -3), source: fs.readFileSync(path.join(LESSONS_DIR, f), "utf8") }))
}

export function getLessons() {
  const lessons = readLessonSources().map(({ slug, source }) => parseLesson(source, slug))
  const slugs = lessons.map((l) => l.slug)
  const problems = lessons.flatMap((l) => lessonProblems(l, slugs).map((p) => `${l.slug}.md: ${p}`))
  const loop = prerequisiteLoop(lessons)
  if (loop) problems.push(`Prerequisites form a loop: ${loop.join(" → ")}`)
  if (problems.length) throw new Error(`Lesson problems:\n${problems.join("\n")}`)
  const rank = (l) => LEVELS.findIndex((x) => x.id === l.level)
  return lessons.sort((a, b) => rank(a) - rank(b) || a.title.localeCompare(b.title))
}

/** Small record for cards and links. */
export const lessonCard = ({ slug, title, summary, level, languages, minutes, requires, preview, steps }) => ({
  slug, title, summary, level, languages, minutes, requires, preview, stepCount: steps.length,
})

/** A lesson plus its links, both directions: "unlocks" is derived from other lessons' requires. */
export function getLesson(slug) {
  const all = getLessons()
  const lesson = all.find((l) => l.slug === slug)
  if (!lesson) return null
  const cards = (list) => list.map(lessonCard)
  const isRelated = (l) => lesson.related.includes(l.slug) || l.related.includes(slug)
  return {
    lesson,
    links: {
      requires: cards(all.filter((l) => lesson.requires.includes(l.slug))),
      unlocks: cards(all.filter((l) => l.requires.includes(slug))),
      related: cards(all.filter(isRelated)),
    },
  }
}
