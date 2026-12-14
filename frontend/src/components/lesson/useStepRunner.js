"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { buildRun } from "@/lib/sandbox/document"

const IDLE = { status: "idle", error: null, notice: null, vars: [], logs: [], checks: [] }

/**
 * Owns the sandboxed iframe for one step.
 * run(files) runs the learner's code and checks; show(files) only draws the page.
 */
export default function useStepRunner({ step, photos, onFinish }) {
  const frameRef = useRef(null)
  const [frame, setFrame] = useState(null)
  const [state, setState] = useState(IDLE)
  const current = useRef(null)
  const inputs = useRef({})
  const finish = useRef(onFinish)
  finish.current = onFinish

  const start = useCallback((files, run) => {
    const built = buildRun({
      page: step.page, setup: step.setup, checks: step.checks, files, photos, run, inputs: inputs.current,
    })
    if (built.error) {
      setState({ ...IDLE, status: "done", error: built.error, checks: step.checks.map(() => ({ pass: false })) })
      return
    }
    current.current = { id: built.id, results: step.checks.map(() => null) }
    setFrame(built)
    setState({ ...IDLE, status: run ? "running" : "idle" })
  }, [step, photos])

  useEffect(() => {
    const onMessage = (e) => {
      const { data } = e
      if (!frameRef.current || e.source !== frameRef.current.contentWindow || data?.lessonRun !== current.current?.id) return
      const run = current.current
      if (data.type === "vars") setState((s) => ({ ...s, vars: data.vars }))
      if (data.type === "input") inputs.current = { ...inputs.current, [String(data.id)]: String(data.value) }
      if (data.type === "log") setState((s) => ({ ...s, logs: [...s.logs.slice(-49), String(data.text)] }))
      if (data.type === "notice") setState((s) => ({ ...s, notice: data.text }))
      if (data.type === "error") setState((s) => (s.error ? s : { ...s, error: { message: data.message, line: data.line } }))
      if (data.type === "check") {
        run.results[data.index] = { pass: data.pass, problem: data.problem }
        setState((s) => ({ ...s, checks: [...run.results] }))
      }
      if (data.type === "done") {
        setState((s) => ({ ...s, status: "done" }))
        if (run.results.length) finish.current?.(run.results.every((r) => r?.pass))
      }
    }
    window.addEventListener("message", onMessage)
    return () => window.removeEventListener("message", onMessage)
  }, [])

  const highlight = useCallback((target) => {
    frameRef.current?.contentWindow?.postMessage({ highlight: target }, "*")
  }, [])

  const run = useCallback((files) => start(files, true), [start])
  const show = useCallback((files) => start(files, false), [start])
  const forgetInputs = useCallback(() => { inputs.current = {} }, [])
  return { frame, frameRef, state, run, show, highlight, forgetInputs }
}
