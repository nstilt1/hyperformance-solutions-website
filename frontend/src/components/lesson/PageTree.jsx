"use client"

// The lesson page's HTML, written out. Pointing at a line outlines that element in the page.
import { useMemo } from "react"

const VOID = new Set(["img", "input", "br", "hr"])

/** Flat rows in document order; `index` matches the runtime's highlight index (html, body, then the rest). */
function rowsFor(html) {
  const doc = new DOMParser().parseFromString(`<body>${html}</body>`, "text/html")
  const rows = [{ index: 0, depth: 0, open: "html", attrs: [] }, { index: 1, depth: 1, open: "body", attrs: [] }]
  let index = 2
  const walk = (parent, depth) => {
    for (const el of parent.children) {
      if (el.tagName === "SCRIPT" || el.tagName === "STYLE") { index++; continue }
      const tag = el.tagName.toLowerCase()
      const mine = index++
      const attrs = [...el.attributes].map((a) => [a.name, a.value.startsWith("data:") ? "…" : a.value.length > 28 ? `${a.value.slice(0, 27)}…` : a.value])
      const hasElements = el.children.length > 0
      const simple = !hasElements || el.textContent.trim() !== [...el.children].map((c) => c.textContent).join("").trim()
      rows.push({ index: mine, depth, open: tag, attrs, text: simple ? el.textContent.trim() : null, inline: simple, isVoid: VOID.has(tag) })
      if (simple) { index += el.querySelectorAll("*").length; continue }
      walk(el, depth + 1)
      rows.push({ index: mine, depth, close: tag })
    }
  }
  walk(doc.body, 2)
  rows.push({ index: 1, depth: 1, close: "body" }, { index: 0, depth: 0, close: "html" })
  return rows
}

export default function PageTree({ html, onHighlight }) {
  const rows = useMemo(() => rowsFor(html), [html])
  return (
    <div className="h-full overflow-auto bg-white p-3 font-mono text-[13px] leading-6" onMouseLeave={() => onHighlight(null)}>
      {rows.map((r, i) => (
        <div key={i} onMouseEnter={() => onHighlight({ index: r.index })}
          className="cursor-default rounded px-1 hover:bg-accent" style={{ paddingLeft: `${r.depth * 1.25 + 0.25}rem` }}>
          {r.close ? <Tag>{`</${r.close}>`}</Tag> : (
            <>
              <Tag>{`<${r.open}`}</Tag>
              {r.attrs.map(([name, value]) => (
                <span key={name}> <span className="text-amber-800">{name}</span>=<span className="text-emerald-800">&quot;{value}&quot;</span></span>
              ))}
              <Tag>{">"}</Tag>
              {r.inline && !r.isVoid ? <>{r.text}<Tag>{`</${r.open}>`}</Tag></> : null}
            </>
          )}
        </div>
      ))}
    </div>
  )
}

const Tag = ({ children }) => <span className="font-semibold text-primary">{children}</span>
