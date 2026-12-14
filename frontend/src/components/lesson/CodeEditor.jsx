"use client"

import { useEffect, useRef } from "react"
import { basicSetup, EditorView } from "codemirror"
import { keymap } from "@codemirror/view"
import { EditorState, Prec } from "@codemirror/state"
import { indentWithTab } from "@codemirror/commands"
import { javascript } from "@codemirror/lang-javascript"
import { html } from "@codemirror/lang-html"
import { css } from "@codemirror/lang-css"

const languages = { js: javascript, html, css }

export default function CodeEditor({ lang, value, onChange, onRun, label }) {
  const box = useRef(null)
  const view = useRef(null)
  const handlers = useRef({})
  handlers.current = { onChange, onRun }

  useEffect(() => {
    const editor = new EditorView({
      parent: box.current,
      state: EditorState.create({
        doc: value,
        extensions: [
          Prec.highest(keymap.of([{ key: "Mod-Enter", run: () => { handlers.current.onRun?.(); return true } }])),
          basicSetup,
          // Tab indents; Escape then Tab leaves the editor (CodeMirror's standard behaviour).
          keymap.of([indentWithTab]),
          (languages[lang] ?? javascript)(),
          EditorView.lineWrapping,
          EditorView.contentAttributes.of({ "aria-label": label }),
          EditorView.updateListener.of((u) => { if (u.docChanged) handlers.current.onChange(u.state.doc.toString()) }),
        ],
      }),
    })
    view.current = editor
    return () => editor.destroy()
    // `value` only seeds the editor; later outside changes go through the effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang, label])

  useEffect(() => {
    const editor = view.current
    if (editor && editor.state.doc.toString() !== value) {
      editor.dispatch({ changes: { from: 0, to: editor.state.doc.length, insert: value } })
    }
  }, [value])

  return <div ref={box} className="h-full min-h-0 overflow-hidden" />
}
