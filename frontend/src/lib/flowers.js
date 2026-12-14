// Built-in drawings, embedded as data URIs: sandboxed lesson pages can show them
// without a network request ({{flower 1}} to {{flower 6}} in lesson HTML).
const KINDS = [
  { name: "Red flower", hue: 0, petals: 8, length: 96, width: 30 },
  { name: "Orange flower", hue: 28, petals: 6, length: 104, width: 40 },
  { name: "Yellow flower", hue: 50, petals: 10, length: 92, width: 24 },
  { name: "Green flower", hue: 140, petals: 7, length: 100, width: 34 },
  { name: "Blue flower", hue: 215, petals: 9, length: 96, width: 27 },
  { name: "Violet flower", hue: 275, petals: 12, length: 98, width: 20 },
]

function draw({ hue, petals, length, width }) {
  const ring = (reach, l, w, color, turn) => Array.from({ length: petals }, (_, i) =>
    `<ellipse cx="200" cy="${200 - reach}" rx="${w}" ry="${l / 2}" fill="${color}" transform="rotate(${((i + turn) * 360) / petals} 200 200)"/>`).join("")
  const back = (hue + 170) % 360
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">`
    + `<rect width="400" height="400" fill="hsl(${back} 55% 26%)"/><circle cx="200" cy="200" r="185" fill="hsl(${back} 55% 32%)"/>`
    + ring(90, length + 24, width + 4, `hsl(${hue} 80% 46%)`, 0.5) + ring(76, length, width, `hsl(${hue} 90% 62%)`, 0)
    + `<circle cx="200" cy="200" r="38" fill="hsl(${(hue + 45) % 360} 95% 58%)"/><circle cx="200" cy="200" r="22" fill="hsl(${(hue + 30) % 360} 85% 42%)"/></svg>`
}

export const FLOWERS = KINDS.map((kind) => ({ src: `data:image/svg+xml,${encodeURIComponent(draw(kind))}`, alt: kind.name }))
