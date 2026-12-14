"use client"

// Code editor + live page for one step. Used by the lesson player and the studio.
import dynamic from "next/dynamic"
import { useEffect, useMemo, useState } from "react"
import { Play, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { FILES } from "@/lib/lessons/format"
import { buildBody } from "@/lib/sandbox/document"
import PageTree from "./PageTree"

const CodeEditor = dynamic(() => import("./CodeEditor"), {
  ssr: false, loading: () => <p className="p-4 text-sm text-muted-foreground">Loading the editor…</p>,
})

export default function StepWorkspace({ step, files, onFilesChange, onReset, runner, photos, photoStatus, photoQuery, onPhotoQuery, loading = false }) {
  const tabs = FILES.filter((f) => step.start[f.lang] !== undefined)
  const [tab, setTab] = useState(() => (tabs.find((t) => step.start[t.lang] !== step.solution[t.lang]) ?? tabs[0])?.lang)
  const [view, setView] = useState("page")
  const { frame, frameRef, state, run, show, highlight } = runner
  const active = tabs.some((t) => t.lang === tab) ? tab : tabs[0]?.lang

  // Draw the page when the step or its photos change. Nothing runs until the
  // learner has pressed Run; after that, new photos run the code again.
  useEffect(() => {
    if (loading) return
    if (state.status === "idle") show(files)
    else run(files)
    // Typing must not redraw the page, so `files` is left out on purpose.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, photos, loading])

  const body = useMemo(
    () => buildBody(step.page, files, photos),
    [step.page, files, photos],
  )
  const usesPhotos = (step.page.html || "").includes("{{photos")

  return (
    <div className={`grid h-full min-h-0 grid-cols-[minmax(0,1fr)] gap-3 max-lg:auto-rows-auto ${state.logs.length ? "lg:grid-rows-[minmax(0,7fr)_minmax(0,5fr)]" : "lg:grid-rows-[minmax(0,5fr)_minmax(0,6fr)]"}`}>
      <section aria-label="Code" className="flex min-h-[260px] flex-col overflow-hidden rounded-lg border bg-white lg:min-h-0">
        <div className="flex items-center justify-between gap-2 border-b bg-muted px-2 py-1.5">
          <Tabs items={tabs.map((t) => [t.lang, t.label])} value={active} onChange={setTab} label="Files" />
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" className="h-9" onClick={onReset}><RotateCcw /> Start over</Button>
            <Button size="sm" className="h-9 px-4 text-sm" onClick={() => run(files)} title="Ctrl or Command + Enter">
              <Play /> Run
            </Button>
          </div>
        </div>
        <div className="min-h-0 flex-1">
          {active && !loading ? (
            <CodeEditor key={`${step.id}-${active}`} lang={active} value={files[active] ?? ""} onRun={() => run(files)}
              label={`${tabs.find((t) => t.lang === active)?.label} code`}
              onChange={(text) => onFilesChange({ ...files, [active]: text })} />
          ) : null}
        </div>
        {state.error ? (
          <p role="alert" className="border-t border-red-200 bg-red-50 px-3 py-2 font-mono text-sm text-red-900">
            {state.error.line ? `Line ${state.error.line}: ` : ""}{state.error.message}
          </p>
        ) : null}
        {/* On small screens the full checklist is above the editor, out of view. */}
        {state.status === "done" && step.checks.length ? (
          <p className="border-t px-3 py-2 text-sm font-medium lg:hidden">
            {state.checks.every((c) => c?.pass) ? "That works." : step.checks.find((_, i) => !state.checks[i]?.pass)?.hint || "Not quite yet."}
          </p>
        ) : null}
        {state.vars.length ? (
          <div className="flex max-h-28 flex-wrap gap-x-5 gap-y-1 overflow-auto border-t px-3 py-2 font-mono text-[13px]" aria-label="Variables">
            {state.vars.map((v) => {
              const text = <><b className="font-semibold text-primary">{v.name}</b> = {v.value}</>
              return v.element ? (
                <button key={v.name} type="button" className="text-left underline decoration-dotted underline-offset-4"
                  onMouseEnter={() => highlight({ name: v.name })} onMouseLeave={() => highlight(null)}
                  onFocus={() => highlight({ name: v.name })} onBlur={() => highlight(null)}
                  title="Point here to outline it in the page">{text}</button>
              ) : <span key={v.name} className="break-all">{text}</span>
            })}
          </div>
        ) : null}
        {state.logs.length ? (
          <div className="shrink-0 border-t bg-foreground text-white">
            <p className="px-3 pt-1.5 text-xs text-white/70">Console</p>
            {/* Newest line at the bottom, scrolled into view */}
            <pre aria-label="Console" ref={(el) => { if (el) el.scrollTop = el.scrollHeight }} className="max-h-20 overflow-auto px-3 pb-2 text-[13px]">{state.logs.join("\n")}</pre>
          </div>
        ) : null}
      </section>

      <section aria-label="Your page" className="flex min-h-[420px] flex-col overflow-hidden rounded-lg border bg-white lg:min-h-0">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-muted px-2 py-1.5">
          <Tabs items={[["page", "Page"], ["split", "Page and HTML"], ["html", "HTML"]]} value={view} onChange={setView} label="View" />
          {usesPhotos && onPhotoQuery ? <PhotoSearch query={photoQuery} onSearch={onPhotoQuery} /> : null}
        </div>
        {state.notice ? <p role="status" className="border-b bg-amber-50 px-3 py-2 text-sm text-amber-950">{state.notice}</p> : null}
        <div className="flex min-h-0 flex-1">
          <div className={`relative min-w-0 flex-1 ${view === "html" ? "hidden" : ""}`}>
            {frame ? (
              <iframe key={frame.id} ref={frameRef} title="Your page" sandbox="allow-scripts" srcDoc={frame.html} className="absolute inset-0 h-full w-full bg-white" />
            ) : <p className="p-4 text-sm text-muted-foreground">Loading the page…</p>}
          </div>
          {view !== "page" ? (
            <div className={`min-w-0 flex-1 ${view === "split" ? "border-l" : ""}`}><PageTree html={body} onHighlight={highlight} /></div>
          ) : null}
        </div>
        {usesPhotos ? <PhotoCredits photos={photos} status={photoStatus} /> : null}
      </section>
    </div>
  )
}

function Tabs({ items, value, onChange, label }) {
  return (
    <div role="group" aria-label={label} className="flex gap-1">
      {items.map(([id, text]) => (
        <button key={id} type="button" aria-pressed={value === id} onClick={() => onChange(id)}
          className={`h-9 rounded-md px-3 text-sm ${value === id ? "bg-white font-medium shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>
          {text}
        </button>
      ))}
    </div>
  )
}

function PhotoSearch({ query, onSearch }) {
  const [text, setText] = useState(query)
  useEffect(() => setText(query), [query])
  return (
    <form role="search" className="flex gap-1.5" onSubmit={(e) => { e.preventDefault(); if (text.trim()) onSearch(text.trim()) }}>
      <input id="photo-search" type="search" value={text} onChange={(e) => setText(e.target.value)} aria-label="Search Openverse for photos"
        placeholder="Search photos" className="h-9 w-36 rounded-md border border-input bg-white px-2.5 text-sm" />
      <Button type="submit" variant="outline" size="sm" className="h-9">Search</Button>
    </form>
  )
}

function PhotoCredits({ photos, status }) {
  const credited = photos.filter((p) => p.credit)
  const note = status ? <p role="status" className="border-t px-3 py-1.5 text-xs text-muted-foreground">{status}</p> : null
  if (!credited.length) return note
  return (
    <>
      {note}
      <details className="max-h-32 overflow-auto border-t px-3 py-1.5 text-xs text-muted-foreground">
        <summary className="cursor-pointer">Photo credits, from Openverse</summary>
        <ol className="mt-1 list-decimal space-y-0.5 pb-1 pl-5">
          {credited.map(({ credit }, i) => (
            <li key={i}>
              <a className="underline" href={credit.url} target="_blank" rel="noreferrer">{credit.title}</a>
              {credit.creator ? ` by ${credit.creator}` : ""},{" "}
              <a className="underline" href={credit.licenseUrl} target="_blank" rel="noreferrer">{credit.license}</a>
            </li>
          ))}
        </ol>
      </details>
    </>
  )
}
