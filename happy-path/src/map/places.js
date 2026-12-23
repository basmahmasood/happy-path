// Places Stroll knows about, plus free address search (Photon by Komoot, no key).
// Coordinates are [lng, lat].

export const DOWNTOWN = [-121.8893, 37.3338]
// Used as "you" when real location is off or the person isn't in San José (portfolio demo)
export const DEMO_LOCATION = { name: 'San José State University', coord: [-121.8811, 37.3352] }

// Curated spots, shown first in search. kind picks the icon.
export const CURATED = [
  { id: 'tech', name: 'Tech Museum', subtitle: 'The Tech Interactive · S Market St', coord: [-121.8901, 37.3315], kind: 'museum', aliases: ['tech interactive', '201 s market st'] },
  { id: 'italy', name: 'Little Italy', subtitle: 'W St John St', coord: [-121.8960, 37.3384], kind: 'food' },
  { id: 'mlk', name: 'MLK Library', subtitle: 'Martin Luther King Jr. Library', coord: [-121.8850, 37.3355], kind: 'library', aliases: ['martin luther king jr. library', 'library'] },
  { id: 'sjsu', name: 'San Jose State University', subtitle: 'SJSU campus', coord: [-121.8811, 37.3352], kind: 'school', aliases: ['sjsu'] },
  { id: 'plaza', name: 'Plaza de César Chávez', subtitle: 'Downtown park', coord: [-121.8897, 37.3331], kind: 'park', aliases: ['plaza de cesar chavez', 'san jose downtown', 'downtown san jose', 'my current location', 'your location', 'my location'] },
  { id: 'south-market', name: 'South Market Street', subtitle: 'Downtown', coord: [-121.8907, 37.3337], kind: 'street' },
  { id: 'river', name: 'Guadalupe River Park', subtitle: 'Riverside trail', coord: [-121.8989, 37.3317], kind: 'park', aliases: ['riverside park'] },
  { id: 'sanpedro', name: 'San Pedro Square Market', subtitle: 'Food hall · 87 N San Pedro St', coord: [-121.8945, 37.3365], kind: 'food', aliases: ['downtown market street', 'farmers market'] },
  { id: 'sjma', name: 'San Jose Museum of Art', subtitle: '110 S Market St', coord: [-121.8899, 37.3333], kind: 'museum', aliases: ['san jose museum', '110 s market st', 'art workshop'] },
  { id: 'improv', name: 'San Jose Improv', subtitle: 'Comedy club · 62 S 2nd St', coord: [-121.8888, 37.3349], kind: 'theater', aliases: ['comedy night'] },
  { id: 'cityhall', name: 'City Hall', subtitle: 'Civic Center · E Santa Clara St', coord: [-121.8855, 37.3375], kind: 'landmark', aliases: ['civic center'] },
  { id: 'rose', name: 'Heritage Rose Garden', subtitle: 'Guadalupe Gardens', coord: [-121.9076, 37.3459], kind: 'park', aliases: ['botanical garden'] },
  { id: 'diridon', name: 'Diridon Station', subtitle: 'Caltrain · VTA · 65 Cahill St', coord: [-121.9026, 37.3297], kind: 'landmark', aliases: ['diridon', 'san jose diridon', 'caltrain station', '65 cahill st'] },
  { id: 'sofa', name: 'SoFA District', subtitle: 'S 1st St arts district', coord: [-121.8860, 37.3290], kind: 'art', aliases: ['young-hoff', 'young hoff'] },
]

// Event venues by street address (events in App.jsx carry an address string)
const ADDRESSES = [
  { match: '635 phelan ave', name: 'History Park', coord: [-121.8586, 37.3197] },
  { match: '194 s market st', name: '194 S Market St', coord: [-121.8897, 37.3320] },
  { match: '390 saratoga ave', name: '390 Saratoga Ave', coord: [-121.9475, 37.3220] },
  { match: '100 n 27th st', name: '100 N 27th St', coord: [-121.8629, 37.3466] },
  { match: '255 almaden blvd', name: '255 Almaden Blvd', coord: [-121.8925, 37.3313] },
  { match: '42 w santa clara st', name: '42 W Santa Clara St', coord: [-121.8908, 37.3356] },
  { match: '344 tully rd', name: '344 Tully Rd', coord: [-121.8640, 37.3050] },
  { match: '1501 technology dr', name: '1501 Technology Dr', coord: [-121.9187, 37.3757] },
]

const norm = (s) => (s || '').toLowerCase().replace(/[.,]/g, ' ').replace(/\s+/g, ' ').trim()

// Find a known place by name, alias or address. Returns { name, subtitle, coord, kind } or null.
export const findKnown = (text) => {
  const q = norm(text)
  if (!q) return null
  for (const p of CURATED) {
    const keys = [p.name, ...(p.aliases || [])].map(norm)
    if (keys.some((k) => k === q || q.includes(k) || (q.length > 3 && k.includes(q)))) return p
  }
  const a = ADDRESSES.find((x) => q.includes(norm(x.match)))
  if (a) return { id: a.match, name: a.name, subtitle: text, coord: a.coord, kind: 'pin' }
  return null
}

// Resolve any text to a place: known first, then Photon
export const resolvePlace = async (text) => findKnown(text) || (await searchPlaces(text))[0] || null

const PHOTON = 'https://photon.komoot.io/api/'
const BBOX = '-122.10,37.20,-121.70,37.48' // San José area
const kindFor = (v = '', k = '') => {
  if (/museum|gallery|arts_centre/.test(v)) return 'museum'
  if (/cafe|restaurant|fast_food|bar|pub|food|bakery|ice_cream/.test(v)) return 'food'
  if (/park|garden|playground|nature_reserve/.test(v)) return 'park'
  if (/library/.test(v)) return 'library'
  if (/university|college|school/.test(v)) return 'school'
  if (/theatre|cinema/.test(v)) return 'theater'
  if (k === 'highway') return 'street'
  return 'pin'
}

let lastController = null
export const searchPlaces = async (text, near = DOWNTOWN) => {
  const q = text.trim()
  if (q.length < 2) return []
  lastController?.abort()
  lastController = new AbortController()
  try {
    const url = `${PHOTON}?q=${encodeURIComponent(q)}&lat=${near[1]}&lon=${near[0]}&limit=8&bbox=${BBOX}&lang=en`
    const res = await fetch(url, { signal: lastController.signal })
    const json = await res.json()
    const seen = new Set()
    return (json.features || []).map((f) => {
      const p = f.properties || {}
      const street = [p.housenumber, p.street].filter(Boolean).join(' ')
      const name = p.name || street || p.city
      return {
        id: `osm-${p.osm_type}${p.osm_id}`,
        name,
        subtitle: [p.name ? street : '', p.locality || p.district || p.city].filter(Boolean).join(' · '),
        coord: f.geometry.coordinates,
        kind: kindFor(p.osm_value, p.osm_key),
      }
    }).filter((r) => r.name && !seen.has(r.name + r.subtitle) && seen.add(r.name + r.subtitle))
  } catch (e) {
    if (e.name === 'AbortError') throw e
    return []
  }
}

export const curatedMatches = (text) => {
  const q = norm(text)
  if (!q) return CURATED.slice(0, 6)
  return CURATED.filter((p) => [p.name, p.subtitle, ...(p.aliases || [])].some((k) => norm(k).includes(q)))
}

// Recent searches (localStorage)
const RECENTS = 'hp_recent_places'
export const getRecents = () => {
  try { return JSON.parse(localStorage.getItem(RECENTS)) || [] } catch { return [] }
}
export const addRecent = (place) => {
  try {
    const list = [place, ...getRecents().filter((p) => p.name !== place.name)].slice(0, 5)
    localStorage.setItem(RECENTS, JSON.stringify(list))
  } catch {}
}

// Suggested stops for each route style; placed near the route, "Add stop" routes through them.
export const STOP_IDEAS = {
  shortest: [
    { id: 'coffee', label: 'Coffee stop', kind: 'food', description: 'A quick coffee on the way.', tokens: 8 },
    { id: 'boba', label: 'Boba stop', kind: 'food', description: 'A boba shop just off your route.', tokens: 10 },
  ],
  lively: [
    { id: 'shop', label: 'Local shop', kind: 'shop', description: 'A small local shop worth a look.', tokens: 10 },
    { id: 'mural', label: 'Mural', kind: 'art', description: 'A colorful mural around the corner.', tokens: 12 },
    { id: 'icecream', label: 'Ice cream', kind: 'food', description: 'A sweet stop near your walk.', tokens: 8 },
  ],
  scenic: [
    { id: 'garden', label: 'Pocket garden', kind: 'park', description: 'A quiet green corner to pause.', tokens: 10 },
    { id: 'museum', label: 'Museum', kind: 'museum', description: 'A cultural landmark near your route.', tokens: 15 },
    { id: 'viewpoint', label: 'Shady bench', kind: 'park', description: 'A shady spot with a view.', tokens: 10 },
  ],
}
