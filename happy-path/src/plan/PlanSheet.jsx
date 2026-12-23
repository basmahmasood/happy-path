// Plan a walk for later, as a swipe-up sheet over whatever screen you're on.
// From / To use the same free place search as the map; When uses the iOS wheel;
// Who can join is Private / Public. Saving adds it to Upcoming (Explore + You).
import { useEffect, useRef, useState } from 'react'
import ModalSheet from '../ui/ModalSheet'
import { Button, FILL, Group, LABEL2, Row, SegmentedControl, TINT, TINT_TEXT, whenLabel } from '../ui/kit'
import { Icon } from '../map/icons'
import { DEMO_LOCATION, addRecent, curatedMatches, getRecents, searchPlaces } from '../map/places'
import { distance, formatDistance } from '../map/geo'
import RouteMiniMap from '../map/RouteMiniMap'
import ScrollableTimePicker from '../ScrollableTimePicker'
import { localISO } from '../data/walks'

const ME = { isMe: true, name: 'My location', coord: DEMO_LOCATION.coord }

// A sensible default: the next half hour, today
const defaultSlot = () => {
  const d = new Date(Date.now() + 45 * 60000)
  const m = d.getMinutes()
  d.setMinutes(m < 15 ? 15 : m < 30 ? 30 : m < 45 ? 45 : 60, 0, 0)
  const h = d.getHours()
  return { date: localISO(d), time: `${String(h % 12 || 12).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}` }
}

export const newDraft = (patch = {}) => ({ from: ME, to: null, isPublic: false, ...defaultSlot(), ...patch })

function PlacePicker({ which, onPick, onCancel }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const input = useRef(null)
  // Focus without scrolling the page (autoFocus scrolls the embed on short screens)
  useEffect(() => { const t = setTimeout(() => input.current?.focus({ preventScroll: true }), 60); return () => clearTimeout(t) }, [])
  useEffect(() => {
    const q = query.trim()
    if (q.length < 2) { setResults([]); setBusy(false); return }
    setBusy(true)
    const t = setTimeout(() => searchPlaces(q, DEMO_LOCATION.coord).then((r) => { setResults(r); setFailed(false); setBusy(false) }).catch(() => { setResults([]); setFailed(true); setBusy(false) }), 300)
    return () => clearTimeout(t)
  }, [query])

  const mine = curatedMatches(query).slice(0, query ? 4 : 6)
  const recents = getRecents()
  const pick = (p) => { if (!p.isMe) addRecent({ name: p.name, subtitle: p.subtitle, coord: p.coord, kind: p.kind }); onPick(p) }
  const list = (items, icon) => (
    <Group style={{ marginTop: 6 }}>
      {items.map((p, i) => (
        <Row key={p.id || p.name} leading={icon || p.kind || 'pin'} leadingColor={p.isMe ? '#0A84FF' : TINT} title={p.name} subtitle={p.subtitle}
          detail={p.coord && !p.isMe ? <span style={{ fontSize: 13 }}>{formatDistance(distance(DEMO_LOCATION.coord, p.coord))}</span> : null}
          last={i === items.length - 1} onClick={() => pick(p)} />
      ))}
    </Group>
  )
  const label = (t) => <div style={{ fontSize: 13, fontWeight: 600, color: LABEL2, textTransform: 'uppercase', margin: '18px 16px 0' }}>{t}</div>

  return (
    <div style={{ animation: 'hpDrop .25s ease-out' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '6px 0 4px' }}>
        <label style={{ flex: 1, height: 40, borderRadius: 999, background: FILL, display: 'flex', alignItems: 'center', gap: 8, padding: '0 14px', color: LABEL2 }}>
          <Icon name="search" size={18} />
          <input ref={input} value={query} onChange={(e) => setQuery(e.target.value)} type="search" name="hp-plan-place"
            placeholder={which === 'from' ? 'Start from…' : 'Where to?'} aria-label={which === 'from' ? 'Search start place' : 'Search destination'}
            autoComplete="off" autoCorrect="off" spellCheck={false} data-1p-ignore data-lpignore="true"
            style={{ flex: 1, minWidth: 0, border: 'none', background: 'transparent', fontSize: 17, color: 'var(--label)', outline: 'none' }} />
        </label>
        <button onClick={onCancel} style={{ border: 'none', background: 'none', color: TINT_TEXT, fontSize: 17, padding: 0, cursor: 'pointer', transform: 'none' }}>Cancel</button>
      </div>
      {which === 'from' && !query && list([{ ...ME, subtitle: 'Demo spot · San José State' }], 'locateFill')}
      {mine.length > 0 && <>{label(query ? 'Stroll spots' : 'Suggested')}{list(mine)}</>}
      {!query && recents.length > 0 && <>{label('Recent')}{list(recents, 'history')}</>}
      {query.trim().length >= 2 && (
        <>
          {label('Places')}
          {results.length > 0 ? list(results) : <div style={{ padding: '12px 16px', fontSize: 15, color: LABEL2 }}>{busy ? 'Searching…' : failed ? 'Can’t search right now. Check your connection, or pick a suggested place.' : 'No places found near San José'}</div>}
        </>
      )}
    </div>
  )
}

export default function PlanSheet({ open, draft, onClose, onSave, onWalkNow, onDelete }) {
  const [plan, setPlan] = useState(draft || newDraft())
  const [picking, setPicking] = useState(null) // 'from' | 'to' | null
  const [detent, setDetent] = useState('large')
  const [done, setDone] = useState(false)

  useEffect(() => {
    if (!open) return
    const d = draft || newDraft()
    setPlan(d)
    setDone(false)
    setDetent('large')
    setPicking(d.to ? null : 'to')
  }, [open, draft])

  const set = (patch) => setPlan((p) => ({ ...p, ...patch }))
  const ready = plan.from && plan.to
  // Guard rails: a walk needs somewhere to go, and a plan needs a time that hasn't passed
  const sameSpot = ready && plan.from.coord && plan.to.coord && distance(plan.from.coord, plan.to.coord) < 60
  const inPast = (() => {
    const m = (plan.time || '').match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i)
    if (!plan.date || !m) return false
    const d = new Date(`${plan.date}T00:00`)
    d.setHours((parseInt(m[1], 10) % 12) + (/pm/i.test(m[3]) ? 12 : 0), parseInt(m[2], 10))
    return d.getTime() < Date.now() - 60000
  })()
  const canSave = ready && !sameSpot && !inPast
  const editing = Boolean(plan.id)
  const title = editing ? 'Edit plan' : plan.walkTitle ? 'Join walk' : 'Plan a walk'

  const save = () => {
    if (!canSave) return
    const saved = { ...plan, id: plan.id || `plan-${Date.now()}`, savedAt: Date.now() }
    onSave?.(saved)
    setDone(true)
    setTimeout(onClose, 1100)
  }

  const footer = !picking && !done && (
    <div style={{ display: 'flex', gap: 10 }}>
      <Button kind="tinted" onClick={() => ready && !sameSpot && onWalkNow?.(plan)} disabled={!ready || sameSpot} style={{ flex: '0 0 auto' }}>
        <Icon name="walk" size={19} /> Walk now
      </Button>
      <Button onClick={save} disabled={!canSave} style={{ flex: 1 }}>{editing ? 'Save changes' : 'Save plan'}</Button>
    </div>
  )

  return (
    <ModalSheet open={open} onClose={onClose} detent={detent} onDetent={setDetent} label={title} footer={footer}>
      {done ? (
        <div role="status" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', height: '100%', minHeight: 300, gap: 10 }}>
          <span style={{ width: 76, height: 76, borderRadius: 999, background: TINT, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', animation: 'hpPop .5s cubic-bezier(.2,.9,.25,1.4)' }}>
            <Icon name="check" size={40} stroke={3} />
          </span>
          <div style={{ fontSize: 22, fontWeight: 700 }}>{editing ? 'Plan updated' : plan.walkId ? 'You’re going!' : 'Added to Upcoming'}</div>
          <div style={{ fontSize: 15, color: LABEL2 }}>{plan.to?.name} · {whenLabel(plan.date, plan.time)}</div>
          {plan.walkId && !editing && <div style={{ fontSize: 15, color: LABEL2 }}>The host can see you joined. It’s in Upcoming on Explore and You.</div>}
        </div>
      ) : picking ? (
        <PlacePicker which={picking} onCancel={() => setPicking(null)}
          onPick={(p) => { set(picking === 'from' ? { from: p.isMe ? ME : p } : { to: p }); setPicking(null) }} />
      ) : (
        <>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: '2px 0 12px' }}>
            <button onClick={onClose} style={{ border: 'none', background: 'none', color: TINT_TEXT, fontSize: 17, padding: 0, minWidth: 60, textAlign: 'left', cursor: 'pointer', transform: 'none' }}>Cancel</button>
            <h2 style={{ margin: 0, fontSize: 17, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{title}</h2>
            <span style={{ minWidth: 60 }} />
          </div>

          <Group>
            <Row leading={<span style={{ width: 30, display: 'flex', justifyContent: 'center' }}><span style={{ width: 14, height: 14, borderRadius: 999, border: '4px solid #0A84FF', background: 'var(--card)' }} /></span>}
              title={plan.from?.name || 'Choose a start'} subtitle="From" chevron onClick={() => setPicking('from')} />
            <Row leading={<span style={{ width: 30, display: 'flex', justifyContent: 'center', color: TINT }}><Icon name="flag" size={20} /></span>}
              title={plan.to?.name || 'Choose a destination'} subtitle="To" chevron last onClick={() => setPicking('to')} />
          </Group>

          {sameSpot && (
            <div role="alert" style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '8px 16px 0', fontSize: 15, color: 'var(--warn-text)' }}>
              <Icon name="flag" size={16} /> You’re already there. Pick a different start or destination.
            </div>
          )}
          {ready && !sameSpot && (
            <div style={{ marginTop: 12 }}>
              <RouteMiniMap key={`${plan.from.coord}-${plan.to.coord}`} start={plan.from.name} end={plan.to.name} startCoord={plan.from.coord} endCoord={plan.to.coord} height={150} />
            </div>
          )}

          <div style={{ fontSize: 13, fontWeight: 600, color: LABEL2, textTransform: 'uppercase', margin: '20px 16px 6px' }}>When · {whenLabel(plan.date, plan.time)}</div>
          <Group style={{ padding: '4px 8px' }}>
            <ScrollableTimePicker selectedDate={plan.date} selectedTime={plan.time}
              onDateChange={(date) => set({ date })} onTimeChange={(time) => set({ time })} />
          </Group>
          {inPast && (
            <div role="alert" style={{ margin: '8px 16px 0', fontSize: 15, color: 'var(--warn-text)' }}>That time has already passed. Pick a later time, or tap Walk now to go now.</div>
          )}

          <div style={{ fontSize: 13, fontWeight: 600, color: LABEL2, textTransform: 'uppercase', margin: '20px 16px 6px' }}>Who can join</div>
          <SegmentedControl label="Who can join" value={plan.isPublic ? 'public' : 'private'} onChange={(v) => set({ isPublic: v === 'public' })}
            options={[{ value: 'private', label: 'Just me', icon: 'lock' }, { value: 'public', label: 'Neighbors', icon: 'globe' }]} />
          <div style={{ fontSize: 13, color: LABEL2, margin: '8px 16px 0', lineHeight: 1.35 }}>
            {plan.isPublic ? 'Neighbors can see it in Community and join you.' : 'Only you can see this plan.'}
          </div>
          {editing && onDelete && (
            <Group style={{ marginTop: 22 }}>
              <Row title={<span style={{ color: '#FF3B30' }}>Delete plan</span>} last onClick={() => { onDelete(plan.id); onClose() }} />
            </Group>
          )}
        </>
      )}
    </ModalSheet>
  )
}
