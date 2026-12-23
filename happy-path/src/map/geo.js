// Small geometry helpers. Coordinates are [lng, lat]; distances are meters.

const R = 6371000
const rad = (d) => (d * Math.PI) / 180

export const distance = (a, b) => {
  const dLat = rad(b[1] - a[1])
  const dLng = rad(b[0] - a[0])
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[1])) * Math.cos(rad(b[1])) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

export const bearing = (a, b) => {
  const y = Math.sin(rad(b[0] - a[0])) * Math.cos(rad(b[1]))
  const x = Math.cos(rad(a[1])) * Math.sin(rad(b[1])) - Math.sin(rad(a[1])) * Math.cos(rad(b[1])) * Math.cos(rad(b[0] - a[0]))
  return (Math.atan2(y, x) * 180) / Math.PI
}

// Cumulative distance at each vertex
export const cumulative = (coords) => {
  const out = [0]
  for (let i = 1; i < coords.length; i++) out.push(out[i - 1] + distance(coords[i - 1], coords[i]))
  return out
}

// Point and heading `meters` along the line (cum = cumulative(coords))
export const pointAt = (coords, cum, meters) => {
  if (coords.length < 2) return { point: coords[0], bearing: 0 }
  const m = Math.max(0, Math.min(meters, cum[cum.length - 1]))
  let i = 1
  while (i < cum.length - 1 && cum[i] < m) i++
  const seg = cum[i] - cum[i - 1] || 1
  const f = (m - cum[i - 1]) / seg
  const a = coords[i - 1], b = coords[i]
  return { point: [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], bearing: bearing(a, b), index: i }
}

// Coordinates from the start up to `meters` along (for the grey "already walked" line)
export const sliceTo = (coords, cum, meters) => {
  const { point, index } = pointAt(coords, cum, meters)
  if (!index) return [coords[0], coords[0]]
  return [...coords.slice(0, index), point]
}

// Nearest position on the line to `p`: { along (m), offset (m from line) }
export const nearestOnLine = (coords, cum, p) => {
  let best = { along: 0, offset: Infinity }
  const k = Math.cos(rad(p[1]))
  for (let i = 1; i < coords.length; i++) {
    const a = coords[i - 1], b = coords[i]
    const ax = (a[0] - p[0]) * k, ay = a[1] - p[1]
    const bx = (b[0] - p[0]) * k, by = b[1] - p[1]
    const dx = bx - ax, dy = by - ay
    const len2 = dx * dx + dy * dy || 1e-12
    const t = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / len2))
    const q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
    const off = distance(q, p)
    if (off < best.offset) best = { along: cum[i - 1] + (cum[i] - cum[i - 1]) * t, offset: off }
  }
  return best
}

// A point `meters` to the side of the line at `along` (positive = left of travel)
export const offsetFrom = (coords, cum, along, meters) => {
  const { point, bearing: b } = pointAt(coords, cum, along)
  const ang = rad(b - 90)
  const dLat = (meters * Math.cos(ang)) / 111320
  const dLng = (meters * Math.sin(ang)) / (111320 * Math.cos(rad(point[1])))
  return [point[0] + dLng, point[1] + dLat]
}

export const formatDistance = (m) => {
  const feet = m * 3.281
  if (feet < 1000) return `${Math.max(10, Math.round(feet / 10) * 10)} ft`
  return `${(m / 1609.34).toFixed(1)} mi`
}

export const formatMinutes = (seconds) => {
  const min = Math.max(1, Math.round(seconds / 60))
  return min < 60 ? `${min} min` : `${Math.floor(min / 60)} h ${min % 60} min`
}

export const WALK_SPEED = 1.3 // m/s, a relaxed stroll
