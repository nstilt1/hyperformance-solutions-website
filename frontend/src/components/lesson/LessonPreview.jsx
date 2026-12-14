"use client"

// Runs a lesson's ```html preview block in a sandboxed iframe.
import { useEffect, useState } from "react"
import { buildRun } from "@/lib/sandbox/document"

export default function LessonPreview({ html, title, className = "" }) {
  const [doc, setDoc] = useState(null)
  useEffect(() => {
    setDoc(buildRun({ page: { html }, run: false }).html)
  }, [html])
  return (
    <div className={`relative overflow-hidden bg-accent ${className}`}>
      {doc ? <iframe title={`Preview of ${title}`} sandbox="allow-scripts" loading="lazy" srcDoc={doc} className="absolute inset-0 h-full w-full" /> : null}
    </div>
  )
}
