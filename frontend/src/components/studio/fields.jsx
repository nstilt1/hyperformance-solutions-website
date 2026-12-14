"use client"

export const inputClass = "w-full rounded-md border border-input bg-white px-3 py-2 text-sm"

export function Field({ label, note, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium">{label}</span>
      {children}
      {note ? <span className="mt-1 block text-xs text-muted-foreground">{note}</span> : null}
    </label>
  )
}

export const Text = ({ label, note, value, onChange, ...rest }) => (
  <Field label={label} note={note}><input className={`${inputClass} h-10`} value={value} onChange={(e) => onChange(e.target.value)} {...rest} /></Field>
)

export const Area = ({ label, note, value, onChange, rows = 4, code = false }) => (
  <Field label={label} note={note}>
    <textarea className={`${inputClass} ${code ? "font-mono text-[13px]" : ""}`} rows={rows} value={value} spellCheck={!code}
      onChange={(e) => onChange(e.target.value)} />
  </Field>
)

export function Choices({ label, options, value, onChange, empty }) {
  const toggle = (id) => onChange(value.includes(id) ? value.filter((v) => v !== id) : [...value, id])
  return (
    <fieldset>
      <legend className="mb-1 text-sm font-medium">{label}</legend>
      {options.length ? (
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          {options.map(([id, text]) => (
            <label key={id} className="flex items-center gap-2 py-1 text-sm">
              <input type="checkbox" className="h-4 w-4 accent-[hsl(var(--primary))]" checked={value.includes(id)} onChange={() => toggle(id)} /> {text}
            </label>
          ))}
        </div>
      ) : <p className="text-sm text-muted-foreground">{empty}</p>}
    </fieldset>
  )
}
