// Community: events and neighbor walks in one feed, sorted by when they happen.
// List or Map. Events: Walk there / Plan. Walks: Join (opens the Plan sheet). Hearts save to You.
import { lazy, Suspense, useMemo, useState } from 'react'
import { Icon, iconSvg } from '../map/icons'
import { findKnown, DOWNTOWN } from '../map/places'
import { events, kindFor, eventPhoto, eventPhotos, placePhoto, PHOTO_POOL, eventDate, today0 } from '../data/events'
import { walks, FACES, nextWalkSlot, localISO } from '../data/walks'
import { Button, Chip, Facepile, HeartButton, LABEL2, SegmentedControl, TINT, TINT_TEXT, whenLabel } from '../ui/kit'

const MapCanvas = lazy(() => import('../map/MapCanvas'))

// ---------- dates ----------
const isWeekendSoon = (d) => { const diff = (d - today0()) / 86400000; return diff >= 0 && diff < 7 && (d.getDay() === 0 || d.getDay() === 6) }

// Spread items that share a venue so every pin stays tappable
const fanOut = (items) => {
  const seen = {}
  return items.map((it) => {
    const key = it.coord.join()
    const n = (seen[key] = (seen[key] || 0) + 1) - 1
    const r = n ? 0.00024 * Math.ceil(n / 3) : 0
    return { ...it, pin: [it.coord[0] + r * Math.cos(n * 2.1), it.coord[1] + r * Math.sin(n * 2.1)] }
  })
}

const FILTERS = ['All', 'Events', 'Neighbor walks', 'Today', 'This weekend', 'Free']

// ---------- cards ----------
// Who it's from, shown as a small line under the photo (photos stay clean): a neighbor's walk, your own walk, or a public event
const sourceBadge = (it) => it.kind === 'event'
  ? { icon: 'globe', text: `Public event · ${it.data.source || 'near you'}` }
  : it.mine ? { face: it.data.avatar, text: 'Your walk' } : { face: it.data.avatar, text: `Neighbor walk · @${it.data.host}` }

function Badge({ it, style }) {
  const b = sourceBadge(it)
  const ev = it.kind === 'event'
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 500, color: LABEL2, minWidth: 0, ...style }}>
      {b.face ? <img src={b.face} alt="" style={{ width: 18, height: 18, borderRadius: 999, background: 'var(--fill)', flexShrink: 0 }} /> : <Icon name={b.icon} size={15} color={TINT} />}
      <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{b.text}</span>
      {ev && it.data.price && (
        <span style={{ marginLeft: 'auto', flexShrink: 0, borderRadius: 999, padding: '1px 8px', fontSize: 13, fontWeight: 600, background: it.free ? 'rgba(52,199,89,0.16)' : 'var(--fill)', color: it.free ? 'var(--green-text)' : 'var(--label)' }}>{it.data.price}</span>
      )}
    </div>
  )
}

// Tap a card and it flips over to show the details and the event link; tap again to flip back.
const hidden = (on) => (on ? { 'aria-hidden': true, inert: '' } : {})

function FeedCard({ it, saved, onSave, actions }) {
  const [flipped, setFlipped] = useState(false)
  const flip = (e) => { if (e.target.closest('button, a')) return; setFlipped((f) => !f) }
  const ev = it.kind === 'event'
  const d = it.data
  const face = { position: 'absolute', inset: 0, backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', borderRadius: 22, overflow: 'hidden', background: 'var(--card)' }

  return (
    <article onClick={flip} style={{ flexShrink: 0, perspective: 1200, cursor: 'pointer' }}>
      <div style={{ position: 'relative', transformStyle: 'preserve-3d', transition: 'transform 600ms cubic-bezier(.2,.9,.25,1.05)', transform: flipped ? 'rotateY(180deg)' : 'none' }}>
        {/* ---------- front ---------- */}
        <div {...hidden(flipped)} style={{ position: 'relative', backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', borderRadius: 22, overflow: 'hidden', background: 'var(--card)' }}>
          <div style={{ position: 'relative', height: 132, background: 'var(--fill-strong)' }}>
            <img src={it.image} alt="" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
          </div>
          <div style={{ padding: 14 }}>
            <Badge it={it} style={{ marginBottom: 8 }} />
            <div style={{ display: 'flex', gap: 8 }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: TINT_TEXT }}>{it.when}</div>
                <h3 style={{ margin: '1px 0 0', fontSize: 17, fontWeight: 600, lineHeight: 1.25, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{d.title}</h3>
                <div style={{ fontSize: 15, color: LABEL2, marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{it.where}{d.dur ? ` · ${d.dur}` : ''}</div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0, margin: '-4px -6px 0 0' }}>
                {!it.mine && <HeartButton on={saved} onClick={onSave} label={saved ? `Unsave ${it.title}` : `Save ${it.title}`} size={40} />}
                <button onClick={() => setFlipped(true)} aria-label={`Details for ${d.title}`} className="hp-press hp-hit"
                  style={{ width: 40, height: 40, border: 'none', background: 'transparent', color: LABEL2, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0, cursor: 'pointer' }}>
                  <Icon name="info" size={22} />
                </button>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
              <Facepile faces={it.faces} count={ev ? d.attendees : d.joined} />
              <span style={{ flex: 1 }} />
              {actions}
            </div>
          </div>
        </div>

        {/* ---------- back ---------- */}
        <div {...hidden(!flipped)} style={{ ...face, transform: 'rotateY(180deg)', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 12px 8px 14px', flexShrink: 0 }}>
            <img src={it.image} alt="" style={{ width: 40, height: 40, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: TINT_TEXT, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{ev ? `Public event · ${d.source || 'near you'}` : it.mine ? 'Your walk' : `Hosted by @${d.host}`}</div>
              <h3 style={{ margin: 0, fontSize: 17, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{d.title}</h3>
            </div>
            <button onClick={() => setFlipped(false)} aria-label="Flip back" className="hp-press hp-hit"
              style={{ width: 32, height: 32, borderRadius: 999, border: 'none', background: FILL_BG, color: LABEL2, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0, cursor: 'pointer', flexShrink: 0 }}>
              <Icon name="close" size={14} stroke={2.6} />
            </button>
          </div>

          <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '0 14px', scrollbarWidth: 'none' }}>
            <Detail icon="calendar">{ev ? `${d.date} · ${d.time}${d.recurring ? ' · repeats' : ''}` : `${d.time || it.when}${d.dur ? ` · ${d.dur}` : ''}`}</Detail>
            <Detail icon="pin">{ev ? (d.address || d.location) : (d.place || it.where)}</Detail>
            {ev && <Detail icon="ticket">{it.free ? 'Free' : d.price} · {d.attendees} going</Detail>}
            {ev && d.sourceUrl && (
              <a href={d.sourceUrl} target="_blank" rel="noopener noreferrer"
                style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, fontWeight: 600, color: TINT_TEXT, minHeight: 44, textDecoration: 'none' }}>
                <Icon name="link" size={15} /> See it on {d.source || 'the event page'}
              </a>
            )}
            {d.desc && <p style={{ margin: '8px 0 0', fontSize: 15, lineHeight: 1.4, color: 'var(--label)' }}>{d.desc}</p>}
            {d.tags?.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, margin: '10px 0 4px' }}>
                {d.tags.map((t) => <span key={t} style={{ fontSize: 13, fontWeight: 500, padding: '3px 10px', borderRadius: 999, background: FILL_BG, color: 'var(--label)' }}>{t}</span>)}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px 14px', flexShrink: 0, boxShadow: '0 -0.5px 0 var(--sep)' }}>
            <Facepile faces={it.faces} count={ev ? d.attendees : d.joined} />
            <span style={{ flex: 1 }} />
            {actions}
          </div>
        </div>
      </div>
    </article>
  )
}

const FILL_BG = 'var(--fill)'
const Detail = ({ icon, children }) => (
  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 15, color: LABEL2, padding: '3px 0' }}>
    <span style={{ marginTop: 2, flexShrink: 0, display: 'flex' }}><Icon name={icon} size={15} /></span>
    <span style={{ minWidth: 0 }}>{children}</span>
  </div>
)

// ---------- map ----------
function FeedMap({ items, onOpen, isGoing }) {
  const [sel, setSel] = useState(null)
  const placed = useMemo(() => fanOut(items), [items])
  const markers = useMemo(() => placed.map((it, i) => ({
    id: it.id, coord: it.pin, label: it.title, z: sel === i ? 3 : it.kind === 'walk' ? 2 : 1,
    html: it.kind === 'walk'
      ? `<img class="hp-pin-buddy${sel === i ? ' is-sel' : ''}" src="${it.data.avatar || FACES[0]}" alt="" style="width:30px;height:38px">`
      : `<div class="hp-stop${sel === i ? ' is-added' : ''}" style="--c:${TINT}">${iconSvg(kindFor(it.data), sel === i ? '#fff' : TINT, 18, 2)}</div>`,
    onClick: () => setSel(i),
  })), [placed, sel])
  const camera = useMemo(() => {
    if (sel != null && placed[sel]) return { kind: 'center', key: `c-${sel}`, center: placed[sel].pin, zoom: 15.4, padding: { bottom: 260 } }
    return placed.length
      ? { kind: 'fit', key: `all-${placed.map((p) => p.id).join()}`, coords: placed.map((p) => p.pin), padding: { top: 40, bottom: 150, left: 40, right: 40 }, maxZoom: 15 }
      : { kind: 'center', key: 'empty', center: DOWNTOWN, zoom: 14 }
  }, [placed, sel])
  const it = sel != null ? placed[sel] : null

  return (
    <div style={{ position: 'relative', flex: 1, minHeight: 0, background: '#ECECEC' }}>
      <Suspense fallback={null}>
        <MapCanvas theme={window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'night' : 'day'} markers={markers} camera={camera} onMapClick={() => setSel(null)} ariaLabel="Map of events and neighbor walks" />
      </Suspense>
      {it && (
        <div className="glass" role="dialog" aria-label={it.title}
          style={{ position: 'absolute', left: 12, right: 12, bottom: 112, zIndex: 5, borderRadius: 24, padding: 14, animation: 'hpDrop .3s ease-out' }}>
          <Badge it={it} style={{ marginBottom: 6 }} />
          <div style={{ fontSize: 13, fontWeight: 600, color: TINT_TEXT }}>{it.when}</div>
          <div style={{ fontSize: 17, fontWeight: 600, marginTop: 1 }}>{it.title}</div>
          <div style={{ fontSize: 15, color: LABEL2 }}>{it.where}</div>
          <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
            {it.kind === 'walk'
              ? (it.mine || isGoing(it)
                  ? <Button size={40} kind="tinted" onClick={() => onOpen(it, 'join')} style={{ flex: 1 }}><Icon name={it.mine ? 'edit' : 'check'} size={16} /> {it.mine ? 'Edit your walk' : 'Going · Edit'}</Button>
                  : <Button size={40} onClick={() => onOpen(it, 'join')} style={{ flex: 1 }}><Icon name="plus" size={16} /> Join</Button>)
              : <>
                  <Button size={40} kind="tinted" onClick={() => onOpen(it, 'plan')} style={{ flex: 1 }}>Plan</Button>
                  <Button size={40} onClick={() => onOpen(it, 'walk')} style={{ flex: 1 }}><Icon name="walk" size={16} /> Walk there</Button>
                </>}
          </div>
        </div>
      )}
    </div>
  )
}

// ---------- screen ----------
export default function CommunityScreen({ saved, onToggleSave, plans, onWalkTo, onPlan, onEditPlan, myAvatar }) {
  const [mode, setMode] = useState('list')
  const [filter, setFilter] = useState('All')

  const feed = useMemo(() => {
    const all = []
    events.forEach((e, i) => {
      const place = findKnown(e.address) || findKnown(e.location) || findKnown(e.title)
      const d = eventDate(e.date)
      all.push({ id: `ev-${e.title}`, kind: 'event', title: e.title, data: e, image: eventPhoto(e), date: d, when: `${e.date} · ${e.time}`, where: e.location,
        coord: place?.coord || DOWNTOWN, place, free: e.price === 'Free', faces: [FACES[i % 7], FACES[(i + 2) % 7], FACES[(i + 4) % 7]] })
    })
    walks.forEach((w, i) => {
      const place = findKnown(w.place)
      const start = w.from ? findKnown(w.from) : null
      const slot = nextWalkSlot(w.time)
      // Once you've joined, you're one of the walkers: your character leads the facepile
      const going = plans.some((p) => p.walkId === w.id)
      const faces = [w.avatar, FACES[(i + 3) % 7], FACES[(i + 5) % 7]]
      all.push({ id: w.id, kind: 'walk', title: w.title, data: going ? { ...w, joined: w.joined + 1 } : w, image: w.image, date: new Date(`${slot.date}T00:00`), slot, when: w.time,
        where: start ? `${start.name} to ${place?.name || w.place}` : place?.name || w.place, start,
        coord: place?.coord || DOWNTOWN, place, free: true, faces: going ? [myAvatar || FACES[0], ...faces] : faces })
    })
    // Your own public plans show up for neighbors too
    plans.filter((p) => p.isPublic && !p.walkId && p.to).forEach((p) => {
      all.push({ id: p.id, kind: 'walk', mine: true, plan: p, title: p.to.name, image: placePhoto(p.to), data: { title: `Walk to ${p.to.name}`, joined: 1, avatar: myAvatar || FACES[0] }, date: new Date(`${p.date}T00:00`),
        when: whenLabel(p.date, p.time), where: `From ${p.from?.name}`, coord: p.to.coord, place: p.to, free: true, faces: [myAvatar || FACES[0]] })
    })
    return all.sort((a, b) => a.date - b.date)
  }, [plans, myAvatar])

  const todayISO = localISO(new Date())
  const shown = feed.filter((it) => {
    switch (filter) {
      case 'Events': return it.kind === 'event'
      case 'Neighbor walks': return it.kind === 'walk'
      case 'Today': return localISO(it.date) === todayISO
      case 'This weekend': return isWeekendSoon(it.date)
      case 'Free': return it.free
      default: return true
    }
  }).reduce((list, it) => {
    // Two cards in a row never share a photo: step to the next one of the same type
    const prev = list[list.length - 1]?.image
    if (it.kind === 'event' && it.image === prev) {
      const options = eventPhotos(it.data)
      const next = options.find((p) => p !== prev) || PHOTO_POOL.find((p) => p !== prev)
      return [...list, { ...it, image: next }]
    }
    return [...list, it]
  }, [])

  const joinedPlan = (w) => plans.find((p) => p.walkId === w.id)
  const open = (it, action) => {
    if (it.mine) return onEditPlan(it.plan)
    if (it.kind === 'walk') {
      const existing = joinedPlan(it.data)
      if (existing) return onEditPlan(existing)
      return onPlan({ ...(it.start ? { from: { name: it.start.name, coord: it.start.coord, kind: it.start.kind } } : {}),
        to: { name: it.place?.name || it.where, coord: it.coord, kind: it.place?.kind || 'pin' }, date: it.slot.date, time: it.slot.time, isPublic: true, walkId: it.data.id, walkTitle: it.data.title })
    }
    const to = { name: it.data.location, subtitle: it.data.address, coord: it.coord, kind: it.place?.kind || kindFor(it.data) }
    if (action === 'walk') return onWalkTo({ endLocation: to.name, endCoord: to.coord, endKind: to.kind })
    const d = localISO(it.date)
    return onPlan({ to, date: d >= todayISO ? d : undefined, eventTitle: it.title })
  }

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--bg)' }}>
      <div style={{ padding: '0 16px', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12, padding: '14px 0 10px' }}>
          <h1 style={{ margin: 0, fontSize: 34, fontWeight: 700, letterSpacing: -0.4, lineHeight: 1.12 }}>Community</h1>
          <div style={{ width: 132, marginBottom: 3 }}>
            <SegmentedControl label="View" value={mode} onChange={setMode} options={[{ value: 'list', label: 'List' }, { value: 'map', label: 'Map' }]} />
          </div>
        </div>
        <div className="chip-row" role="group" aria-label="Filter" style={{ paddingBottom: 10 }}>
          {FILTERS.map((f) => <Chip key={f} on={filter === f} onClick={() => setFilter(f)}>{f}</Chip>)}
        </div>
      </div>

      {mode === 'map' ? (
        <FeedMap items={shown} onOpen={open} isGoing={(it) => it.kind === 'walk' && !it.mine && Boolean(joinedPlan(it.data))} />
      ) : (
        <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '4px 16px 120px', display: 'flex', flexDirection: 'column', gap: 12, scrollbarWidth: 'none' }}>
          <div style={{ fontSize: 13, color: LABEL2, margin: '0 4px' }}>{shown.length} {shown.length === 1 ? 'thing' : 'things'} happening near downtown San José</div>
          {shown.length === 0 && (
            <div style={{ textAlign: 'center', padding: '48px 24px', color: LABEL2 }}>
              <Icon name="calendar" size={34} color={TINT} />
              <div style={{ fontSize: 17, fontWeight: 600, color: 'var(--label)', marginTop: 8 }}>Nothing here yet</div>
              <div style={{ fontSize: 15, marginTop: 4 }}>Try another filter, or plan a walk and invite neighbors.</div>
              <Button size={40} onClick={() => onPlan()} style={{ marginTop: 14 }}>Plan a walk</Button>
            </div>
          )}
          {shown.map((it) => {
            const going = it.kind === 'walk' && !it.mine && Boolean(joinedPlan(it.data))
            const actions = it.kind === 'event'
              ? <><Button size={34} kind="gray" onClick={() => open(it, 'plan')} aria-label={`Plan ${it.title} for later`} title="Plan for later" style={{ width: 34, padding: 0 }}><Icon name="calendar" size={17} /></Button><Button size={34} onClick={() => open(it, 'walk')}><Icon name="walk" size={16} /> Walk there</Button></>
              : it.mine || going
                ? <Button size={34} kind="tinted" onClick={() => open(it, 'join')}><Icon name={it.mine ? 'edit' : 'check'} size={15} /> {it.mine ? 'Edit' : 'Going'}</Button>
                : <Button size={34} onClick={() => open(it, 'join')}><Icon name="plus" size={15} /> Join</Button>
            return <FeedCard key={it.id} it={it} saved={saved.includes(it.id)} onSave={() => onToggleSave(it.id)} actions={actions} />
          })}
        </div>
      )}
    </div>
  )
}

// For You: look up saved ids
export const savedItems = (ids) => ids.map((id) => {
  if (id.startsWith('ev-')) { const e = events.find((x) => `ev-${x.title}` === id); return e && { id, kind: 'event', title: e.title, sub: `${e.date} · ${e.location}`, data: e } }
  const w = walks.find((x) => x.id === id)
  return w && { id, kind: 'walk', title: w.title, sub: `${w.time} · @${w.host}`, data: w }
}).filter(Boolean)
