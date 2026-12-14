// Saves lessons from /studio into lessons/*.md. Local development only: the
// published site has no accounts and no way to write files.
import fs from "node:fs/promises"
import path from "node:path"
import { isSlug, lessonProblems, parseLesson } from "@/lib/lessons/format"
import { LESSONS_DIR, readLessonSources } from "@/lib/lessons/store"

export const dynamic = "force-dynamic"

const fail = (error, status) => Response.json({ error }, { status })

export async function POST(request) {
  if (process.env.NODE_ENV !== "development") return fail("Not found", 404)
  // Other websites open in the same browser must not be able to write files here.
  const origin = request.headers.get("origin")
  if (!origin || new URL(origin).host !== request.headers.get("host")) return fail("Wrong origin", 403)
  if (!request.headers.get("content-type")?.startsWith("application/json")) return fail("Send JSON", 415)

  const { slug, source, isNew } = await request.json()
  if (typeof slug !== "string" || !isSlug(slug) || typeof source !== "string") return fail("The file name isn't valid.", 400)
  const slugs = readLessonSources().map((l) => l.slug)
  if (isNew && slugs.includes(slug)) return fail(`${slug}.md already exists. Choose another file name.`, 409)
  try {
    const problems = lessonProblems(parseLesson(source, slug), [...slugs, slug])
    if (problems.length) return fail(problems.join(" "), 422)
  } catch (e) {
    return fail(e.message, 422)
  }
  await fs.writeFile(path.join(LESSONS_DIR, `${slug}.md`), source)
  return Response.json({ ok: true })
}
