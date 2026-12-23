// Walking directions from the free FOSSGIS OSRM foot router (routing.openstreetmap.de).
// Each route style is a real walking route; lively/scenic bend through a point beside the
// direct line. Falls back to a straight line if the router can't be reached.
import { cumulative, distance, nearestOnLine, WALK_SPEED } from './geo'

const ROUTER = 'https://routing.openstreetmap.de/routed-foot/route/v1/driving'

export const ROUTE_STYLES = {
  shortest: { label: 'Shortest', color: '#0A84FF', blurb: 'Most direct way', safety: 'Main streets, fewest turns' },
  lively: { label: 'Lively', color: '#FF9F0A', blurb: 'Busier streets, shops and cafés', safety: 'More people around and lit shopfronts' },
  scenic: { label: 'Scenic', color: '#BF5AF2', blurb: 'Quieter, greener streets', safety: 'Calmer streets. Best in daylight' },
}
export const ROUTE_ORDER = ['shortest', 'lively', 'scenic']

const viaFor = (from, to, type) => {
  if (type === 'shortest') return null
  const mid = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2]
  const k = Math.cos((mid[1] * Math.PI) / 180)
  const dx = (to[0] - from[0]) * k, dy = to[1] - from[1]
  const amt = type === 'scenic' ? 0.28 : -0.28
  return [mid[0] + (-dy * amt) / k, mid[1] + dx * amt]
}

const DIR = (b) => ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'][Math.round((((b % 360) + 360) % 360) / 45) % 8]

const instruction = (s, isLast) => {
  const m = s.maneuver || {}
  const road = s.name ? ` onto ${s.name}` : ''
  const on = s.name ? ` on ${s.name}` : ''
  switch (m.type) {
    case 'depart': return `Head ${DIR(m.bearing_after || 0)}${on}`
    case 'arrive': return isLast ? 'Arrive at your destination' : 'You reached your stop'
    case 'turn':
    case 'end of road':
    case 'fork':
      if (m.modifier === 'straight') return `Continue straight${on}`
      return `Turn ${(m.modifier || '').replace('slight ', 'slightly ').replace('sharp ', 'sharply ')}${road}`
    case 'roundabout':
    case 'rotary': return `Go around the roundabout${road}`
    case 'new name':
    case 'continue': return `Continue${road || on}`
    default: return m.modifier ? `Keep ${m.modifier}${road}` : `Continue${road || on}`
  }
}

const cache = new Map()

// points: [from, ...stops, to]
export const fetchRoute = async (points) => {
  const key = points.map((p) => p.map((n) => n.toFixed(5)).join(',')).join(';')
  if (cache.has(key)) return cache.get(key)
  let route
  try {
    const res = await fetch(`${ROUTER}/${key}?overview=full&geometries=geojson&steps=true`)
    const json = await res.json()
    const r = json?.routes?.[0]
    if (!r) throw new Error('no route')
    const coords = r.geometry.coordinates
    const cum = cumulative(coords)
    const legs = r.legs || []
    const steps = []
    legs.forEach((leg, li) => leg.steps.forEach((s) => {
      const t = s.maneuver?.type
      // Legs meet at bend points and stops; those joins aren't instructions
      if ((t === 'arrive' && li < legs.length - 1) || (t === 'depart' && li > 0)) return
      steps.push({ text: instruction(s, li === legs.length - 1), loc: s.maneuver.location, type: s.maneuver?.type, modifier: s.maneuver?.modifier })
    }))
    steps.forEach((s) => { s.along = nearestOnLine(coords, cum, s.loc).along })
    route = { coords, cum, meters: cum[cum.length - 1], steps, fallback: false }
  } catch {
    const coords = points
    const cum = cumulative(coords)
    route = {
      coords, cum, meters: cum[cum.length - 1], fallback: true,
      steps: [
        { text: 'Head toward your destination', loc: coords[0], along: 0, type: 'depart' },
        { text: 'Arrive at your destination', loc: coords[coords.length - 1], along: cum[cum.length - 1], type: 'arrive' },
      ],
    }
  }
  route.seconds = route.meters / WALK_SPEED
  cache.set(key, route)
  return route
}

// All three styles for a trip, with any added stops kept in travel order
export const fetchRouteSet = async (from, to, stops = []) => {
  const entries = await Promise.all(ROUTE_ORDER.map(async (type) => {
    const via = viaFor(from, to, type)
    const middle = [...(via ? [via] : []), ...stops].sort((a, b) => distance(from, a) - distance(from, b))
    const pts = [from, ...middle, to]
    return [type, { type, ...(await fetchRoute(pts)) }]
  }))
  return Object.fromEntries(entries)
}
