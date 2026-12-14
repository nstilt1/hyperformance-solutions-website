// Openly licensed photos for lesson pages, from the Openverse API (called from
// the learner's browser; no key needed). Falls back to built-in drawings.

import { FLOWERS } from "./flowers.js"

export const FALLBACK_PHOTOS = FLOWERS

const API = "https://api.openverse.org/v1/images/"

export function licenseLabel({ license = "", license_version: version }) {
  if (license === "cc0") return "CC0"
  if (license === "pdm") return "Public domain"
  return `CC ${license.toUpperCase()}${version ? ` ${version}` : ""}`
}

// Photos are embedded in the lesson page as data, so each Run doesn't download
// them again and the sandbox needs no network access.
async function embed(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(15000) })
  const blob = await res.blob()
  if (!res.ok || !blob.type.startsWith("image/")) throw new Error("Not a photo")
  const bitmap = await createImageBitmap(blob)
  const scale = Math.min(1, 400 / bitmap.width)
  const canvas = document.createElement("canvas")
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  return canvas.toDataURL("image/jpeg", 0.82)
}

/** Resolves with exactly `count` photos whose thumbnails load, or throws. */
export async function searchPhotos(query, count = 6) {
  const key = `learn:photos:v2:${query.toLowerCase()}:${count}`
  try {
    const saved = JSON.parse(sessionStorage.getItem(key))
    if (saved) return saved
  } catch { /* storage off or damaged: search again */ }

  // Only licences that allow changing the photo. Openverse hides mature results by default.
  const params = new URLSearchParams({ q: query, license: "by,cc0,pdm", page_size: String(Math.min(count * 2, 20)) })
  const res = await fetch(`${API}?${params}`, { signal: AbortSignal.timeout(30000) })
  if (res.status === 429) throw new Error("Openverse is getting too many searches right now.")
  if (!res.ok) throw new Error("Openverse isn't answering right now.")
  const { results = [] } = await res.json()

  // Some thumbnails are broken or slow, so keep the first ones that load.
  const photos = await new Promise((resolve) => {
    const good = []
    let left = results.length
    if (!left) resolve(good)
    for (const r of results) {
      embed(r.thumbnail).then((src) => good.push({
        src,
        alt: r.title || "Untitled",
        credit: { title: r.title || "Untitled", creator: r.creator || "", url: r.foreign_landing_url, license: licenseLabel(r), licenseUrl: r.license_url },
      })).catch(() => {}).finally(() => { if (--left === 0 || good.length >= count) resolve(good.slice(0, count)) })
    }
  })
  if (photos.length < count) throw new Error(`Openverse didn't have enough photos of "${query}".`)
  try { sessionStorage.setItem(key, JSON.stringify(photos)) } catch { /* fine without a cache */ }
  return photos
}
