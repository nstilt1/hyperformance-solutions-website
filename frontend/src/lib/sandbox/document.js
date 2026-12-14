// Builds the HTML document that runs inside the sandboxed lesson iframe.
import { FLOWERS } from "../flowers.js"
import { prepareJs } from "./prepare.js"
import { RUNTIME } from "./runtime.js"

const escapeAttr = (s) =>
  String(s ?? "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;")

/** {{photos 6}} becomes <img id="photo-1"> to <img id="photo-6">; {{html}} becomes the learner's HTML. */
export function buildBody(page, files, photos = []) {
  const own = files.html ?? ""
  let html = page.html || ""
  html = html.includes("{{html}}") ? html.replace("{{html}}", () => own) : own ? `${html}\n${own}` : html
  html = html.replace(/\{\{flower ([1-6])\}\}/g, (_, n) => FLOWERS[n - 1].src)
  return html.replace(/([ \t]*)\{\{photos (\d+)\}\}/g, (_, indent, count) =>
    photos.slice(0, Number(count)).map((p, i) =>
      `${indent}<img id="photo-${i + 1}" src="${escapeAttr(p.src)}" alt="${escapeAttr(p.alt)}">`).join("\n"))
}

const BASE_CSS = `
[data-lesson-highlight]{outline:4px solid #9333ea !important;outline-offset:-4px}
html[data-lesson-highlight],body[data-lesson-highlight]{outline-offset:-6px}`

let counter = 0

/**
 * Returns { id, html } or { error } when the JavaScript can't be parsed.
 * `run: false` shows the page without running learner code or checks.
 */
export function buildRun({ page = {}, files = {}, setup = "", checks = [], photos = [], inputs = {}, run = true, maxMs = 10000 }) {
  const js = prepareJs(run ? files.js ?? "" : "")
  if (js.error) return { error: js.error }
  const id = `run-${++counter}-${Math.random().toString(36).slice(2, 8)}`
  const config = {
    id, maxMs, setup, inputs, code: js.code, names: js.names,
    plain: [js.plain, files.css ?? "", files.html ?? ""].join("\n"),
    checks: run ? checks.map((c) => c.test) : [],
  }
  // "<" is escaped so learner text can't close the inline script.
  const json = JSON.stringify(config).replace(/</g, "\\u003c").replace(/[\u2028\u2029]/g, "")
  const safeCss = (css) => String(css || "").replace(/<\/style/gi, "")
  const csp = [
    "default-src 'none'", "script-src 'unsafe-inline' 'unsafe-eval'", "style-src 'unsafe-inline'",
    "img-src https: data:",
  ].join("; ")
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${csp}">
<style>${BASE_CSS}</style><style>${safeCss(page.css)}</style><style>${safeCss(files.css)}</style>
<script>window.__lesson=${json}</script><script>${RUNTIME}</script></head>
<body>
${buildBody(page, files, photos)}
</body></html>`
  return { id, html }
}

/** Runs code once in a throwaway iframe and resolves with the check results (used by the studio). */
export function testRun(options) {
  const built = buildRun(options)
  if (built.error) return Promise.resolve({ error: built.error.message, results: options.checks.map(() => ({ pass: false })) })
  return new Promise((resolve) => {
    const frame = document.createElement("iframe")
    frame.setAttribute("sandbox", "allow-scripts")
    frame.title = "Lesson test"
    // On screen and full size: browsers slow down timers in hidden frames.
    frame.style.cssText = "position:fixed;right:16px;bottom:16px;width:420px;height:300px;z-index:50;background:#fff;border:2px solid #9333ea;border-radius:8px"
    const results = options.checks.map(() => ({ pass: false }))
    let error = null
    const finish = () => { clearTimeout(limit); window.removeEventListener("message", onMessage); frame.remove(); resolve({ error, results }) }
    const onMessage = (e) => {
      if (e.source !== frame.contentWindow || e.data?.lessonRun !== built.id) return
      if (e.data.type === "check") results[e.data.index] = e.data
      if (e.data.type === "error") error = e.data.message
      if (e.data.type === "done") finish()
    }
    const limit = setTimeout(() => { error ??= "The step never finished"; finish() }, 40000)
    window.addEventListener("message", onMessage)
    frame.srcdoc = built.html
    document.body.append(frame)
    if (!options.checks.length) finish()
  })
}
