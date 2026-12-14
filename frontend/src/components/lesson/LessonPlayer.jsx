"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { ArrowLeft, ArrowRight } from "lucide-react"
import Markdown from "@/components/Markdown"
import { Button } from "@/components/ui/button"
import { resolveSteps } from "@/lib/lessons/format"
import { useProgress } from "@/lib/progress"
import CheckList from "./CheckList"
import SafetyGate from "./SafetyGate"
import StepWorkspace from "./StepWorkspace"
import usePhotos from "./usePhotos"
import useStepRunner from "./useStepRunner"

const QUERY_KEY = "learn:photo-query"

export default function LessonPlayer(props) {
  return <SafetyGate active={props.lesson.warning === "photosensitivity"}><Player key={props.index} {...props} /></SafetyGate>
}

function Player({ lesson, index, unlocks }) {
  const steps = useMemo(() => resolveSteps(lesson), [lesson])
  const step = steps[index]
  const [progress, update, loaded] = useProgress(lesson.slug)
  // A learner's photo search lasts for the visit, across steps.
  const [query, setQuery] = useState(null)
  useEffect(() => {
    let saved = null
    try { saved = sessionStorage.getItem(`${QUERY_KEY}:${lesson.slug}`) } catch { /* use the lesson's own search */ }
    setQuery(saved || lesson.photos)
  }, [lesson.slug, lesson.photos])
  const searchFor = (text) => {
    setQuery(text)
    try { sessionStorage.setItem(`${QUERY_KEY}:${lesson.slug}`, text) } catch { /* this step only */ }
  }
  const { photos, status: photoStatus } = usePhotos(query)
  const [tried, setTried] = useState(false)

  const files = useMemo(() => ({ ...step.start, ...progress.code[step.id] }), [step, progress.code])
  const setFiles = (next) => update((p) => ({ ...p, code: { ...p.code, [step.id]: next } }))
  const onFinish = useCallback((passed) => {
    setTried(true)
    if (passed) update((p) => ({ ...p, done: { ...p.done, [step.id]: true } }))
  }, [step.id, update])
  const runner = useStepRunner({ step, photos, onFinish })

  const { state } = runner
  const passed = state.status === "done" && state.checks.length > 0 && state.checks.every((c) => c?.pass)
  const done = passed || Boolean(progress.done[step.id])
  const last = index === steps.length - 1
  const base = `/lessons/${lesson.slug}`
  const allDone = steps.every((s) => progress.done[s.id])

  return (
    <div className="mx-auto max-w-[1400px] px-4 sm:px-6">
      <div className="flex items-center gap-4 py-3">
        <Link href={base} className="min-w-0 truncate text-sm text-muted-foreground hover:text-primary">{lesson.title}</Link>
        <nav aria-label="Steps" className="ml-auto hidden max-w-[60%] flex-1 gap-1 sm:flex">
          {steps.map((s, i) => (
            <Link key={s.id} href={`${base}/${i + 1}`} title={`${i + 1}. ${s.title}`} aria-label={`Step ${i + 1}: ${s.title}${progress.done[s.id] ? " (done)" : ""}`}
              aria-current={i === index ? "step" : undefined} className="group flex h-6 flex-1 items-center">
              <span className={`w-full rounded-full transition-all ${i === index ? "h-2.5 ring-2 ring-primary ring-offset-1" : "h-1.5 group-hover:h-2.5"} ${progress.done[s.id] ? "bg-primary" : "bg-border"}`} />
            </Link>
          ))}
        </nav>
        <span className="shrink-0 text-sm tabular-nums">{index + 1} of {steps.length}</span>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 pb-5 lg:h-[calc(100dvh-7rem)] lg:min-h-[600px] lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]">
        <div className="flex min-h-0 flex-col max-lg:contents">
          <div className="min-h-0 flex-1 lg:overflow-y-auto lg:pr-3">
            <h1 className="text-2xl font-bold leading-tight sm:text-3xl">{step.title}</h1>
            <Markdown className="mt-4">{step.body}</Markdown>
            <div className="mt-6 border-t pt-4">
              <h2 className="mb-3 font-semibold">{passed ? "That works." : "When you press Run"}</h2>
              <CheckList checks={step.checks} state={state} />
              {tried && !passed && Object.keys(step.solution).length ? (
                <details className="mt-4">
                  <summary className="cursor-pointer text-sm text-primary">Show one way to do it</summary>
                  {Object.entries(step.solution).map(([lang, code]) => (
                    <pre key={lang} className="mt-2 overflow-x-auto rounded-lg bg-foreground p-3 text-sm text-white">{code}</pre>
                  ))}
                </details>
              ) : null}
            </div>
            {last && allDone ? <Finished unlocks={unlocks} /> : null}
          </div>
          <div className="flex items-center justify-between gap-3 border-t pt-3 max-lg:order-last lg:mt-4">
            {index > 0 ? (
              <Button asChild variant="ghost" className="h-11"><Link href={`${base}/${index}`}><ArrowLeft /> Back</Link></Button>
            ) : <span />}
            {last ? (
              <Button asChild variant={done ? "default" : "outline"} className="h-11 px-5"><Link href="/">All lessons</Link></Button>
            ) : (
              <Button asChild variant={done ? "default" : "outline"} className="h-11 px-5">
                <Link href={`${base}/${index + 2}`}>{done ? "Next step" : "Skip for now"} <ArrowRight /></Link>
              </Button>
            )}
          </div>
        </div>
        <StepWorkspace step={step} files={files} onFilesChange={setFiles} runner={runner} photos={photos} photoStatus={photoStatus}
          photoQuery={query ?? ""} onPhotoQuery={searchFor} loading={!loaded}
          onReset={() => { setFiles(step.start); runner.forgetInputs(); runner.show(step.start) }} />
      </div>
    </div>
  )
}

function Finished({ unlocks }) {
  return (
    <div className="mt-6 rounded-lg bg-accent p-4">
      <h2 className="text-lg font-semibold">You finished the whole lesson</h2>
      {unlocks.length ? (
        <p className="mt-1">You&apos;re ready for {unlocks.map((l, i) => (
          <span key={l.slug}>{i ? ", " : ""}<Link className="text-primary underline" href={`/lessons/${l.slug}`}>{l.title}</Link></span>
        ))}.</p>
      ) : <p className="mt-1">Keep changing the code and see what else you can make it do.</p>}
    </div>
  )
}
