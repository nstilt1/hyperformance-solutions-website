"use client"

import { ArrowDown, ArrowUp, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { FILES } from "@/lib/lessons/format"
import { Area, Text, inputClass } from "./fields"

// Ready-made checks: pick one, then change the names and values.
const PRESETS = [
  { name: "Variable has a value", label: "score is 10", test: "score === 10", hint: "" },
  { name: "Variable holds an element", label: "box holds the element with id box", test: 'box === document.querySelector("#box")', hint: "" },
  { name: "Array item is right", label: "first is the first item", test: "first === items[0]", hint: "Counting starts at 0." },
  { name: "Element has a style", label: "The title is blue", test: 'style("#title", "color") === "rgb(0, 0, 255)"', hint: "" },
  { name: "Element's hue is shifted", label: "The photo's hue is rotated", test: 'hue("#photo-1") === 90', hint: "" },
  { name: "Element has text", label: "The title says Hello", test: 'document.querySelector("#title").textContent === "Hello"', hint: "" },
  { name: "Style keeps changing", label: "The color keeps changing", test: 'await changes(() => style("html", "filter"), 500)', hint: "" },
  { name: "Change stops by itself", label: "It stops after 2 seconds", test: 'await wait(2500), !(await changes(() => style("html", "filter"), 500))', hint: "" },
  { name: "Holding a button works", label: "Holding the button changes the page", test: 'press("#button"), await changes(() => style("html", "filter"), 500)', hint: "" },
  { name: "Console shows text", label: "The console shows hi", test: 'logged("hi")', hint: "Add console.log with your variable inside the brackets." },
  { name: "Code uses something", label: "You used setInterval", test: 'uses("setInterval(")', hint: "" },
]

const move = (list, from, to) => {
  const next = [...list]
  next.splice(to, 0, ...next.splice(from, 1))
  return next
}

export default function StepEditor({ step, onChange }) {
  const set = (change) => onChange({ ...step, ...change })
  const setCheck = (i, change) => set({ checks: step.checks.map((c, n) => (n === i ? { ...c, ...change } : c)) })
  const toggleFile = (lang) => {
    const without = (files) => Object.fromEntries(Object.entries(files).filter(([l]) => l !== lang))
    if (step.start[lang] !== undefined) set({ start: without(step.start), solution: without(step.solution) })
    else set({ start: { ...step.start, [lang]: "" }, solution: { ...step.solution, [lang]: "" } })
  }
  const ownPage = step.page.html !== undefined || step.page.css !== undefined

  return (
    <div className="space-y-5">
      <Text label="Step title" value={step.title} onChange={(title) => set({ title })} />
      <Area label="Instructions (Markdown)" rows={12} value={step.body} onChange={(body) => set({ body })} />

      <fieldset>
        <legend className="mb-1 text-sm font-medium">Files the learner edits</legend>
        <div className="flex gap-4">
          {FILES.map((f) => (
            <label key={f.lang} className="flex items-center gap-2 text-sm">
              <input type="checkbox" className="h-4 w-4 accent-[hsl(var(--primary))]" checked={step.start[f.lang] !== undefined} onChange={() => toggleFile(f.lang)} /> {f.label}
            </label>
          ))}
        </div>
      </fieldset>
      {FILES.filter((f) => step.start[f.lang] !== undefined).map((f) => (
        <div key={f.lang} className="grid gap-3 xl:grid-cols-2">
          <Area code rows={8} label={`${f.label} starter`} value={step.start[f.lang]} onChange={(v) => set({ start: { ...step.start, [f.lang]: v } })} />
          <Area code rows={8} label={`${f.label} solution`} value={step.solution[f.lang] ?? ""} onChange={(v) => set({ solution: { ...step.solution, [f.lang]: v } })} />
        </div>
      ))}

      <section>
        <h3 className="text-sm font-medium">Checks</h3>
        <p className="text-xs text-muted-foreground">Each test is a JavaScript expression that is true when the step is right. They run in order.</p>
        <div className="mt-2 space-y-3">
          {step.checks.map((c, i) => (
            <div key={i} className="space-y-2 rounded-lg border bg-white p-3">
              <div className="flex gap-1">
                <input aria-label={`Check ${i + 1} label`} placeholder="What the learner should see" className={`${inputClass} h-9 font-medium`} value={c.label} onChange={(e) => setCheck(i, { label: e.target.value })} />
                <Button variant="ghost" size="icon" aria-label="Move check up" disabled={i === 0} onClick={() => set({ checks: move(step.checks, i, i - 1) })}><ArrowUp /></Button>
                <Button variant="ghost" size="icon" aria-label="Move check down" disabled={i === step.checks.length - 1} onClick={() => set({ checks: move(step.checks, i, i + 1) })}><ArrowDown /></Button>
                <Button variant="ghost" size="icon" aria-label="Delete check" onClick={() => set({ checks: step.checks.filter((_, n) => n !== i) })}><Trash2 /></Button>
              </div>
              <textarea aria-label={`Check ${i + 1} test`} placeholder="Test" rows={2} spellCheck={false} className={`${inputClass} font-mono text-[13px]`} value={c.test} onChange={(e) => setCheck(i, { test: e.target.value })} />
              <input aria-label={`Check ${i + 1} hint`} placeholder="Hint when it isn't right yet" className={`${inputClass} h-9`} value={c.hint} onChange={(e) => setCheck(i, { hint: e.target.value })} />
            </div>
          ))}
        </div>
        <select aria-label="Add a check" className={`${inputClass} mt-3 h-10`} value=""
          onChange={(e) => { const { label, test, hint } = PRESETS[Number(e.target.value)]; set({ checks: [...step.checks, { label, test, hint }] }) }}>
          <option value="" disabled>Add a check…</option>
          {PRESETS.map((p, i) => <option key={p.name} value={i}>{p.name}</option>)}
        </select>
      </section>

      <section className="space-y-3 border-t pt-4">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" className="h-4 w-4 accent-[hsl(var(--primary))]" checked={ownPage} onChange={() => set({ page: ownPage ? {} : { html: "", css: "" } })} />
          Give this step a new page (later steps keep it)
        </label>
        {ownPage ? <PageFields page={step.page} onChange={(page) => set({ page })} /> : null}
        <Area code rows={3} label="Hidden setup code" note="Runs before the learner's code. Usually empty." value={step.setup} onChange={(setup) => set({ setup })} />
      </section>
    </div>
  )
}

export const PageFields = ({ page, onChange }) => (
  <>
    <Area code rows={7} label="Page HTML" note="{{photos 6}} adds photos with ids photo-1 to photo-6. {{html}} is where the learner's HTML goes."
      value={page.html ?? ""} onChange={(html) => onChange({ ...page, html })} />
    <Area code rows={7} label="Page CSS" value={page.css ?? ""} onChange={(css) => onChange({ ...page, css })} />
  </>
)
