"use client"

// Lesson editor. Edits a lesson object and reads/writes lessons/*.md.
import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { ArrowDown, ArrowUp, Copy, Plus, Trash2 } from "lucide-react"
import CheckList from "@/components/lesson/CheckList"
import LessonPreview from "@/components/lesson/LessonPreview"
import Markdown from "@/components/Markdown"
import StepWorkspace from "@/components/lesson/StepWorkspace"
import useStepRunner from "@/components/lesson/useStepRunner"
import { Button } from "@/components/ui/button"
import {
  LANGUAGES, LEVELS, emptyLesson, emptyStep, lessonProblems, parseLesson, resolveSteps, serializeLesson, slugify,
} from "@/lib/lessons/format"
import { FALLBACK_PHOTOS } from "@/lib/openverse"
import { testRun } from "@/lib/sandbox/document"
import { Area, Choices, Field, Text, inputClass } from "./fields"
import StepEditor, { PageFields } from "./StepEditor"

export default function Studio({ sources }) {
  const [files, setFiles] = useState(() => Object.fromEntries(sources.map((s) => [s.slug, s.source])))
  const slugs = Object.keys(files).sort()
  const [saved, setSaved] = useState(slugs[0] ?? null) // slug on disk, or null for a new lesson
  const [lesson, setLesson] = useState(() => (slugs[0] ? parseLesson(files[slugs[0]], slugs[0]) : emptyLesson()))
  const [part, setPart] = useState("details") // "details" | "file" | step index
  const [message, setMessage] = useState(null)
  const [tests, setTests] = useState(null)

  const source = useMemo(() => serializeLesson(lesson), [lesson])
  const clean = useMemo(() => (saved ? serializeLesson(parseLesson(files[saved], saved)) : serializeLesson(emptyLesson())), [files, saved])
  const dirty = source !== clean
  const known = [...new Set([...slugs, lesson.slug])]
  const problems = lessonProblems(lesson, known)
  const others = slugs.filter((s) => s !== lesson.slug).map((s) => [s, parseLesson(files[s], s).title])

  useEffect(() => {
    if (!dirty) return
    const warn = (e) => e.preventDefault()
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [dirty])

  const open = (slug) => {
    if (dirty && !window.confirm("Leave this lesson without saving your changes?")) return
    setSaved(slug)
    setLesson(slug ? parseLesson(files[slug], slug) : emptyLesson())
    setPart("details"); setMessage(null); setTests(null)
  }
  const set = (change) => setLesson((l) => ({ ...l, ...change }))
  const setSteps = (steps, next) => { set({ steps }); if (next !== undefined) setPart(next) }
  const moveStep = (from, to) => {
    const steps = [...lesson.steps]
    steps.splice(to, 0, ...steps.splice(from, 1))
    setSteps(steps, to)
  }

  async function save() {
    if (problems.length) { setMessage({ bad: true, text: `Not saved. ${problems.join(" ")}` }); return }
    try {
      const res = await fetch("/api/studio/lessons", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: lesson.slug, source, isNew: !saved }),
      })
      const body = await res.json()
      if (!res.ok) throw new Error(body.error)
      setFiles((f) => ({ ...f, [lesson.slug]: source }))
      setSaved(lesson.slug)
      setMessage({ text: `Saved to lessons/${lesson.slug}.md` })
    } catch (e) {
      setMessage({ bad: true, text: `Not saved. ${e.message}` })
    }
  }

  async function testAll() {
    const steps = resolveSteps(lesson)
    const rows = steps.map((s) => ({ title: s.title, status: "waiting" }))
    setTests([...rows])
    for (const [i, step] of steps.entries()) {
      rows[i].status = "running"
      setTests([...rows])
      const options = { page: step.page, setup: step.setup, checks: step.checks, photos: FALLBACK_PHOTOS }
      const solution = await testRun({ ...options, files: step.solution })
      const starter = await testRun({ ...options, files: step.start })
      const failed = step.checks.filter((_, n) => !solution.results[n].pass)
      const notes = []
      if (solution.error) notes.push(`Solution error: ${solution.error}`)
      for (const c of failed) {
        const { problem } = solution.results[step.checks.indexOf(c)]
        notes.push(`Solution fails "${c.label}"${problem ? ` (${problem})` : ""}`)
      }
      if (!step.checks.length || starter.results.every((r) => r.pass)) notes.push("The starter code already passes")
      rows[i].status = notes.length ? notes.join(". ") : "ok"
      setTests([...rows])
    }
  }

  const testing = tests?.some((t) => t.status === "waiting" || t.status === "running")
  const steps = resolveSteps(lesson)
  const navClass = (on) => `min-w-0 flex-1 truncate rounded-md px-2.5 py-2 text-left text-sm ${on ? "bg-accent font-medium text-primary" : "hover:bg-muted"}`

  return (
    <main className="mx-auto max-w-[1600px] px-4 py-4 sm:px-6">
      <div className="flex flex-wrap items-center gap-3 border-b pb-4">
        <h1 className="text-xl font-bold">Studio</h1>
        <select id="studio-lesson" aria-label="Lesson" className={`${inputClass} h-10 max-w-xs`} value={saved ?? ""} onChange={(e) => open(e.target.value || null)}>
          {slugs.map((s) => <option key={s} value={s}>{parseLesson(files[s], s).title}</option>)}
          {!saved ? <option value="">New lesson</option> : null}
        </select>
        <Button variant="outline" className="h-10" onClick={() => open(null)}><Plus /> New lesson</Button>
        <div className="ml-auto flex flex-wrap items-center gap-3">
          {dirty ? <span className="text-sm text-muted-foreground">Unsaved changes</span> : null}
          {saved ? <Link className="text-sm text-primary underline" href={`/lessons/${saved}`} target="_blank">View lesson</Link> : null}
          <Button variant="outline" className="h-10" onClick={testAll} disabled={testing}>{testing ? "Testing…" : "Test all steps"}</Button>
          <Button className="h-10 px-5" onClick={save} disabled={!dirty}>Save</Button>
        </div>
      </div>
      {message ? <p role="status" className={`mt-3 rounded-md px-3 py-2 text-sm ${message.bad ? "bg-red-50 text-red-900" : "bg-emerald-50 text-emerald-900"}`}>{message.text}</p> : null}
      {tests ? (
        <details open className="mt-3 rounded-md border bg-white px-3 py-2 text-sm">
          <summary className="cursor-pointer font-medium">
            {testing ? "Testing steps" : tests.every((t) => t.status === "ok") ? "Every step works" : "Some steps need attention"}
          </summary>
          <ol id="test-results" className="mt-2 list-decimal space-y-0.5 pl-6">
            {tests.map((t, i) => (
              <li key={i} className={t.status === "ok" ? "text-emerald-800" : ["waiting", "running"].includes(t.status) ? "text-muted-foreground" : "text-red-800"}>{t.title}: {t.status}</li>
            ))}
          </ol>
        </details>
      ) : null}

      <div className="mt-4 grid gap-6 lg:grid-cols-[230px_minmax(0,1fr)]">
        <nav aria-label="Parts of the lesson" className="self-start lg:sticky lg:top-4">
          <div className="flex"><button type="button" className={navClass(part === "details")} onClick={() => setPart("details")}>Details and page</button></div>
          <ol className="my-2 border-y py-2">
            {lesson.steps.map((s, i) => (
              <li key={i} className="flex"><button type="button" className={navClass(part === i)} onClick={() => setPart(i)}>{i + 1}. {s.title || "Untitled"}</button></li>
            ))}
            <li className="mt-1"><Button variant="ghost" className="h-9 w-full justify-start px-2.5" onClick={() => setSteps([...lesson.steps, emptyStep()], lesson.steps.length)}><Plus /> Add step</Button></li>
          </ol>
          <div className="flex"><button type="button" className={navClass(part === "file")} onClick={() => setPart("file")}>Lesson file</button></div>
        </nav>

        {part === "details" ? (
          <div className="grid gap-6 xl:grid-cols-2">
            <div className="space-y-5">
              <Text label="Title" value={lesson.title} onChange={(title) => set({ title, ...(saved ? {} : { slug: slugify(title) }) })} />
              <Text label="File name" note={saved ? "Rename the file itself to change this." : `Saved as lessons/${lesson.slug || "name"}.md`} value={lesson.slug} disabled={Boolean(saved)} onChange={(slug) => set({ slug })} />
              <Area label="Summary" rows={3} value={lesson.summary} onChange={(summary) => set({ summary })} />
              <div className="grid grid-cols-2 gap-4">
                <Field label="Level">
                  <select className={`${inputClass} h-10`} value={lesson.level} onChange={(e) => set({ level: e.target.value })}>
                    {LEVELS.map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}
                  </select>
                </Field>
                <Text label="Minutes" type="number" min="1" value={lesson.minutes} onChange={(v) => set({ minutes: Number(v) })} />
              </div>
              <Choices label="Languages" options={Object.entries(LANGUAGES).map(([id, l]) => [id, l.runs ? l.label : `${l.label} (can't run yet)`])} value={lesson.languages} onChange={(languages) => set({ languages })} />
              <Choices label="Do these first" options={others} value={lesson.requires} onChange={(requires) => set({ requires })} empty="Other lessons will show up here." />
              <Choices label="Related lessons" options={others} value={lesson.related} onChange={(related) => set({ related })} empty="Other lessons will show up here." />
              <Text label="Photo search" note="Openverse search used by {{photos 6}}. Leave empty to use the built-in drawings." value={lesson.photos} onChange={(photos) => set({ photos })} />
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" className="h-4 w-4 accent-[hsl(var(--primary))]" checked={lesson.warning === "photosensitivity"} onChange={(e) => set({ warning: e.target.checked ? "photosensitivity" : "" })} />
                Show a photosensitivity warning first
              </label>
              <Area label="Introduction (Markdown)" rows={10} value={lesson.intro} onChange={(intro) => set({ intro })} />
            </div>
            <div className="space-y-5">
              <LessonPreview html={lesson.preview} title={lesson.title} className="aspect-[16/10] rounded-xl border" />
              <Area code rows={10} label="Card preview (HTML)" note="A small page showing what the learner will make." value={lesson.preview} onChange={(preview) => set({ preview })} />
              <PageFields page={lesson.page} onChange={(page) => set({ page })} />
            </div>
          </div>
        ) : part === "file" ? (
          <FileEditor source={source} slug={lesson.slug} onApply={setLesson} />
        ) : lesson.steps[part] ? (
          <div className="grid gap-6 xl:grid-cols-2">
            <div>
              <div className="mb-3 flex gap-1">
                <Button variant="ghost" size="sm" disabled={part === 0} onClick={() => moveStep(part, part - 1)}><ArrowUp /> Move up</Button>
                <Button variant="ghost" size="sm" disabled={part === lesson.steps.length - 1} onClick={() => moveStep(part, part + 1)}><ArrowDown /> Move down</Button>
                <Button variant="ghost" size="sm" onClick={() => setSteps([...lesson.steps.slice(0, part + 1), structuredClone(lesson.steps[part]), ...lesson.steps.slice(part + 1)], part + 1)}><Copy /> Duplicate</Button>
                <Button variant="ghost" size="sm" disabled={lesson.steps.length === 1}
                  onClick={() => { if (window.confirm(`Delete "${lesson.steps[part].title}"?`)) setSteps(lesson.steps.filter((_, i) => i !== part), Math.max(0, part - 1)) }}><Trash2 /> Delete</Button>
              </div>
              <StepEditor key={part} step={lesson.steps[part]} onChange={(step) => set({ steps: lesson.steps.map((s, i) => (i === part ? step : s)) })} />
            </div>
            <StepPreview key={`try-${part}`} step={steps[part]} />
          </div>
        ) : null}
      </div>
    </main>
  )
}

/** The step as a learner sees it, with the starter or the solution loaded. */
function StepPreview({ step }) {
  const [files, setFiles] = useState(step.start)
  const runner = useStepRunner({ step, photos: FALLBACK_PHOTOS })
  const start = JSON.stringify(step.start)
  useEffect(() => setFiles(JSON.parse(start)), [start])
  return (
    <div className="self-start xl:sticky xl:top-4">
      <div className="mb-3 flex items-center gap-2">
        <h2 className="mr-auto font-semibold">Try it</h2>
        <Button variant="outline" size="sm" onClick={() => setFiles(step.start)}>Load starter</Button>
        <Button variant="outline" size="sm" onClick={() => setFiles(step.solution)}>Load solution</Button>
      </div>
      <div className="h-[680px]">
        <StepWorkspace step={step} files={files} onFilesChange={setFiles} onReset={() => setFiles(step.start)} runner={runner} photos={FALLBACK_PHOTOS} />
      </div>
      <div className="mt-4"><CheckList checks={step.checks} state={runner.state} /></div>
      <details className="mt-4 rounded-lg border p-4"><summary className="cursor-pointer text-sm font-medium">Instructions as shown</summary><Markdown className="mt-3">{step.body}</Markdown></details>
    </div>
  )
}

/** The raw file, for pasting in a lesson written elsewhere. */
function FileEditor({ source, slug, onApply }) {
  const [text, setText] = useState(source)
  const [error, setError] = useState(null)
  useEffect(() => setText(source), [source])
  return (
    <div>
      <Area code rows={32} label="Lesson file" note="Paste a whole lesson here to bring it in. The format is described in lessons/README.md." value={text} onChange={setText} />
      {error ? <p role="alert" className="mt-2 text-sm text-red-800">{error}</p> : null}
      <Button className="mt-3 h-10" disabled={text === source}
        onClick={() => { try { onApply(parseLesson(text, slug)); setError(null) } catch (e) { setError(e.message) } }}>
        Use this text
      </Button>
    </div>
  )
}
