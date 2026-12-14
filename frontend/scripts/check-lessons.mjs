// bun run lessons:check: validates every lesson file and its links.
// To run the solutions against the checks, use "Test all steps" in /studio.
import { getLessons, readLessonSources } from "../src/lib/lessons/store.js"
import { parseLesson, serializeLesson } from "../src/lib/lessons/format.js"

const lessons = getLessons()
for (const { slug, source } of readLessonSources()) {
  const once = parseLesson(source, slug)
  const twice = parseLesson(serializeLesson(once), slug)
  if (JSON.stringify(once) !== JSON.stringify(twice)) throw new Error(`${slug}.md changes when saved by the studio`)
}
for (const l of lessons) console.log(`ok  ${l.slug}  (${l.level}, ${l.steps.length} steps)`)
