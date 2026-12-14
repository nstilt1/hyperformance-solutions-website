"use client"

import { useEffect, useState } from "react"
import { FALLBACK_PHOTOS, searchPhotos } from "@/lib/openverse"

/**
 * Photos for a search. Openverse can take 10+ seconds, so the built-in drawings
 * (or the last search's photos) stay up until new ones arrive.
 * A null query means it is still being decided.
 */
export default function usePhotos(query) {
  const [state, setState] = useState({ photos: FALLBACK_PHOTOS, status: "" })
  useEffect(() => {
    if (query === null) return
    if (!query) { setState({ photos: FALLBACK_PHOTOS, status: "" }); return }
    let stale = false
    setState((s) => ({ ...s, status: `Looking for photos of "${query}" on Openverse…` }))
    searchPhotos(query).then(
      (photos) => { if (!stale) setState({ photos, status: "" }) },
      (e) => {
        const problem = e.name === "TimeoutError" || e.name === "TypeError" ? "Couldn't reach Openverse." : e.message
        if (!stale) setState((s) => ({ ...s, status: `${problem} You can keep going with these pictures.` }))
      },
    )
    return () => { stale = true }
  }, [query])
  return state
}
