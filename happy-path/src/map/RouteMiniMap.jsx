// Small, non-interactive map of a planned walk (Plan sheet preview). Tap opens it on Explore.
import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { resolvePlace, DEMO_LOCATION } from './places'
import { fetchRoute, ROUTE_STYLES } from './routing'
import { formatDistance, formatMinutes } from './geo'
import { iconSvg } from './icons'

const MapCanvas = lazy(() => import('./MapCanvas'))

export default function RouteMiniMap({ start, end, startCoord, endCoord, height = 170, onOpen }) {
  const [route, setRoute] = useState(null)
  const [pts, setPts] = useState(null)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const mine = !start || /my (current )?location|your location/i.test(start)
      const a = startCoord ? { coord: startCoord } : mine ? DEMO_LOCATION : await resolvePlace(start)
      const b = endCoord ? { coord: endCoord } : await resolvePlace(end || '')
      if (cancelled || !a || !b) return
      setPts([a.coord, b.coord])
      const r = await fetchRoute([a.coord, b.coord])
      if (!cancelled) setRoute(r)
    })()
    return () => { cancelled = true }
  }, [start, end, startCoord?.[0], endCoord?.[0]]) // eslint-disable-line react-hooks/exhaustive-deps

  const color = ROUTE_STYLES.shortest.color
  const routes = useMemo(() => (route ? [{ id: 'plan', coords: route.coords, color, active: true }] : []), [route, color])
  const markers = useMemo(() => (pts ? [
    { id: 'a', coord: pts[0], html: `<div class="hp-start" style="--c:${color}"></div>` },
    { id: 'b', coord: pts[1], anchor: 'bottom', html: `<div class="hp-pin" style="--c:#FF4D9E">${iconSvg('flag', '#fff', 14, 2.2)}</div>` },
  ] : []), [pts, color])
  const camera = useMemo(() => (route ? { kind: 'fit', key: `mini-${route.meters}`, coords: route.coords, padding: { top: 34, bottom: 24, left: 30, right: 30 }, duration: 0 } : null), [route])

  return (
    <button onClick={onOpen} aria-label={`Open the route to ${end} on the map`}
      style={{ position: 'relative', display: 'block', width: '100%', height, borderRadius: 22, overflow: 'hidden', border: 'none', padding: 0, background: '#ECECEC', cursor: onOpen ? 'pointer' : 'default', transform: 'none' }}>
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        <Suspense fallback={null}>
          <MapCanvas theme={window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'night' : 'day'} interactive={false} routes={routes} markers={markers} camera={camera} ariaLabel={`Route to ${end}`} />
        </Suspense>
      </div>
      {route && (
        <span className="glass" style={{ position: 'absolute', left: 10, bottom: 10, borderRadius: 999, padding: '5px 10px', fontSize: 13, fontWeight: 600, color: 'var(--label)' }}>
          {formatMinutes(route.seconds)} walk · {formatDistance(route.meters)}
        </span>
      )}
    </button>
  )
}
