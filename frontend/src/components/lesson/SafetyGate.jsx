"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"

const KEY = "learn:photosensitivity-acknowledged:v1"

/** Holds back lessons marked `warning: photosensitivity` until the learner agrees. */
export default function SafetyGate({ active, children }) {
  const [ok, setOk] = useState(active ? null : true)
  useEffect(() => {
    if (!active) return
    try { setOk(localStorage.getItem(KEY) === "yes") } catch { setOk(false) }
  }, [active])
  if (ok) return children
  if (ok === null) return <div className="min-h-[60vh]" />
  return (
    <main className="mx-auto max-w-xl px-4 py-16 sm:px-6">
      <h1 className="text-3xl font-bold">This lesson uses moving colors</h1>
      <p className="mt-4 leading-relaxed">
        You&apos;ll write code that makes colors change, which can trigger seizures in people with photosensitive
        epilepsy. Changes are slow by default, and the page stops anything it sees jumping quickly, but it can&apos;t
        catch everything.
      </p>
      <p className="mt-3 leading-relaxed">If flashing or shifting colors could affect you, please skip this lesson.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Button className="h-11 px-5" onClick={() => { try { localStorage.setItem(KEY, "yes") } catch { /* this visit only */ } setOk(true) }}>
          I understand, continue
        </Button>
        <Button asChild variant="outline" className="h-11 px-5"><Link href="/">Back to lessons</Link></Button>
      </div>
    </main>
  )
}
