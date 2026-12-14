import { Marked } from "marked"

// Links to other sites open in a new tab, so learners keep their place.
const marked = new Marked({
  hooks: {
    postprocess: (html) => html.replace(/<a href="https?:/g, (link) => link.replace("<a ", '<a target="_blank" rel="noreferrer" ')),
  },
})

// Lesson text comes from files in this repo (or the author's own studio draft), so it is trusted.
export default function Markdown({ children, className = "" }) {
  return <div className={`lesson-prose ${className}`} dangerouslySetInnerHTML={{ __html: marked.parse(children || "") }} />
}
