// Learner progress, kept in this browser only.
import { useCallback, useEffect, useState } from "react"

const key = (slug) => `learn:progress:v1:${slug}`
const EMPTY = { done: {}, code: {} }

export function readProgress(slug) {
  try { return { ...EMPTY, ...JSON.parse(localStorage.getItem(key(slug))) } } catch { return EMPTY }
}

/** [progress, update, loaded]. `loaded` is false until the browser's copy is read. */
export function useProgress(slug) {
  const [state, setState] = useState(EMPTY)
  const [loaded, setLoaded] = useState(false)
  useEffect(() => { setState(readProgress(slug)); setLoaded(true) }, [slug])
  const update = useCallback((change) => {
    setState((current) => {
      const next = change(current)
      try { localStorage.setItem(key(slug), JSON.stringify(next)) } catch { /* works for this visit */ }
      return next
    })
  }, [slug])
  return [state, update, loaded]
}
