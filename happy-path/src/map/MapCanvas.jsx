// One MapLibre map, driven by props. Stays mounted while the screens around it change.
// Free OpenFreeMap styles (day "positron", night "dark"), no key.
import { useEffect, useRef, useState } from 'react'
import maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import { DOWNTOWN } from './places'

const STYLES = {
  day: 'https://tiles.openfreemap.org/styles/positron',
  night: 'https://tiles.openfreemap.org/styles/dark',
}
const EMPTY = { type: 'FeatureCollection', features: [] }
const reduceMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

const routesToGeo = (routes = []) => ({
  type: 'FeatureCollection',
  features: routes.filter((r) => r.coords?.length > 1).map((r) => ({
    type: 'Feature',
    properties: { id: r.id, color: r.color, active: r.active ? 1 : 0 },
    geometry: { type: 'LineString', coordinates: r.coords },
  })),
})

const addLayers = (m) => {
  if (m.getSource('routes')) return
  m.addSource('routes', { type: 'geojson', data: EMPTY })
  m.addSource('walked', { type: 'geojson', data: EMPTY })
  const sort = ['get', 'active']
  m.addLayer({ id: 'routes-casing', type: 'line', source: 'routes', layout: { 'line-cap': 'round', 'line-join': 'round', 'line-sort-key': sort },
    paint: { 'line-color': '#ffffff', 'line-width': ['case', ['==', ['get', 'active'], 1], 11, 8], 'line-opacity': ['case', ['==', ['get', 'active'], 1], 1, 0.9] } })
  m.addLayer({ id: 'routes-line', type: 'line', source: 'routes', layout: { 'line-cap': 'round', 'line-join': 'round', 'line-sort-key': sort },
    paint: { 'line-color': ['get', 'color'], 'line-width': ['case', ['==', ['get', 'active'], 1], 7, 5], 'line-opacity': ['case', ['==', ['get', 'active'], 1], 1, 0.35] } })
  m.addLayer({ id: 'walked-line', type: 'line', source: 'walked', layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: { 'line-color': '#AEAEB2', 'line-width': 7 } })
  // Wide invisible layer so routes are easy to tap
  m.addLayer({ id: 'routes-hit', type: 'line', source: 'routes', paint: { 'line-color': '#000', 'line-width': 24, 'line-opacity': 0 } })
}

export default function MapCanvas({
  theme = 'day', routes, walked, markers = [], camera, interactive = true,
  onRouteClick, onMapClick, onUserMove, ariaLabel = 'Map of downtown San José',
}) {
  const box = useRef(null)
  const map = useRef(null)
  const live = useRef({}) // latest props for event handlers and style reloads
  const mk = useRef(new Map())
  const [ready, setReady] = useState(false)
  live.current = { routes, walked, onRouteClick, onMapClick, onUserMove }

  const pushData = () => {
    const m = map.current
    if (!m?.getSource('routes')) return
    m.getSource('routes').setData(routesToGeo(live.current.routes))
    m.getSource('walked').setData(live.current.walked?.length > 1
      ? { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: live.current.walked } } : EMPTY)
  }

  useEffect(() => {
    const m = new maplibregl.Map({
      container: box.current,
      style: STYLES[theme],
      center: camera?.center || DOWNTOWN,
      zoom: camera?.zoom || 14.6,
      attributionControl: { compact: true },
      dragRotate: false,
      pitchWithRotate: false,
      interactive,
    })
    m.touchZoomRotate?.disableRotation?.()
    m.on('style.load', () => { addLayers(m); pushData(); setReady(true) })
    // Keep the map credit as a small (i) button until tapped
    // The library re-opens the credit when map data loads; keep it collapsed until someone taps (i)
    let creditOpenedByUser = false
    const collapseCredit = () => {
      const el = box.current?.querySelector('.maplibregl-ctrl-attrib')
      if (!el) return
      if (!el.dataset.hpWatched) {
        el.dataset.hpWatched = '1'
        el.querySelector('.maplibregl-ctrl-attrib-button')?.addEventListener('click', () => { creditOpenedByUser = true })
      }
      if (!creditOpenedByUser) el.classList.remove('maplibregl-compact-show')
    }
    m.on('load', collapseCredit)
    m.on('idle', collapseCredit)
    m.on('click', (e) => {
      const hit = m.getLayer('routes-hit') && m.queryRenderedFeatures(e.point, { layers: ['routes-hit'] })[0]
      if (hit) live.current.onRouteClick?.(hit.properties.id)
      else live.current.onMapClick?.()
    })
    m.on('dragstart', () => live.current.onUserMove?.())
    m.on('mouseenter', 'routes-hit', () => { m.getCanvas().style.cursor = 'pointer' })
    m.on('mouseleave', 'routes-hit', () => { m.getCanvas().style.cursor = '' })
    map.current = m
    if (import.meta.env.DEV) window.__hpMap = m // for debugging in the browser console
    const markersMap = mk.current
    return () => {
      markersMap.forEach(({ marker }) => marker.remove())
      markersMap.clear()
      setReady(false)
      m.remove()
      map.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Day / night
  const firstTheme = useRef(theme)
  useEffect(() => {
    if (!map.current || theme === firstTheme.current) return
    firstTheme.current = theme
    map.current.setStyle(STYLES[theme]) // style.load re-adds the route layers
  }, [theme])

  // Route lines
  useEffect(() => { if (ready) pushData() }, [ready, routes, walked]) // eslint-disable-line react-hooks/exhaustive-deps

  // Markers: add, move, restyle, remove by id
  useEffect(() => {
    const m = map.current
    if (!m) return
    const seen = new Set()
    markers.forEach((d) => {
      seen.add(d.id)
      let entry = mk.current.get(d.id)
      if (!entry) {
        const el = document.createElement(d.onClick ? 'button' : 'div')
        el.className = 'hp-marker'
        el.addEventListener('click', (e) => { e.stopPropagation(); entry?.data.onClick?.() })
        const marker = new maplibregl.Marker({ element: el, anchor: d.anchor || 'center', rotationAlignment: d.rotate != null ? 'map' : 'viewport' })
          .setLngLat(d.coord).addTo(m)
        entry = { marker, el, html: null, data: d }
        mk.current.set(d.id, entry)
      }
      entry.data = d
      entry.marker.setLngLat(d.coord)
      if (d.rotate != null) entry.marker.setRotation(d.rotate)
      if (entry.html !== d.html) { entry.el.innerHTML = d.html; entry.html = d.html }
      if (d.label) entry.el.setAttribute('aria-label', d.label)
      entry.el.style.zIndex = d.z ?? 1
    })
    mk.current.forEach((entry, id) => {
      if (!seen.has(id)) { entry.marker.remove(); mk.current.delete(id) }
    })
  }, [markers])

  // Camera moves, keyed so the same request isn't repeated every render
  const lastCam = useRef(null)
  useEffect(() => {
    const m = map.current
    if (!m || !camera || !ready) return
    if (camera.key && camera.key === lastCam.current) return
    lastCam.current = camera.key
    m.resize() // the container may have changed size (sheets and cards animate in)
    const duration = reduceMotion() ? 0 : camera.duration ?? 800
    const padding = { top: 0, bottom: 0, left: 0, right: 0, ...(camera.padding || {}) }
    if (camera.kind === 'fit' && camera.coords?.length) {
      const b = camera.coords.reduce((acc, c) => acc.extend(c), new maplibregl.LngLatBounds(camera.coords[0], camera.coords[0]))
      // Padding left over from the walking camera would add to this padding and stop the fit
      m.setPadding({ top: 0, bottom: 0, left: 0, right: 0 })
      m.fitBounds(b, { padding, duration, maxZoom: camera.maxZoom || 16.5, bearing: 0, pitch: 0 })
    } else if (camera.kind === 'follow') {
      m.easeTo({ center: camera.center, zoom: camera.zoom ?? 17.2, bearing: camera.bearing ?? 0, pitch: camera.pitch ?? 50, padding, duration, easing: (t) => t })
    } else if (camera.center) {
      m.easeTo({ center: camera.center, zoom: camera.zoom ?? m.getZoom(), bearing: 0, pitch: 0, padding, duration })
    }
  }, [camera, ready])

  return <div ref={box} role="region" aria-label={ariaLabel} style={{ position: 'absolute', inset: 0 }} />
}
