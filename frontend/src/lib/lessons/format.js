// The lesson file format: one Markdown file per lesson (see lessons/README.md).
// Pure functions shared by the build, the lesson pages and the studio.
// serializeLesson(parseLesson(x)) keeps everything parseLesson understands.

export const LEVELS = [
  { id: "beginner", label: "Beginner", blurb: "No experience needed." },
  { id: "intermediate", label: "Intermediate", blurb: "You can write small programs." },
  { id: "advanced", label: "Advanced", blurb: "You build things on your own." },
  { id: "expert", label: "Expert", blurb: "You want the hard parts." },
]

// `runs: false` languages can be listed and filtered, but steps can't execute them yet.
export const LANGUAGES = {
  javascript: { label: "JavaScript", runs: true },
  html: { label: "HTML", runs: true },
  css: { label: "CSS", runs: true },
  python: { label: "Python", runs: false },
  rust: { label: "Rust", runs: false },
}

/** Editable files in a step, in tab order. `lang` is the fence language. */
export const FILES = [
  { lang: "html", label: "HTML" },
  { lang: "css", label: "CSS" },
  { lang: "js", label: "JavaScript" },
]
const FILE_LANGS = FILES.map((f) => f.lang)
const ROLES = new Set(["page", "setup", "start", "solution", "checks", "preview"])
const LIST_KEYS = ["languages", "requires", "related"]

export const slugify = (text) =>
  String(text || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60)

export const isSlug = (s) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s)

export const emptyStep = (title = "New step") => ({
  title, body: "", page: {}, setup: "", start: { js: "" }, solution: { js: "" }, checks: [],
})

export const emptyLesson = () => ({
  slug: "", title: "", summary: "", level: "beginner", languages: ["javascript"], minutes: 10,
  requires: [], related: [], photos: "", warning: "", intro: "", preview: "", page: {}, steps: [emptyStep("First step")],
})

function parseChecks(text) {
  const checks = []
  let field = null
  for (const line of text.split("\n")) {
    const label = line.match(/^- (.*)$/)
    const named = line.match(/^ {2}(test|hint): ?(.*)$/)
    const current = checks[checks.length - 1]
    if (label) { checks.push({ label: label[1].trim(), test: "", hint: "" }); field = null }
    else if (named && current) { field = named[1]; current[field] = named[2] }
    else if (current && field && line.trim()) current[field] += "\n" + line.replace(/^ {4}/, "")
  }
  return checks
}

/** Splits a section into prose and its role fences (```js start, ```html page, ...). */
function parseSection(lines) {
  const out = { body: [], page: {}, setup: "", start: {}, solution: {}, checks: [], preview: "" }
  for (let i = 0; i < lines.length; i++) {
    const open = lines[i].match(/^(`{3,})(\w+)(?: (\w+))?\s*$/)
    const role = open && (open[3] || (open[2] === "checks" ? "checks" : null))
    if (!open || !ROLES.has(role)) { out.body.push(lines[i]); continue }
    const content = []
    for (i++; i < lines.length && lines[i].trimEnd() !== open[1]; i++) content.push(lines[i])
    const text = content.join("\n")
    const lang = open[2]
    if (role === "checks") out.checks = parseChecks(text)
    else if (role === "setup" || role === "preview") out[role] = text
    else out[role][lang] = text
  }
  out.body = out.body.join("\n").replace(/\n{3,}/g, "\n\n").trim()
  return out
}

export function parseLesson(source, slug = "") {
  const text = String(source).replace(/\r\n/g, "\n")
  const front = text.match(/^---\n([\s\S]*?)\n---\n?/)
  if (!front) throw new Error(`${slug || "lesson"}: the file must start with a --- settings block`)
  const meta = {}
  for (const line of front[1].split("\n")) {
    const m = line.match(/^(\w+):\s*(.*)$/)
    if (m) meta[m[1]] = m[2].trim()
  }
  for (const key of LIST_KEYS) meta[key] = (meta[key] || "").split(",").map((s) => s.trim()).filter(Boolean)

  // Split on "## " headings, ignoring any inside code fences.
  const sections = [{ title: null, lines: [] }]
  let fence = null
  for (const line of text.slice(front[0].length).split("\n")) {
    const tick = line.match(/^(`{3,})/)
    if (fence) { if (line.trimEnd() === fence) fence = null }
    else if (tick) fence = tick[1]
    else if (line.startsWith("## ")) { sections.push({ title: line.slice(3).trim(), lines: [] }); continue }
    sections[sections.length - 1].lines.push(line)
  }
  const [head, ...rest] = sections
  const intro = parseSection(head.lines)
  return {
    slug,
    title: meta.title || "",
    summary: meta.summary || "",
    level: meta.level || "beginner",
    languages: meta.languages,
    minutes: Number(meta.minutes) || 0,
    requires: meta.requires,
    related: meta.related,
    photos: meta.photos || "",
    warning: meta.warning || "",
    intro: intro.body,
    preview: intro.preview,
    page: intro.page,
    steps: rest.map(({ title, lines }) => {
      const { body, page, setup, start, solution, checks } = parseSection(lines)
      return { title, body, page, setup, start, solution, checks }
    }),
  }
}

function fenced(info, content) {
  const longest = Math.max(2, ...(content.match(/^`{3,}/gm) || []).map((t) => t.length))
  const ticks = "`".repeat(longest + 1)
  return `${ticks}${info}\n${content}\n${ticks}`
}

const indentRest = (text) => text.split("\n").join("\n    ")

export function serializeLesson(lesson) {
  const meta = ["title", "summary", "level", "languages", "minutes", "requires", "related", "photos", "warning"]
    .map((key) => [key, Array.isArray(lesson[key]) ? lesson[key].join(", ") : String(lesson[key] ?? "").replace(/\n/g, " ")])
    .filter(([key, value]) => value || key === "requires" || key === "related")
    .map(([key, value]) => `${key}: ${value}`.trimEnd())
  const filesOf = (files, role) =>
    FILE_LANGS.filter((l) => files?.[l] !== undefined).map((l) => fenced(`${l} ${role}`, files[l]))
  const parts = [`---\n${meta.join("\n")}\n---`, lesson.intro]
  if (lesson.preview) parts.push(fenced("html preview", lesson.preview))
  parts.push(...filesOf(lesson.page, "page"))
  for (const step of lesson.steps) {
    parts.push(`## ${step.title}`, step.body, ...filesOf(step.page, "page"))
    if (step.setup) parts.push(fenced("js setup", step.setup))
    parts.push(...filesOf(step.start, "start"), ...filesOf(step.solution, "solution"))
    if (step.checks.length) {
      parts.push(fenced("checks", step.checks.map((c) =>
        [`- ${c.label}`, `  test: ${indentRest(c.test)}`, c.hint && `  hint: ${indentRest(c.hint)}`].filter(Boolean).join("\n"),
      ).join("\n")))
    }
  }
  return parts.filter(Boolean).join("\n\n") + "\n"
}

/** Steps with ids and the page they inherit: a page stays until a later step replaces it. */
export function resolveSteps(lesson) {
  let page = { html: "", css: "", ...lesson.page }
  const seen = {}
  return lesson.steps.map((step) => {
    page = { ...page, ...step.page }
    const base = slugify(step.title) || "step"
    seen[base] = (seen[base] || 0) + 1
    return { ...step, page, id: seen[base] > 1 ? `${base}-${seen[base]}` : base }
  })
}

/** Problems that would break a lesson, as readable sentences. */
export function lessonProblems(lesson, allSlugs = null) {
  const out = []
  if (!isSlug(lesson.slug)) out.push("The file name must use lowercase letters, numbers and hyphens.")
  if (!lesson.title) out.push("The lesson needs a title.")
  if (!lesson.summary) out.push("The lesson needs a summary.")
  if (!LEVELS.some((l) => l.id === lesson.level)) out.push(`"${lesson.level}" isn't a level.`)
  if (!lesson.languages.length) out.push("Pick at least one language.")
  for (const l of lesson.languages) if (!LANGUAGES[l]) out.push(`"${l}" isn't a known language.`)
  if (!lesson.steps.length) out.push("The lesson needs at least one step.")
  for (const key of ["requires", "related"]) {
    for (const slug of lesson[key]) {
      if (slug === lesson.slug) out.push("A lesson can't link to itself.")
      else if (allSlugs && !allSlugs.includes(slug)) out.push(`Linked lesson "${slug}" doesn't exist.`)
    }
  }
  lesson.steps.forEach((step, i) => {
    const name = `Step ${i + 1} (${step.title || "untitled"})`
    if (!step.title) out.push(`${name} needs a title.`)
    if (!Object.keys(step.start).length) out.push(`${name} has no starter code, so there is nothing to edit.`)
    for (const l of Object.keys(step.start)) {
      if (!FILE_LANGS.includes(l)) out.push(`${name}: "${l}" code can't run yet.`)
      else if (step.solution[l] === undefined) out.push(`${name} has ${l} starter code but no ${l} solution.`)
    }
    if (!step.checks.length) out.push(`${name} has no checks.`)
    step.checks.forEach((c, n) => { if (!c.label || !c.test.trim()) out.push(`${name}: check ${n + 1} needs a label and a test.`) })
  })
  return out
}

/** Lessons that can't be finished because their prerequisites form a loop. */
export function prerequisiteLoop(lessons) {
  const bySlug = new Map(lessons.map((l) => [l.slug, l]))
  const done = new Set()
  const visit = (slug, trail) => {
    if (trail.includes(slug)) return [...trail.slice(trail.indexOf(slug)), slug]
    if (done.has(slug) || !bySlug.has(slug)) return null
    for (const next of bySlug.get(slug).requires) {
      const loop = visit(next, [...trail, slug])
      if (loop) return loop
    }
    done.add(slug)
    return null
  }
  for (const l of lessons) { const loop = visit(l.slug, []); if (loop) return loop }
  return null
}
