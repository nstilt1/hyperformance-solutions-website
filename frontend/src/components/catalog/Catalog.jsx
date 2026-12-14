"use client"

import { useEffect, useState } from "react"
import { LANGUAGES, LEVELS } from "@/lib/lessons/format"
import LessonCard from "./LessonCard"

export default function Catalog({ lessons }) {
  const [language, setLanguage] = useState("all")
  const titles = Object.fromEntries(lessons.map((l) => [l.slug, l.title]))
  const available = Object.keys(LANGUAGES).filter((id) => lessons.some((l) => l.languages.includes(id)))

  // The filter lives in the URL so a filtered list can be shared.
  useEffect(() => {
    const asked = new URLSearchParams(window.location.search).get("language")
    if (available.includes(asked)) setLanguage(asked)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const choose = (id) => {
    setLanguage(id)
    window.history.replaceState(null, "", id === "all" ? window.location.pathname : `?language=${id}`)
  }
  const shown = lessons.filter((l) => language === "all" || l.languages.includes(language))

  return (
    <div className="mx-auto max-w-[1240px] px-4 pb-20 sm:px-6">
      <div role="group" aria-label="Filter by language" className="flex flex-wrap gap-2 py-6">
        {[["all", "All languages"], ...available.map((id) => [id, LANGUAGES[id].label])].map(([id, label]) => (
          <button key={id} type="button" aria-pressed={language === id} onClick={() => choose(id)}
            className={`h-11 rounded-full border px-5 text-sm font-medium ${language === id ? "border-primary bg-primary text-white" : "bg-white hover:border-primary hover:text-primary"}`}>
            {label}
          </button>
        ))}
      </div>
      {LEVELS.map((level) => {
        const list = shown.filter((l) => l.level === level.id)
        return (
          <section key={level.id} aria-labelledby={`level-${level.id}`} className="grid gap-5 border-t py-8 lg:grid-cols-[220px_minmax(0,1fr)]">
            <div>
              <h2 id={`level-${level.id}`} className="text-2xl font-bold">{level.label}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{level.blurb}</p>
            </div>
            {list.length ? (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {list.map((l) => <LessonCard key={l.slug} lesson={l} titles={titles} />)}
              </div>
            ) : (
              <p className="text-muted-foreground lg:pt-1">
                {language === "all" ? "No lessons here yet." : `No ${LANGUAGES[language].label} lessons here yet.`}
              </p>
            )}
          </section>
        )
      })}
    </div>
  )
}
