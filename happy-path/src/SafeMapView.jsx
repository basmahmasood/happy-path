// Explore tab (home): one live map with a sheet that moves through
// home → search → route preview → walking → arrived, like Apple Maps' walking mode.
// Free services only: OpenFreeMap tiles, Photon search, FOSSGIS OSRM foot routing.
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { colors } from './styles/designTokens'
import Sheet, { DETENTS } from './map/Sheet'
import { Icon, iconSvg, stepIcon } from './map/icons'
import { DEMO_LOCATION, DOWNTOWN, STOP_IDEAS, addRecent, curatedMatches, findKnown, getRecents, resolvePlace, searchPlaces } from './map/places'
import { ROUTE_ORDER, ROUTE_STYLES, fetchRouteSet } from './map/routing'
import { distance, formatDistance, formatMinutes, nearestOnLine, offsetFrom, pointAt } from './map/geo'
import useWalk from './map/useWalk'
import HomeSheet from './map/HomeSheet'
import StopMoment from './map/StopMoment'
import { DEFAULT_BUDDY } from './data/avatars'
import Buddy from './crew/Buddy'
import { buddySvg, buddyDataUrl } from './crew/buddySvg'
import { localISO } from './data/walks'
import confettiSvg from '../hp_assets/welcome/confetti.svg'

// The map library is big, so it loads only when the Map tab opens
const MapCanvas = lazy(() => import('./map/MapCanvas'))

const TINT = colors.primary
const LABEL2 = 'var(--label-2)'
const SEP = 'var(--sep)'
// Neighbors walking the same route: crew members, full body
const NEIGHBORS = [9, 3, 5]
const NEIGHBOR_PICS = NEIGHBORS.map(buddyDataUrl)
// On a neighbor walk you joined, the group walks right beside you: [meters behind/ahead, meters to the side]
const GROUP = [[9, -12, 5], [3, -20, -4], [5, 7, -6]]
const groupPin = (id, pose, facing) => `<div class="hp-pin-buddy">${buddySvg(id, { size: 34, pose, facing })}</div>`
const GROUP_PINS = {
  walk: { left: GROUP.map(([id]) => groupPin(id, 'walk', 'left')), right: GROUP.map(([id]) => groupPin(id, 'walk', 'right')) },
  idle: GROUP.map(([id]) => groupPin(id, 'idle', 'left')),
  wave: GROUP.map(([id]) => groupPin(id, 'wave', 'left')),
}
const NEIGHBOR_PINS = NEIGHBORS.map((id, i) => `<div class="hp-pin-buddy">${buddySvg(id, { size: 30, pose: 'walk', facing: i % 2 ? 'left' : 'right' })}</div>`)
// Night map after dark, or whenever the phone is in dark mode
const isNight = () => { const h = new Date().getHours(); return h >= 18 || h < 6 || Boolean(window.matchMedia?.('(prefers-color-scheme: dark)').matches) }
const nearSanJose = (c) => distance(c, DOWNTOWN) < 15000

// ---------- marker HTML ----------
const dotHtml = (heading) => `<div class="hp-me">${heading ? '<div class="hp-me-cone"></div>' : ''}<div class="hp-me-dot"></div></div>`
const pinHtml = (color, kind) => `<div class="hp-pin" style="--c:${color}">${iconSvg(kind || 'flag', '#fff', 16, 2.2)}</div>`
const startHtml = (color) => `<div class="hp-start" style="--c:${color}"></div>`
const stopHtml = (kind, color, added) => `<div class="hp-stop ${added ? 'is-added' : ''}" style="--c:${color}">${iconSvg(kind, added ? '#fff' : color, 18, 2)}</div>`

// ---------- small UI pieces ----------
function GlassButton({ icon, label, onClick, active, size = 44 }) {
  return (
    <button className="glass hp-press" onClick={onClick} aria-label={label} aria-pressed={active}
      style={{ width: size, height: size, borderRadius: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', color: active ? TINT : 'var(--label)', padding: 0 }}>
      <Icon name={icon} size={20} />
    </button>
  )
}

function PlaceRow({ place, from, onClick, last }) {
  return (
    <button onClick={onClick}
      style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', minHeight: 56, background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer', boxShadow: last ? 'none' : `inset 0 -0.5px 0 ${SEP}`, transform: 'none' }}>
      <span style={{ width: 34, height: 34, borderRadius: 999, background: 'rgba(255,77,158,0.12)', color: TINT, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <Icon name={place.kind || 'pin'} size={18} />
      </span>
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ display: 'block', fontSize: 17, color: 'var(--label)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{place.name}</span>
        {place.subtitle && <span style={{ display: 'block', fontSize: 13, color: LABEL2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{place.subtitle}</span>}
      </span>
      {from && place.coord && <span style={{ fontSize: 13, color: LABEL2, flexShrink: 0 }}>{formatDistance(distance(from, place.coord))}</span>}
    </button>
  )
}

function SectionLabel({ children }) {
  return <div style={{ fontSize: 13, fontWeight: 600, color: LABEL2, textTransform: 'uppercase', letterSpacing: 0.2, margin: '16px 0 2px' }}>{children}</div>
}

function PrimaryButton({ children, onClick, disabled, color = TINT, style }) {
  return (
    <button onClick={onClick} disabled={disabled} className="hp-press"
      style={{ width: '100%', height: 50, borderRadius: 999, border: 'none', background: disabled ? 'var(--fill-strong)' : color, color: disabled ? '#AEAEB2' : '#fff', fontSize: 17, fontWeight: 600, cursor: disabled ? 'default' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, ...style }}>
      {children}
    </button>
  )
}

const clock = (secondsFromNow) => new Date(Date.now() + secondsFromNow * 1000).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })

// =====================================================================
export default function SafeMapView({ onSeeAllPlans, customPath, onSaveRoute, userName, avatarId = DEFAULT_BUDDY, upcoming, upcomingCount = 0, onPlan, onWalkPlan, onEditPlan, onEarn, onWalkComplete, tokenBalance = 0, contact }) {
  const [phase, setPhase] = useState('explore') // explore | search | preview | walking | arrived
  const [detent, setDetent] = useState('medium')
  // The character standing on the sheet waves hello, then looks around; tap it to wave again
  const [mascotPose, setMascotPose] = useState('wave')
  const [group, setGroup] = useState(null) // { title } when this is a neighbor walk you joined
  const mascotTimer = useRef(null)
  useEffect(() => { mascotTimer.current = setTimeout(() => setMascotPose('peek'), 2400); return () => clearTimeout(mascotTimer.current) }, [])
  const meWalkHtml = useMemo(() => ({
    left: `<div class="hp-me-buddy">${buddySvg(avatarId, { size: 40, pose: 'walk', facing: 'left' })}</div>`,
    right: `<div class="hp-me-buddy">${buddySvg(avatarId, { size: 40, pose: 'walk', facing: 'right' })}</div>`,
  }), [avatarId])
  // Before and after the walk: standing at the start, waving at the end
  const meStillHtml = useMemo(() => ({
    preview: `<div class="hp-me-buddy">${buddySvg(avatarId, { size: 40, pose: 'idle' })}</div>`,
    arrived: `<div class="hp-me-buddy">${buddySvg(avatarId, { size: 40, pose: 'wave' })}</div>`,
  }), [avatarId])
  const [theme, setTheme] = useState(isNight() ? 'night' : 'day')
  const [camNonce, setCamNonce] = useState(0)

  const [me, setMe] = useState({ coord: DEMO_LOCATION.coord, real: false })
  const [locating, setLocating] = useState(false)
  const [from, setFrom] = useState(null) // null = my location
  const [to, setTo] = useState(null)
  const [searchFor, setSearchFor] = useState('to')
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [searching, setSearching] = useState(false)
  const [searchFailed, setSearchFailed] = useState(false)

  const [routes, setRoutes] = useState(null)
  const [routeError, setRouteError] = useState(false)
  const [selected, setSelected] = useState('shortest')
  const [added, setAdded] = useState([]) // stops added to the route
  const [openStop, setOpenStop] = useState(null)

  const [walkMode, setWalkMode] = useState('demo')
  const [speed, setSpeed] = useState(20)
  const [following, setFollowing] = useState(true)
  const [visited, setVisited] = useState([])
  const [toast, setToast] = useState(null)
  const [sos, setSos] = useState(false)
  const [saved, setSaved] = useState(false)
  const [stopMoment, setStopMoment] = useState(null) // the stop just reached
  const [approachBuzzed, setApproachBuzzed] = useState([])

  const origin = from?.coord || me.coord
  const originName = from?.name || (me.real ? 'My location' : DEMO_LOCATION.name)
  const route = routes?.[selected] || null
  const style = ROUTE_STYLES[selected]

  const showToast = useCallback((text) => {
    setToast(text)
    clearTimeout(showToast.t)
    showToast.t = setTimeout(() => setToast(null), 2600)
  }, [])

  // ---------- coming from Home / Events / Plan ----------
  useEffect(() => {
    if (!customPath) return
    if (customPath.openSearch) { openSearch('to'); return }
    let cancelled = false
    ;(async () => {
      const dest = customPath.endCoord
        ? { name: customPath.endLocation, coord: customPath.endCoord, kind: customPath.endKind || 'pin' }
        : await resolvePlace(customPath.endLocation || '')
      const startText = customPath.startLocation || ''
      const start = customPath.startCoord ? { name: startText, coord: customPath.startCoord, kind: 'pin' }
        : !startText || /your location|my location|current location/i.test(startText) ? null : findKnown(startText) || (await resolvePlace(startText))
      if (cancelled || !dest) return
      setFrom(start)
      setTo(dest)
      setGroup(customPath.group || null)
      setAdded([])
      setSelected('shortest')
      setPhase('preview')
      setDetent('medium')
    })()
    return () => { cancelled = true }
  }, [customPath])

  // ---------- routes ----------
  useEffect(() => {
    if (!to) { setRoutes(null); return }
    let cancelled = false
    setRoutes(null)
    setRouteError(false)
    fetchRouteSet(origin, to.coord, added.map((s) => s.coord))
      .then((set) => { if (!cancelled) { setRoutes(set); setRouteError(Object.values(set).some((r) => r.fallback)) } })
    return () => { cancelled = true }
  }, [to, origin[0], origin[1], added]) // eslint-disable-line react-hooks/exhaustive-deps

  // ---------- search (debounced) ----------
  useEffect(() => {
    if (phase !== 'search') return
    const q = query.trim()
    if (q.length < 2) { setResults([]); setSearching(false); return }
    setSearching(true)
    const t = setTimeout(() => {
      searchPlaces(q, me.coord).then((r) => { setResults(r); setSearchFailed(false); setSearching(false) }).catch(() => { setResults([]); setSearchFailed(true); setSearching(false) })
    }, 300)
    return () => clearTimeout(t)
  }, [query, phase, me.coord])

  // ---------- suggested stops near the selected route ----------
  const ideas = useMemo(() => {
    if (!route || route.coords.length < 2 || route.fallback) return []
    const list = STOP_IDEAS[selected] || []
    return list.map((idea, i) => {
      const existing = added.find((a) => a.id === idea.id)
      if (existing) return existing
      const at = route.meters * ((i + 1) / (list.length + 1))
      return { ...idea, coord: offsetFrom(route.coords, route.cum, at, i % 2 ? -70 : 70) }
    })
  }, [route, selected, added])

  // ---------- walking ----------
  const walk = useWalk(route, { active: phase === 'walking', mode: walkMode, speed, paused: Boolean(stopMoment) && walkMode === 'demo' })

  // Where each added stop sits along the route (meters from the start)
  const stopsAlong = useMemo(() => (route ? added.map((s) => ({ ...s, at: nearestOnLine(route.coords, route.cum, s.coord).along })).sort((a, b) => a.at - b.at) : []), [route, added])
  const nextStop = phase === 'walking' && walk ? stopsAlong.find((s) => !visited.includes(s.id) && s.at > walk.along - 12) : null
  const toNextStop = nextStop && walk ? Math.max(0, nextStop.at - walk.along) : null

  useEffect(() => {
    if (phase !== 'walking' || !walk || !route || stopMoment) return
    // Reached a stop: celebrate, give tokens, then carry on
    const reached = stopsAlong.find((s) => !visited.includes(s.id) && walk.along >= s.at - 12)
    if (reached) {
      setVisited((v) => [...v, reached.id])
      setStopMoment(reached)
      onEarn?.({ label: reached.label, amount: reached.tokens, kind: 'stop' })
      navigator.vibrate?.([30, 60, 30])
      return
    }
    // Coming up: a light buzz once per stop
    if (nextStop && toNextStop <= 120 && !approachBuzzed.includes(nextStop.id)) {
      setApproachBuzzed((b) => [...b, nextStop.id])
      navigator.vibrate?.(15)
    }
    if (walk.arrived) finishWalk()
  }, [walk?.along, phase, stopMoment]) // eslint-disable-line react-hooks/exhaustive-deps

  const finishWalk = () => {
    const stopsDone = added.filter((s) => visited.includes(s.id))
    const tokens = 10 + stopsDone.reduce((n, s) => n + s.tokens, 0)
    onEarn?.({ label: `Walk to ${to?.name}`, amount: 10, kind: 'walk' })
    const step = Math.max(1, Math.ceil(route.coords.length / 40))
    onWalkComplete?.({
      id: `walk-${Date.now()}`, at: Date.now(), date: localISO(new Date()),
      from: originName, to: to?.name, fromCoord: from?.coord || null, toCoord: to?.coord,
      meters: route.meters, seconds: route.seconds, style: selected, color: ROUTE_STYLES[selected]?.color,
      stops: stopsDone.map((s) => ({ label: s.label, kind: s.kind, tokens: s.tokens })), tokens,
      points: route.coords.filter((_, i) => i % step === 0 || i === route.coords.length - 1),
    })
    setPhase('arrived'); setDetent('medium')
  }

  // Hide the tab bar while walking (it lives outside this component)
  useEffect(() => {
    document.body.classList.toggle('hp-walking', phase === 'walking' || phase === 'arrived')
    return () => document.body.classList.remove('hp-walking')
  }, [phase])

  // ---------- actions ----------
  const locateMe = () => {
    if (!navigator.geolocation) { showToast('Location isn’t available here'); return }
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false)
        const c = [pos.coords.longitude, pos.coords.latitude]
        if (nearSanJose(c)) setMe({ coord: c, real: true })
        else { setMe({ coord: DEMO_LOCATION.coord, real: false }); showToast('Outside San José, so using a downtown demo spot') }
        setCamNonce((n) => n + 1)
      },
      () => { setLocating(false); showToast('Location is off, using a downtown demo spot'); setCamNonce((n) => n + 1) },
      { enableHighAccuracy: true, timeout: 8000 }
    )
  }

  const openSearch = (which = 'to') => {
    setSearchFor(which)
    setQuery('')
    setResults([])
    setPhase('search')
    setDetent('tall')
  }

  const choosePlace = (place, which = searchFor) => {
    if (!place.isMe) addRecent({ name: place.name, subtitle: place.subtitle, coord: place.coord, kind: place.kind })
    if (which === 'from') setFrom(place.isMe ? null : place)
    else setTo(place)
    setAdded([])
    setOpenStop(null)
    setPhase('preview')
    setDetent('medium')
  }

  const closeTrip = () => {
    setTo(null); setFrom(null); setGroup(null); setRoutes(null); setAdded([]); setOpenStop(null); setVisited([]); setSaved(false); setStopMoment(null)
    setPhase('explore'); setDetent('medium'); setCamNonce((n) => n + 1)
  }

  const startWalk = () => {
    if (!route) return
    const nearStart = me.real && distance(me.coord, route.coords[0]) < 150
    setWalkMode(nearStart ? 'gps' : 'demo')
    setVisited([])
    setApproachBuzzed([])
    setStopMoment(null)
    setFollowing(true)
    setOpenStop(null)
    setPhase('walking')
  }

  const toggleStop = (idea) => {
    setOpenStop(null)
    setAdded((list) => (list.some((s) => s.id === idea.id) ? list.filter((s) => s.id !== idea.id) : [...list, idea]))
  }

  const shareWalk = async () => {
    const text = phase === 'walking' && walk
      ? `I'm walking to ${to?.name} with Stroll. I should get there around ${clock(walk.secondsLeft)}.`
      : `Walk with me to ${to?.name} on Stroll (${route ? formatMinutes(route.seconds) : ''}).`
    try {
      if (navigator.share) await navigator.share({ title: 'Stroll', text })
      else { await navigator.clipboard.writeText(text); showToast('Copied, ready to paste') }
    } catch { /* share sheet dismissed */ }
  }

  const saveWalk = () => {
    if (!route || saved) return
    onSaveRoute?.({
      name: `${originName} to ${to?.name}`,
      fromName: from ? originName : null,
      fromCoord: from?.coord || null,
      toName: to?.name,
      toCoord: to?.coord,
      color: style.color,
      distance: formatDistance(route.meters),
      duration: formatMinutes(route.seconds),
      safetyScore: 90,
      peopleWalking: 8 + ROUTE_ORDER.indexOf(selected) * 3,
    })
    setSaved(true)
    showToast('Saved to your profile')
  }

  // ---------- map props ----------
  const mapRoutes = useMemo(() => {
    if (!routes) return []
    const types = phase === 'walking' || phase === 'arrived' ? [selected] : ROUTE_ORDER
    return types.map((t) => ({ id: t, coords: routes[t].coords, color: ROUTE_STYLES[t].color, active: t === selected }))
  }, [routes, selected, phase])

  const markers = useMemo(() => {
    const list = []
    const walkingNow = phase === 'walking' && walk
    // Walking: your character walks along the route, facing the way you're heading
    list.push(walkingNow
      ? { id: 'me', coord: walk.position, html: meWalkHtml[((walk.bearing % 360) + 360) % 360 < 180 ? 'right' : 'left'], anchor: 'bottom', z: 5, label: 'You' }
      : phase === 'preview' || phase === 'arrived'
        ? { id: 'me', coord: phase === 'arrived' && to ? to.coord : (from?.coord || me.coord), html: meStillHtml[phase], anchor: 'bottom', z: 5, label: 'You' }
        : { id: 'me', coord: me.coord, html: dotHtml(false), z: 5, label: 'You' })
    // Group walk: neighbors gather with you at the start, walk close beside you, and wave at the end
    if (group && route && (phase === 'preview' || walkingNow || phase === 'arrived')) {
      const facing = walkingNow && ((walk.bearing % 360) + 360) % 360 < 180 ? 'right' : 'left'
      const base = walkingNow ? walk.along : phase === 'arrived' ? route.meters : 0
      GROUP.forEach(([, back, side], i) => {
        // Walking: a few meters around you. Standing at the start or finish (map zoomed out): a small huddle beside you
        const at = Math.max(0, Math.min(route.meters, base + (walkingNow ? back : phase === 'arrived' ? -25 - i * 20 : 25 + i * 20)))
        const coord = offsetFrom(route.coords, route.cum, at, walkingNow ? side : [30, -30, 0][i])
        list.push({ id: `grp-${i}`, coord, html: walkingNow ? GROUP_PINS.walk[facing][i] : GROUP_PINS[phase === 'arrived' ? 'wave' : 'idle'][i], anchor: 'bottom', z: 4, label: 'Neighbor in your group' })
      })
    }
    if (to && (phase === 'preview' || phase === 'walking' || phase === 'arrived')) {
      list.push({ id: 'to', coord: to.coord, html: pinHtml(TINT, !to.kind || to.kind === 'pin' ? 'flag' : to.kind), anchor: 'bottom', z: 4, label: to.name })
      if (from && !walkingNow) list.push({ id: 'from', coord: from.coord, html: startHtml(style.color), z: 3, label: from.name })
    }
    if (phase === 'preview' && route) {
      ideas.forEach((s) => {
        const isAdded = added.some((a) => a.id === s.id)
        list.push({ id: `stop-${s.id}`, coord: s.coord, html: stopHtml(s.kind, style.color, isAdded), z: 2, label: `${s.label}${isAdded ? ', added' : ''}`, onClick: () => setOpenStop(s) })
      })
      ;(group ? [] : [0.3, 0.56, 0.8]).forEach((f, i) => {
        list.push({ id: `nb-${i}`, coord: pointAt(route.coords, route.cum, route.meters * f).point, html: NEIGHBOR_PINS[i], anchor: 'bottom', z: 1, label: 'Neighbor walking' })
      })
    }
    if ((phase === 'walking' || phase === 'arrived') && route) {
      added.forEach((s) => list.push({ id: `stop-${s.id}`, coord: s.coord, html: stopHtml(s.kind, style.color, true), z: 2, label: s.label }))
    }
    return list
  }, [phase, walk?.position?.[0], walk?.position?.[1], walk?.bearing, me, from, to, route, ideas, added, style.color, meWalkHtml, meStillHtml, group, walk?.along]) // eslint-disable-line react-hooks/exhaustive-deps

  const camera = useMemo(() => {
    if (phase === 'walking' && walk && following) {
      return { kind: 'follow', key: `w-${walk.along.toFixed(1)}-${following}`, center: walk.position, bearing: walk.bearing, pitch: 50, zoom: 17.3, padding: { top: 170, bottom: 230 }, duration: walkMode === 'demo' ? 0 : 900 }
    }
    if ((phase === 'preview' || phase === 'arrived') && route) {
      const pts = [...route.coords, ...(phase === 'preview' ? ideas.map((s) => s.coord) : [])]
      return { kind: 'fit', key: `fit-${phase}-${selected}-${route.meters.toFixed(0)}-${ideas.length}-${camNonce}`, coords: pts, padding: { top: 64, bottom: DETENTS.medium + 28, left: 40, right: 72 } }
    }
    if (phase === 'explore') return { kind: 'center', key: `me-${camNonce}-${me.coord.join()}`, center: me.coord, zoom: 15.2, padding: { bottom: 200 } }
    return null
  }, [phase, walk?.along, following, route, ideas, selected, me.coord, camNonce, walkMode]) // eslint-disable-line react-hooks/exhaustive-deps

  // ---------- render ----------
  const recents = getRecents()
  const isAdded = (s) => added.some((a) => a.id === s.id)

  return (
    <div style={{ position: 'relative', height: '100%', width: '100%', overflow: 'hidden', background: theme === 'night' ? '#1C1C1E' : '#ECECEC' }}>
      <Suspense fallback={null}>
        <MapCanvas
          theme={theme}
          routes={mapRoutes}
          walked={phase === 'walking' ? walk?.walked : null}
          markers={markers}
          camera={camera}
          onRouteClick={(id) => phase === 'preview' && setSelected(id)}
          onMapClick={() => { setOpenStop(null); if (phase === 'preview' && detent === 'tall') setDetent('medium') }}
          onUserMove={() => phase === 'walking' && setFollowing(false)}
        />
      </Suspense>

      {/* ---------- floating controls ---------- */}
      {phase !== 'walking' && (
        <div style={{ position: 'absolute', top: 16, right: 16, zIndex: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <GlassButton icon={me.real ? 'locateFill' : 'locate'} label={locating ? 'Finding you' : 'Show my location'} active={me.real} onClick={locateMe} />
          <GlassButton icon={theme === 'night' ? 'sun' : 'moon'} label={theme === 'night' ? 'Day map' : 'Night map'} onClick={() => setTheme((t) => (t === 'night' ? 'day' : 'night'))} />
        </div>
      )}
      {phase === 'explore' && !me.real && (
        <button className="glass hp-press" onClick={locateMe} aria-label="You're at the demo spot, San José State. Use my real location"
          style={{ position: 'absolute', top: 16, left: 52, zIndex: 20, borderRadius: 999, minHeight: 44, padding: '0 14px', border: 'none', fontSize: 13, color: 'var(--label)', display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
          <Icon name="walk" size={15} color={TINT} /> Demo spot · <span style={{ color: colors.textPink, fontWeight: 600 }}>Use my location</span>
        </button>
      )}

      {/* ---------- stop card ---------- */}
      {openStop && phase === 'preview' && (
        <div className="glass" role="dialog" aria-label={openStop.label}
          style={{ position: 'absolute', left: 16, right: 16, top: 16, zIndex: 25, borderRadius: 22, padding: 14, display: 'flex', gap: 12, alignItems: 'center', animation: 'hpDrop .35s cubic-bezier(.2,.9,.25,1.1)' }}>
          <span style={{ width: 44, height: 44, borderRadius: 999, background: style.color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Icon name={openStop.kind} size={22} /></span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 17, fontWeight: 600 }}>{openStop.label}</div>
            <div style={{ fontSize: 13, color: LABEL2 }}>{openStop.description} +{openStop.tokens} tokens</div>
          </div>
          <button onClick={() => toggleStop(openStop)} className="hp-press"
            style={{ height: 36, padding: '0 14px', borderRadius: 999, border: 'none', fontSize: 15, fontWeight: 600, cursor: 'pointer', background: isAdded(openStop) ? 'var(--fill-strong)' : TINT, color: isAdded(openStop) ? 'var(--label)' : '#fff', flexShrink: 0 }}>
            {isAdded(openStop) ? 'Remove' : 'Add stop'}
          </button>
        </div>
      )}

      {/* ---------- walking HUD ---------- */}
      {phase === 'walking' && walk && (
        <>
          <div className="glass" role="status" aria-live="polite"
            style={{ position: 'absolute', top: 14, left: 12, right: 12, zIndex: 25, borderRadius: 24, padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 14 }}>
            <span style={{ width: 50, height: 50, borderRadius: 14, background: style.color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Icon name={stepIcon(walk.next)} size={28} stroke={2.4} />
            </span>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 28, fontWeight: 700, letterSpacing: -0.3, lineHeight: 1.1 }}>{formatDistance(walk.toNext)}</div>
              <div style={{ fontSize: 17, fontWeight: 500, color: 'var(--label)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{walk.next?.text}</div>
            </div>
          </div>
          {walk.offRoute && (
            <div className="glass" style={{ position: 'absolute', top: 106, left: 12, right: 12, zIndex: 25, borderRadius: 999, padding: '8px 14px', fontSize: 15, textAlign: 'center' }}>You’re off the route. Head back to the line.</div>
          )}

          {nextStop && toNextStop <= 120 && !stopMoment && (
            <div className="glass" role="status" aria-live="polite"
              style={{ position: 'absolute', top: walk.offRoute ? 152 : 106, left: 12, right: 68, zIndex: 25, borderRadius: 20, padding: '9px 12px', display: 'flex', alignItems: 'center', gap: 10, animation: 'hpDrop .3s ease-out' }}>
              <span style={{ width: 34, height: 34, borderRadius: 999, background: style.color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Icon name={nextStop.kind} size={18} /></span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 15, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {toNextStop <= 40 ? `${nextStop.label} is just ahead` : `${nextStop.label} · ${formatDistance(toNextStop)} ahead`}
                </div>
                <div style={{ height: 4, borderRadius: 999, background: 'rgba(118,118,128,0.18)', marginTop: 5, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${Math.min(100, (1 - toNextStop / 120) * 100)}%`, background: style.color, borderRadius: 999, transition: 'width 300ms linear' }} />
                </div>
              </div>
              <span style={{ fontSize: 13, fontWeight: 700, color: colors.textPink, flexShrink: 0 }}>+{nextStop.tokens}</span>
            </div>
          )}

          <div style={{ position: 'absolute', right: 12, top: walk.offRoute ? 160 : 112, zIndex: 25, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <GlassButton icon="share" label="Share my walk" onClick={shareWalk} />
            <button className="glass hp-press" onClick={() => setSos(true)} aria-label="Safety options"
              style={{ width: 48, height: 48, borderRadius: 999, background: '#FF3B30', color: '#fff', border: '2px solid var(--card)', boxShadow: '0 4px 14px rgba(255,59,48,0.4)', fontSize: 14, fontWeight: 800, padding: 0, cursor: 'pointer' }}>SOS</button>
            {!following && <GlassButton icon="locateFill" label="Recenter" active onClick={() => setFollowing(true)} />}
          </div>

          <div className="glass" style={{ position: 'absolute', left: 12, right: 12, bottom: 22, zIndex: 25, borderRadius: 30, padding: '14px 14px 14px 20px', display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: -0.2 }}>{clock(walk.secondsLeft)} <span style={{ fontSize: 15, fontWeight: 500, color: LABEL2 }}>arrival</span></div>
              <div style={{ fontSize: 15, color: LABEL2 }}>{formatMinutes(walk.secondsLeft)} · {formatDistance(walk.remaining)}</div>
              {walkMode === 'demo' && (
                <button onClick={() => setSpeed((s) => (s === 20 ? 60 : s === 60 ? 5 : 20))} aria-label="Change demo speed"
                  style={{ marginTop: 6, border: 'none', background: 'var(--fill)', borderRadius: 999, padding: '3px 10px', fontSize: 12, fontWeight: 600, color: 'var(--label)', cursor: 'pointer' }}>
                  Demo walk · {speed}× speed
                </button>
              )}
            </div>
            <button onClick={() => { setPhase('preview'); setDetent('medium') }} className="hp-press"
              style={{ height: 50, padding: '0 22px', borderRadius: 999, border: 'none', background: '#FF3B30', color: '#fff', fontSize: 17, fontWeight: 600, cursor: 'pointer' }}>End</button>
          </div>
          {stopMoment && (
            <StopMoment key={stopMoment.id} stop={stopMoment} color={style.color} destination={to?.name} balance={tokenBalance} buddyId={avatarId}
              onContinue={() => setStopMoment(null)} />
          )}
        </>
      )}

      {/* ---------- SOS sheet ---------- */}
      {sos && (
        <div role="dialog" aria-label="Safety options" onClick={() => setSos(false)} style={{ position: 'absolute', inset: 0, zIndex: 60, background: 'rgba(0,0,0,0.35)', display: 'flex', alignItems: 'flex-end' }}>
          <div onClick={(e) => e.stopPropagation()} style={{ width: '100%', background: 'var(--bg)', borderTopLeftRadius: 38, borderTopRightRadius: 38, padding: '10px 16px 34px', animation: 'hpUp .35s cubic-bezier(.2,.9,.25,1.05)' }}>
            <div style={{ width: 36, height: 5, borderRadius: 3, background: 'var(--label-3)', margin: '0 auto 14px' }} />
            <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>Need help?</div>
            <div style={{ fontSize: 15, color: LABEL2, marginBottom: 16 }}>Your walk keeps going in the background.</div>
            <div style={{ background: 'var(--card)', borderRadius: 14, overflow: 'hidden' }}>
              <a href="tel:911" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '0 16px', minHeight: 52, color: '#FF3B30', fontSize: 17, fontWeight: 600, textDecoration: 'none', boxShadow: `inset 0 -0.5px 0 ${SEP}` }}>
                <Icon name="phone" size={20} /> Call 911
              </a>
              <button onClick={() => { setSos(false); shareWalk() }} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: '0 16px', minHeight: 52, background: 'none', border: 'none', fontSize: 17, color: 'var(--label)', cursor: 'pointer', transform: 'none' }}>
                <Icon name="share" size={20} color={TINT} /> Send my route and arrival time
              </button>
              {contact?.phone && (
                <a href={`sms:${contact.phone.replace(/[^\d+]/g, '')}?&body=${encodeURIComponent(`I'm walking to ${to?.name} with Stroll${walk ? `, arriving around ${clock(walk.secondsLeft)}` : ''}.`)}`}
                  style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '0 16px', minHeight: 52, color: 'var(--label)', fontSize: 17, textDecoration: 'none', boxShadow: `inset 0 0.5px 0 ${SEP}` }}>
                  <Icon name="message" size={20} color={TINT} /> Text {contact.label || 'my contact'} my route
                </a>
              )}
            </div>
            <PrimaryButton onClick={() => setSos(false)} color="#fff" style={{ marginTop: 12, color: 'var(--label)' }}>Cancel</PrimaryButton>
          </div>
        </div>
      )}

      {/* ---------- toast ---------- */}
      {toast && (
        <div role="status" className="glass" style={{ position: 'absolute', left: 16, right: 16, margin: '0 auto', width: 'fit-content', maxWidth: 'calc(100% - 32px)', top: phase === 'walking' ? 112 : 72, zIndex: 70, borderRadius: 999, padding: '9px 16px', fontSize: 15, fontWeight: 500, textAlign: 'center', animation: 'hpDrop .3s ease-out' }}>
          {toast}
        </div>
      )}

      {/* ---------- sheet ---------- */}
      {phase === 'explore' && detent !== 'tall' && (
        <Buddy id={avatarId} pose={mascotPose} size={78} className="hp-mascot"
          label={mascotPose === 'wave' ? 'Your walking buddy waves hello' : ''}
          onClick={() => { setMascotPose('wave'); clearTimeout(mascotTimer.current); mascotTimer.current = setTimeout(() => setMascotPose('peek'), 2400) }}
          style={{ position: 'absolute', right: 18, bottom: DETENTS[detent] - 6, zIndex: 31, cursor: 'pointer', transition: 'bottom 420ms cubic-bezier(.2,.9,.25,1.08)' }} />
      )}

      {phase !== 'walking' && (
        <Sheet detent={detent} onDetent={setDetent} tint={phase === 'explore'}
          label={phase === 'preview' ? 'Route options' : phase === 'arrived' ? 'Walk complete' : phase === 'explore' ? 'Explore' : 'Search places'}>

          {phase === 'explore' && (
            <HomeSheet userName={userName} me={me.coord} upcoming={upcoming} upcomingCount={upcomingCount} onSeeAll={onSeeAllPlans}
              onSearch={() => openSearch('to')}
              onPlan={() => onPlan?.()}
              onWalkPlan={onWalkPlan} onEditPlan={onEditPlan}
              recents={recents} onRecent={(p) => choosePlace(p, 'to')}
              onRoute={({ from: f, to: t }) => { if (!t) return; setFrom(f || null); setTo(t); setAdded([]); setSelected('shortest'); setPhase('preview'); setDetent('medium') }} />
          )}

          {phase === 'search' && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <label style={{ flex: 1, height: 44, borderRadius: 999, background: 'var(--fill)', display: 'flex', alignItems: 'center', gap: 8, padding: '0 14px', color: LABEL2 }}>
                  <Icon name="search" size={18} />
                  <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder={searchFor === 'from' ? 'Start from…' : 'Search places or addresses'}
                    aria-label="Search places" autoComplete="off" autoCorrect="off" spellCheck={false} data-1p-ignore data-lpignore="true" name="hp-place-search" type="search"
                    style={{ flex: 1, border: 'none', background: 'transparent', fontSize: 17, color: 'var(--label)', outline: 'none', minWidth: 0 }} />
                </label>
                <button onClick={() => { if (to) { setPhase('preview'); setDetent('medium') } else { setPhase('explore'); setDetent('small') } }}
                  style={{ border: 'none', background: 'none', color: colors.textPink, fontSize: 17, cursor: 'pointer', padding: 0, transform: 'none' }}>Cancel</button>
              </div>

              {searchFor === 'from' && (
                <PlaceRow place={{ name: 'My location', subtitle: me.real ? 'Where you are now' : 'Demo spot downtown', kind: 'locateFill' }} onClick={() => choosePlace({ isMe: true })} />
              )}

              {(() => {
                const mine = curatedMatches(query).slice(0, query ? 4 : 6)
                return mine.length > 0 && (
                  <>
                    <SectionLabel>{query ? 'Stroll spots' : 'Suggested'}</SectionLabel>
                    {mine.map((p, i) => <PlaceRow key={p.id} place={p} from={me.coord} last={i === mine.length - 1} onClick={() => choosePlace(p)} />)}
                  </>
                )
              })()}

              {!query && recents.length > 0 && (
                <>
                  <SectionLabel>Recent</SectionLabel>
                  {recents.map((p, i) => <PlaceRow key={p.name} place={{ ...p, kind: 'history' }} from={me.coord} last={i === recents.length - 1} onClick={() => choosePlace(p)} />)}
                </>
              )}

              {query.trim().length >= 2 && (
                <>
                  <SectionLabel>Places</SectionLabel>
                  {searching && results.length === 0 && <div style={{ padding: '14px 0', color: LABEL2, fontSize: 15 }}>Searching…</div>}
                  {!searching && results.length === 0 && <div role="status" style={{ padding: '14px 0', color: LABEL2, fontSize: 15 }}>{searchFailed ? 'Can’t search right now. Check your connection, or pick a suggested place.' : 'No places found near San José'}</div>}
                  {results.map((p, i) => <PlaceRow key={p.id} place={p} from={me.coord} last={i === results.length - 1} onClick={() => choosePlace(p)} />)}
                </>
              )}
            </>
          )}

          {phase === 'preview' && to && (
            <>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <h2 style={{ margin: 0, fontSize: 22, fontWeight: 700, letterSpacing: -0.2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{to.name}</h2>
                  <button onClick={() => openSearch('from')} style={{ border: 'none', background: 'none', padding: 0, marginTop: 2, fontSize: 15, color: LABEL2, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, transform: 'none' }}>
                    From <span style={{ color: colors.textPink, fontWeight: 500 }}>{originName}</span>
                  </button>
                </div>
                <button onClick={closeTrip} aria-label="Close route" className="hp-press"
                  style={{ width: 30, height: 30, borderRadius: 999, border: 'none', background: 'var(--fill)', color: LABEL2, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0, cursor: 'pointer', flexShrink: 0 }}>
                  <Icon name="close" size={14} stroke={2.6} />
                </button>
              </div>

              <div role="radiogroup" aria-label="Route style" style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                {ROUTE_ORDER.map((t) => {
                  const r = routes?.[t]
                  const on = t === selected
                  const s = ROUTE_STYLES[t]
                  return (
                    <button key={t} role="radio" aria-checked={on} onClick={() => setSelected(t)} className="hp-press"
                      style={{ flex: 1, minWidth: 0, borderRadius: 16, padding: '10px 10px 9px', textAlign: 'left', cursor: 'pointer', border: 'none', background: on ? `${s.color}1A` : 'var(--fill)', boxShadow: on ? `inset 0 0 0 2px ${s.color}` : 'none' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, fontWeight: 600, color: on ? 'var(--label)' : LABEL2 }}>
                        <span style={{ width: 8, height: 8, borderRadius: 999, background: s.color }} /> {s.label}
                      </div>
                      <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: -0.3, marginTop: 4, color: 'var(--label)' }}>
                        {r ? formatMinutes(r.seconds) : <span className="hp-skeleton" style={{ display: 'inline-block', width: 54, height: 20, borderRadius: 6 }} />}
                      </div>
                      <div style={{ fontSize: 13, color: LABEL2 }}>{r ? formatDistance(r.meters) : '\u00A0'}</div>
                    </button>
                  )
                })}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 12, fontSize: 15, color: LABEL2 }}>
                <span style={{ display: 'flex', flexShrink: 0 }}>
                  {NEIGHBOR_PICS.map((a, i) => <img key={i} src={a} alt="" style={{ width: 20, height: 25, marginLeft: i ? -5 : 0, position: 'relative', zIndex: 3 - i }} />)}
                </span>
                <span>{group ? `Group walk · you’ll stay close together the whole way` : `${8 + ROUTE_ORDER.indexOf(selected) * 3} neighbors walking · ${style.blurb}`}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6, fontSize: 15, color: 'var(--label-strong)' }}>
                <Icon name="shield" size={18} color="#34C759" /> {style.safety}
              </div>

              {routeError && <div style={{ marginTop: 8, fontSize: 13, color: 'var(--warn-text)' }}>Directions are offline, so this is a straight-line estimate.</div>}

              <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
                <PrimaryButton onClick={startWalk} disabled={!route} style={{ flex: 1 }}>
                  <Icon name="walk" size={20} /> {route ? 'Start walking' : 'Finding routes…'}
                </PrimaryButton>
                <PrimaryButton onClick={() => onPlan?.({ from: from || { isMe: true, name: 'My location', coord: me.coord }, to })} color="rgba(255,77,158,0.12)"
                  style={{ width: 'auto', flex: '0 0 auto', padding: '0 18px', color: colors.textPink }}>
                  <Icon name="calendar" size={18} /> Plan
                </PrimaryButton>
              </div>

              {ideas.length > 0 && (
                <>
                  <SectionLabel>Stops along the way</SectionLabel>
                  <div style={{ background: 'var(--card)', borderRadius: 14, padding: '0 14px', boxShadow: '0 0 0 0.5px rgba(0,0,0,0.08)' }}>
                    {ideas.map((s, i) => {
                      const on = isAdded(s)
                      return (
                        <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 12, minHeight: 56, boxShadow: i < ideas.length - 1 ? `inset 0 -0.5px 0 ${SEP}` : 'none' }}>
                          <span style={{ width: 32, height: 32, borderRadius: 999, background: on ? style.color : `${style.color}1F`, color: on ? '#fff' : style.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Icon name={s.kind} size={17} /></span>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: 17 }}>{s.label}</div>
                            <div style={{ fontSize: 13, color: LABEL2 }}>+{s.tokens} tokens</div>
                          </div>
                          <button onClick={() => toggleStop(s)} aria-label={on ? `Remove ${s.label}` : `Add ${s.label}`} className="hp-press"
                            style={{ width: 32, height: 32, borderRadius: 999, border: 'none', background: on ? style.color : 'var(--fill)', color: on ? '#fff' : 'var(--label)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0, cursor: 'pointer' }}>
                            <Icon name={on ? 'check' : 'plus'} size={16} stroke={2.6} />
                          </button>
                        </div>
                      )
                    })}
                  </div>
                </>
              )}
            </>
          )}

          {phase === 'arrived' && route && (
            <div style={{ textAlign: 'center' }}>
              {/* Your character waves from the middle of the confetti */}
              <div style={{ position: 'relative', width: 130, height: 110, margin: '-6px auto 0' }}>
                <img src={confettiSvg} alt="" style={{ position: 'absolute', inset: 0, width: 130, height: 110, animation: 'hpPop .6s cubic-bezier(.2,.9,.25,1.3)' }} />
                <Buddy id={avatarId} pose="wave" size={70} style={{ position: 'absolute', left: 30, top: 14 }} />
              </div>
              <h2 style={{ margin: '2px 0 2px', fontSize: 28, fontWeight: 700, letterSpacing: -0.3 }}>You made it!</h2>
              <div style={{ fontSize: 15, color: LABEL2 }}>{originName} to {to?.name}</div>
              <div style={{ display: 'flex', background: 'var(--card)', borderRadius: 18, marginTop: 14, boxShadow: '0 0 0 0.5px rgba(0,0,0,0.08)' }}>
                {[
                  [formatMinutes(route.seconds), 'walk'],
                  [formatDistance(route.meters), 'distance'],
                  [`${visited.length}`, visited.length === 1 ? 'stop' : 'stops'],
                  [`+${10 + added.filter((s) => visited.includes(s.id)).reduce((n, s) => n + s.tokens, 0)}`, 'tokens'],
                ].map(([v, l], i) => (
                  <div key={l} style={{ flex: 1, padding: '12px 4px', boxShadow: i ? `inset 0.5px 0 0 ${SEP}` : 'none' }}>
                    <div style={{ fontSize: 20, fontWeight: 700 }}>{v}</div>
                    <div style={{ fontSize: 12, color: LABEL2 }}>{l}</div>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
                <PrimaryButton onClick={saveWalk} color={saved ? 'var(--fill-strong)' : 'rgba(255,77,158,0.12)'} style={{ color: saved ? '#8E8E93' : colors.textPink }}>
                  <Icon name={saved ? 'check' : 'plus'} size={18} /> {saved ? 'Saved' : 'Save walk'}
                </PrimaryButton>
                <PrimaryButton onClick={shareWalk} color="var(--fill)" style={{ color: 'var(--label)' }}>
                  <Icon name="share" size={18} /> Share
                </PrimaryButton>
              </div>
              <PrimaryButton onClick={closeTrip} style={{ marginTop: 10 }}>Done</PrimaryButton>
            </div>
          )}
        </Sheet>
      )}
    </div>
  )
}
