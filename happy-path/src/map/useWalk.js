// Progress along a route while walking. Two sources:
//  - demo: moves along the line at walking speed × `speed` (for people not in San José); holds while `paused`
//  - gps:  real location from watchPosition, snapped to the route
import { useEffect, useRef, useState } from 'react'
import { bearing as bearingTo, nearestOnLine, pointAt, sliceTo, WALK_SPEED } from './geo'

export default function useWalk(route, { active, mode, speed = 20, paused = false }) {
  const [along, setAlong] = useState(0)
  const [offRoute, setOffRoute] = useState(false)
  const raf = useRef(0)

  // Reset when a new walk starts
  useEffect(() => { setAlong(0); setOffRoute(false) }, [route, active])

  // Demo: animate along the line
  useEffect(() => {
    if (!active || !route || mode !== 'demo' || paused) return
    let last = performance.now()
    const tick = (now) => {
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      setAlong((a) => Math.min(route.meters, a + WALK_SPEED * speed * dt))
      raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf.current)
  }, [active, route, mode, speed, paused])

  // GPS: follow the real position
  useEffect(() => {
    if (!active || !route || mode !== 'gps' || !navigator.geolocation) return
    const id = navigator.geolocation.watchPosition(
      (pos) => {
        const p = [pos.coords.longitude, pos.coords.latitude]
        const hit = nearestOnLine(route.coords, route.cum, p)
        setOffRoute(hit.offset > 60)
        // Never jump backwards by more than a few meters (GPS jitter)
        setAlong((a) => (hit.along > a - 15 ? Math.max(a, hit.along) : a))
      },
      () => {},
      { enableHighAccuracy: true, maximumAge: 2000, timeout: 15000 }
    )
    return () => navigator.geolocation.clearWatch(id)
  }, [active, route, mode])

  if (!route) return null
  const { point } = pointAt(route.coords, route.cum, along)
  // Face a point a little ahead, so the map turns smoothly instead of snapping at every corner
  const ahead = pointAt(route.coords, route.cum, Math.min(route.meters, along + 25)).point
  const bearing = along >= route.meters - 1 ? pointAt(route.coords, route.cum, along).bearing : bearingTo(point, ahead)
  const remaining = Math.max(0, route.meters - along)
  const nextIndex = route.steps.findIndex((s, i) => i > 0 && s.along > along + 3)
  const next = nextIndex >= 0 ? route.steps[nextIndex] : route.steps[route.steps.length - 1]
  return {
    along,
    position: point,
    bearing,
    walked: sliceTo(route.coords, route.cum, along),
    remaining,
    secondsLeft: remaining / WALK_SPEED,
    next,
    toNext: next ? Math.max(0, next.along - along) : remaining,
    progress: route.meters ? along / route.meters : 1,
    arrived: remaining < 8,
    offRoute,
  }
}
