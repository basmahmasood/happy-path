// What the Explore sheet shows before you pick a place: greeting, Where to? + Plan,
// your next plan, and walks that are nearby or popular right now (with real walk times).
import { useEffect, useMemo, useState } from 'react'
import { Icon } from './icons'
import { findKnown } from './places'
import { fetchRoute } from './routing'
import { distance, formatMinutes, WALK_SPEED } from './geo'
import { popular } from '../data/walks'
import { events, eventDate, eventPhoto, today0 } from '../data/events'
import { Button, FILL, LABEL2, SEP, TINT, TINT_TEXT, whenLabel } from '../ui/kit'

const greeting = () => {
  const h = new Date().getHours()
  return h < 5 ? 'Good evening' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
}

// Walk time between two coords: real router time once it arrives, a straight-line guess until then
function useWalkTime(a, b) {
  const guess = a && b ? (distance(a, b) * 1.3) / WALK_SPEED : null
  const [secs, setSecs] = useState(guess)
  useEffect(() => {
    if (!a || !b) return
    let live = true
    fetchRoute([a, b]).then((r) => { if (live && r && !r.fallback) setSecs(r.seconds) }).catch(() => {})
    return () => { live = false }
  }, [a?.[0], a?.[1], b?.[0], b?.[1]]) // eslint-disable-line react-hooks/exhaustive-deps
  return secs
}

function PhotoRow({ image, title, subtitle, from, to, people, peopleLabel = 'neighbors going', onClick, last }) {
  const secs = useWalkTime(from, to)
  return (
    <button onClick={onClick} className="hp-press"
      style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer', boxShadow: last ? 'none' : `inset 0 -0.5px 0 ${SEP}` }}>
      <img src={image} alt="" style={{ width: 60, height: 60, borderRadius: 14, objectFit: 'cover', flexShrink: 0, background: 'var(--bg)' }} />
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ display: 'block', fontSize: 17, fontWeight: 600, color: 'var(--label)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{title}</span>
        <span style={{ display: 'block', fontSize: 15, color: LABEL2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{subtitle}</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, color: LABEL2, marginTop: 2 }}>
          <Icon name="walk" size={14} color={TINT} /> {secs ? formatMinutes(secs) : '…'} · {people} {peopleLabel}
        </span>
      </span>
      <Icon name="chevron" size={16} color="var(--label-3)" stroke={2.4} />
    </button>
  )
}

const Label = ({ children }) => <h3 style={{ margin: '20px 0 2px', fontSize: 20, fontWeight: 700, letterSpacing: -0.2 }}>{children}</h3>

// The next few events you can walk to, from the same list as Community, so dates are always true
const dayWord = (d) => {
  const diff = Math.round((d - today0()) / 86400000)
  return diff === 0 ? 'Today' : diff === 1 ? 'Tomorrow' : d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })
}
// "8:00am" or "9:00am – 1:30pm" on today's date that's already started (with a 30 min grace)
const startedToday = ({ e, d }) => {
  if (d.getTime() !== today0().getTime()) return false
  const m = (e.time || '').match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)/i)
  if (!m) return false
  const start = ((parseInt(m[1], 10) % 12) + (/pm/i.test(m[3]) ? 12 : 0)) * 60 + parseInt(m[2] || '0', 10)
  const now = new Date().getHours() * 60 + new Date().getMinutes()
  return start < now - 30
}
function useSoonEvents() {
  return useMemo(() => events
    .map((e) => ({ e, d: eventDate(e.date), place: findKnown(e.location) || findKnown(e.title) }))
    .filter((x) => x.place && x.d >= today0() && x.d - today0() < 8 * 86400000 && !startedToday(x))
    .sort((a, b) => a.d - b.d)
    .slice(0, 3), [])
}

export default function HomeSheet({ userName, me, upcoming, upcomingCount, onSeeAll, onSearch, onPlan, onRoute, onWalkPlan, onEditPlan, recents, onRecent }) {
  const name = userName && userName !== 'Friend' ? `, ${userName}` : ''
  const soon = useSoonEvents()
  return (
    <>
      <div style={{ fontSize: 24, fontWeight: 700, letterSpacing: -0.3, margin: '2px 0 10px', paddingRight: 92 }}>{greeting()}{name}</div>
      <div style={{ display: 'flex', gap: 8 }}>
        <button onClick={onSearch}
          style={{ flex: 1, minWidth: 0, height: 44, borderRadius: 999, border: 'none', background: FILL, display: 'flex', alignItems: 'center', gap: 8, padding: '0 14px', fontSize: 17, color: LABEL2, cursor: 'text', transform: 'none' }}>
          <Icon name="search" size={18} /> Where to?
        </button>
        <Button onClick={onPlan} size={44} aria-label="Plan a walk for later" style={{ padding: '0 16px' }}>
          <Icon name="calendar" size={18} /> Plan
        </Button>
      </div>

      {upcoming && (
        <>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <Label>Upcoming</Label>
            {upcomingCount > 1 && onSeeAll && (
              <button onClick={onSeeAll} style={{ border: 'none', background: 'none', color: TINT_TEXT, fontSize: 17, padding: '10px 0 10px 12px', margin: '10px 0 -10px', cursor: 'pointer', transform: 'none' }}>
                See all {upcomingCount}
              </button>
            )}
          </div>
          <div style={{ marginTop: 6, borderRadius: 22, background: 'rgba(255,77,158,0.08)', padding: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600, color: TINT_TEXT }}>
              <Icon name="calendar" size={14} /> {whenLabel(upcoming.date, upcoming.time)}
              <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 4, color: 'var(--label-strong)', fontWeight: 500 }}>
                <Icon name={upcoming.isPublic ? 'globe' : 'lock'} size={13} /> {upcoming.isPublic ? 'Neighbors' : 'Just me'}
              </span>
            </div>
            <div style={{ fontSize: 17, fontWeight: 600, marginTop: 6, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{upcoming.walkTitle || upcoming.to?.name}</div>
            <div style={{ fontSize: 15, color: 'var(--label-strong)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{upcoming.from?.name} to {upcoming.to?.name}</div>
            <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
              <Button size={36} onClick={() => onWalkPlan(upcoming)} style={{ flex: 1 }}><Icon name="walk" size={16} /> Walk now</Button>
              <Button size={36} kind="gray" onClick={() => onEditPlan(upcoming)} style={{ flex: '0 0 auto' }}>Edit</Button>
            </div>
          </div>
        </>
      )}

      <Label>Happening soon</Label>
      {soon.map(({ e, d, place }, i) => (
        <PhotoRow key={e.title} image={eventPhoto(e)} title={e.title} subtitle={`${dayWord(d)} · ${e.time} · ${e.location}`} from={me} to={place.coord}
          people={e.attendees} peopleLabel="going" last={i === soon.length - 1} onClick={() => onRoute({ to: place })} />
      ))}

      <Label>Popular routes</Label>
      {popular.map((p, i) => {
        const from = findKnown(p.from)
        const to = findKnown(p.to)
        return <PhotoRow key={p.id} image={p.image} title={p.title} subtitle={`From ${from?.name || p.from}`} from={from?.coord} to={to?.coord} people={p.people}
          last={i === popular.length - 1} onClick={() => onRoute({ from, to })} />
      })}

      {recents.length > 0 && (
        <>
          <Label>Recent</Label>
          {recents.map((p, i) => (
            <button key={p.name} onClick={() => onRecent(p)}
              style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, minHeight: 52, background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer', transform: 'none', boxShadow: i === recents.length - 1 ? 'none' : `inset 0 -0.5px 0 ${SEP}` }}>
              <span style={{ width: 32, height: 32, borderRadius: 999, background: FILL, color: LABEL2, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="history" size={17} /></span>
              <span style={{ flex: 1, minWidth: 0 }}>
                <span style={{ display: 'block', fontSize: 17 }}>{p.name}</span>
                {p.subtitle && <span style={{ display: 'block', fontSize: 13, color: LABEL2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.subtitle}</span>}
              </span>
            </button>
          ))}
        </>
      )}
    </>
  )
}
