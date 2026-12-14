import { Check, Circle, X } from "lucide-react"

export default function CheckList({ checks, state }) {
  const ran = state.status !== "idle"
  return (
    <ul className="space-y-2" aria-live="polite">
      {checks.map((c, i) => {
        const result = ran ? state.checks[i] : null
        const Icon = !result ? Circle : result.pass ? Check : X
        const tone = !result ? "text-muted-foreground" : result.pass ? "text-emerald-700" : "text-red-700"
        return (
          <li key={i} className="flex gap-2.5">
            <Icon className={`mt-1 h-4 w-4 shrink-0 ${tone}`} aria-hidden="true" />
            <div>
              <span className="sr-only">{!result ? "Not checked: " : result.pass ? "Passed: " : "Not yet: "}</span>
              {c.label}
              {result && !result.pass && c.hint ? <p className="text-sm text-muted-foreground">{c.hint}</p> : null}
            </div>
          </li>
        )
      })}
    </ul>
  )
}
