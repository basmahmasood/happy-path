// You: your character and stats, this week, upcoming plans, badges, a token wallet with
// rewards, walk history, saved things and settings. iOS inset grouped lists.
import { useMemo, useRef, useState } from 'react'
import { Icon } from '../map/icons'
import Buddy from '../crew/Buddy'
import { DEFAULT_BUDDY } from '../data/avatars'
import { localISO } from '../data/walks'
import { BADGES, REWARDS } from '../data/rewards'
import { savedItems } from './CommunityScreen'
import EditProfileSheet from './EditProfileSheet'
import ModalSheet from '../ui/ModalSheet'
import { Button, FILL, Group, LABEL2, LABEL3, Row, SEP, SectionHeader, SegmentedControl, TINT, TINT_TEXT, whenLabel } from '../ui/kit'

// A row you can swipe left to reveal Delete (the trash button does the same without swiping)
function SwipeRow({ children, onDelete, label }) {
  const [x, setX] = useState(0)
  const [dragging, setDragging] = useState(false)
  const drag = useRef(null) // refs, so fast gestures never read stale state
  const xRef = useRef(0)
  const setBoth = (v) => { xRef.current = v; setX(v) }
  const open = x <= -40
  const end = () => {
    const d = drag.current
    drag.current = null
    setDragging(false)
    if (d?.moved) { d.justMoved = true; setBoth(xRef.current < -40 ? -84 : 0); setTimeout(() => { d.justMoved = false }, 0); lastDrag.current = d }
  }
  const lastDrag = useRef(null)
  return (
    <div style={{ position: 'relative', overflow: 'hidden' }}>
      <button onClick={onDelete} aria-label={`Delete ${label}`} tabIndex={open ? 0 : -1}
        style={{ position: 'absolute', top: 0, bottom: 0, right: 0, width: 84, border: 'none', background: '#FF3B30', color: '#fff', fontSize: 15, fontWeight: 600, cursor: 'pointer', transform: 'none' }}>
        Delete
      </button>
      <div
        onPointerDown={(e) => { drag.current = { sx: e.clientX, sy: e.clientY, x0: xRef.current, moved: false } }}
        onPointerMove={(e) => {
          const d = drag.current
          if (!d) return
          const dx = e.clientX - d.sx
          if (!d.moved) {
            if (Math.abs(dx) < 8) return
            if (Math.abs(e.clientY - d.sy) > Math.abs(dx)) { drag.current = null; return }
            d.moved = true
            setDragging(true)
            try { e.currentTarget.setPointerCapture(e.pointerId) } catch {}
          }
          setBoth(Math.max(-110, Math.min(0, d.x0 + dx)))
        }}
        onPointerUp={end} onPointerCancel={end}
        onClickCapture={(e) => {
          if (lastDrag.current?.justMoved) { e.stopPropagation(); e.preventDefault(); return }
          if (xRef.current < 0) { e.stopPropagation(); e.preventDefault(); setBoth(0) }
        }}
        style={{ position: 'relative', background: 'var(--card)', transform: `translateX(${x}px)`, transition: dragging ? 'none' : 'transform 300ms cubic-bezier(.2,.9,.25,1.05)', touchAction: 'pan-y' }}>
        {children}
      </div>
    </div>
  )
}

const Tile = ({ icon, color = TINT, bg }) => (
  <span style={{ width: 30, height: 30, borderRadius: 8, background: bg || color, color: bg ? color : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
    <Icon name={icon} size={17} />
  </span>
)


const MI = 1609.34
const dayISO = (ms) => localISO(new Date(ms))
const addDays = (iso, n) => { const d = new Date(`${iso}T00:00`); d.setDate(d.getDate() + n); return localISO(d) }

// Everything the stats, chart and badges need, worked out from the walk log
function computeStats(log, plans) {
  const days = new Set(log.map((w) => w.date))
  let streak = 0
  let day = localISO(new Date())
  if (!days.has(day)) day = addDays(day, -1)
  while (days.has(day)) { streak += 1; day = addDays(day, -1) }
  const hours = log.map((w) => new Date(w.at).getHours())
  return {
    walks: log.length,
    miles: log.reduce((n, w) => n + (w.meters || 0), 0) / MI,
    stops: log.reduce((n, w) => n + (w.stops?.length || 0), 0),
    early: hours.some((h) => h < 9) ? 1 : 0,
    night: hours.some((h) => h >= 19) ? 1 : 0,
    joined: plans.some((p) => p.walkId) ? 1 : 0,
    plans: plans.length,
    streak,
    places: new Set(log.map((w) => w.to)).size,
  }
}

function WeekChart({ log }) {
  const today = localISO(new Date())
  const d = new Date(`${today}T00:00`)
  const monday = addDays(today, -((d.getDay() + 6) % 7))
  const week = Array.from({ length: 7 }, (_, i) => {
    const iso = addDays(monday, i)
    return { iso, label: 'MTWTFSS'[i], min: Math.round(log.filter((w) => w.date === iso).reduce((n, w) => n + (w.seconds || 0), 0) / 60) }
  })
  const max = Math.max(30, ...week.map((x) => x.min))
  const total = week.reduce((n, x) => n + x.min, 0)
  return (
    <div style={{ padding: '14px 16px 12px' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
        <span style={{ fontSize: 28, fontWeight: 700, letterSpacing: -0.3 }}>{total}</span>
        <span style={{ fontSize: 15, color: LABEL2 }}>min walked this week</span>
      </div>
      <div role="img" aria-label={week.map((x) => `${x.label} ${x.min} minutes`).join(', ')}
        style={{ display: 'flex', alignItems: 'flex-end', gap: 10, height: 96, marginTop: 12 }}>
        {week.map((x) => {
          const isToday = x.iso === today
          return (
            <div key={x.iso} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, height: '100%', justifyContent: 'flex-end' }}>
              {x.min > 0 && <span style={{ fontSize: 11, color: LABEL2, fontVariantNumeric: 'tabular-nums' }}>{x.min}</span>}
              <div style={{ width: '100%', maxWidth: 26, height: `${Math.max(x.min ? 8 : 4, (x.min / max) * 64)}px`, borderRadius: 6, background: x.min ? (isToday ? TINT : 'rgba(255,77,158,0.35)') : FILL, transition: 'height 400ms cubic-bezier(.2,.9,.25,1.05)' }} />
              <span style={{ fontSize: 12, fontWeight: isToday ? 700 : 500, color: isToday ? TINT_TEXT : LABEL2 }}>{x.label}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// A tiny drawing of the route from its stored points (no map needed)
function RouteSketch({ points, color = TINT, size = 44 }) {
  if (!points?.length) return <span style={{ width: size, height: size, borderRadius: 10, background: FILL, flexShrink: 0 }} />
  const lat0 = points[0][1] * Math.PI / 180
  const xy = points.map(([lng, lat]) => [lng * Math.cos(lat0), -lat])
  const xs = xy.map((p) => p[0]); const ys = xy.map((p) => p[1])
  const minX = Math.min(...xs); const minY = Math.min(...ys)
  const span = Math.max(Math.max(...xs) - minX, Math.max(...ys) - minY) || 1
  const pad = 7; const inner = size - pad * 2
  const offX = (inner - ((Math.max(...xs) - minX) / span) * inner) / 2
  const offY = (inner - ((Math.max(...ys) - minY) / span) * inner) / 2
  const pts = xy.map(([x, y]) => [pad + offX + ((x - minX) / span) * inner, pad + offY + ((y - minY) / span) * inner])
  const last = pts[pts.length - 1]
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" style={{ flexShrink: 0, borderRadius: 10, background: 'var(--fill)' }}>
      <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={color} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={pts[0][0]} cy={pts[0][1]} r="2.6" fill="#fff" stroke={color} strokeWidth="1.6" />
      <circle cx={last[0]} cy={last[1]} r="3.2" fill={color} />
    </svg>
  )
}

const TextField = ({ value, onChange, placeholder, label, tel }) => (
  <label style={{ display: 'flex', alignItems: 'center', minHeight: 50, padding: '0 16px', gap: 12, position: 'relative' }}>
    <span style={{ fontSize: 17, width: 70, flexShrink: 0 }}>{label}</span>
    <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={label}
      type="search" inputMode={tel ? 'tel' : 'text'} autoComplete="off" autoCorrect="off" spellCheck={false} data-1p-ignore data-lpignore="true" name={tel ? 'hp-reach' : 'hp-who'}
      style={{ flex: 1, minWidth: 0, border: 'none', background: 'transparent', fontSize: 17, color: 'var(--label)', outline: 'none' }} />
  </label>
)

const linkStyle = { border: 'none', background: 'none', color: TINT_TEXT, fontSize: 17, padding: 0, cursor: 'pointer', transform: 'none' }

export default function YouScreen({
  userName, avatarSrc, avatarId, plans, allPlans = plans, savedRoutes, saved, walkLog, ledger, redeemed, settings,
  onEditPlan, onDeletePlan, onPlan, onRemoveRoute, onToggleSave, onOpenRoute, onWalkAgain,
  onRedeem, onSaveProfile, onSettings, onReset,
}) {
  const [editing, setEditing] = useState(false)
  const [badge, setBadge] = useState(null)
  const [reward, setReward] = useState(null) // { r, code? }
  const [walkOpen, setWalkOpen] = useState(null)
  const [contactOpen, setContactOpen] = useState(false)
  const [contactDraft, setContactDraft] = useState({ label: '', phone: '' })
  const [resetOpen, setResetOpen] = useState(false)
  const [showAllLedger, setShowAllLedger] = useState(false)

  const stats = useMemo(() => computeStats(walkLog, allPlans), [walkLog, allPlans])
  const balance = ledger.reduce((n, l) => n + l.amount, 0)
  const items = savedItems(saved)
  const since = walkLog.length ? new Date(Math.min(...walkLog.map((w) => w.at))) : new Date()
  const history = [...walkLog].sort((a, b) => b.at - a.at)
  const earned = BADGES.filter((b) => b.value(stats) >= b.goal).length
  const contact = settings.contact

  return (
    <div style={{ height: '100%', overflowY: 'auto', padding: '0 16px 120px', background: 'var(--bg)', scrollbarWidth: 'none' }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', padding: '14px 0 10px' }}>
        <h1 style={{ margin: 0, fontSize: 34, fontWeight: 700, letterSpacing: -0.4 }}>You</h1>
      </div>

      {/* ---------- header + stats ---------- */}
      <Group>
        <button onClick={() => setEditing(true)} aria-label="Edit your name and character"
          style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 14, padding: '16px 16px 14px', background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer', transform: 'none' }}>
          <span style={{ width: 68, height: 68, borderRadius: 999, background: 'linear-gradient(180deg, var(--sheet-tint), var(--tint-soft))', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 }}>
            <Buddy id={avatarId || DEFAULT_BUDDY} size={46} pose="idle" style={{ marginBottom: 3 }} />
          </span>
          <span style={{ flex: 1, minWidth: 0 }}>
            <span style={{ display: 'block', fontSize: 22, fontWeight: 700, letterSpacing: -0.2, color: 'var(--label)' }}>{userName || 'Friend'}</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 15, color: LABEL2 }}><Icon name="pin" size={14} /> Downtown San José</span>
            <span style={{ display: 'block', fontSize: 13, color: LABEL2, marginTop: 1 }}>Walking since {since.toLocaleDateString([], { month: 'short', year: 'numeric' })}</span>
          </span>
          <Icon name="chevron" size={16} color={LABEL3} stroke={2.4} />
        </button>
        <div style={{ display: 'flex', boxShadow: `inset 0 0.5px 0 ${SEP}` }}>
          {[[stats.walks, stats.walks === 1 ? 'walk' : 'walks'], [stats.miles.toFixed(1), 'miles'], [balance, 'tokens'], [stats.streak, 'day streak']].map(([v, l], i) => (
            <div key={l} style={{ flex: 1, textAlign: 'center', padding: '12px 2px', boxShadow: i ? `inset 0.5px 0 0 ${SEP}` : 'none' }}>
              <div style={{ fontSize: 22, fontWeight: 700, color: i === 2 ? TINT_TEXT : 'var(--label)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 3, fontVariantNumeric: 'tabular-nums' }}>
                {i === 3 && stats.streak > 0 && <Icon name="flame" size={17} color="#FF9500" />}{v}
              </div>
              <div style={{ fontSize: 13, color: LABEL2, whiteSpace: 'nowrap' }}>{l}</div>
            </div>
          ))}
        </div>
      </Group>

      <SectionHeader>This week</SectionHeader>
      <Group footer={walkLog.length ? null : 'Finish a walk on Explore and your minutes show up here.'}>
        <WeekChart log={walkLog} />
      </Group>

      <SectionHeader action={<button onClick={() => onPlan()} style={{ border: 'none', background: 'none', color: TINT_TEXT, fontSize: 17, padding: '12px 0 12px 12px', margin: '-12px 0', cursor: 'pointer', transform: 'none' }}>New plan</button>}>Upcoming</SectionHeader>
      {plans.length === 0 ? (
        <Group>
          <div style={{ padding: '22px 16px', textAlign: 'center' }}>
            <div style={{ fontSize: 17, fontWeight: 600 }}>No plans yet</div>
            <div style={{ fontSize: 15, color: LABEL2, marginTop: 2 }}>Plan a walk and it shows up here and on Explore.</div>
            <Button size={40} onClick={() => onPlan()} style={{ marginTop: 12 }}><Icon name="calendar" size={16} /> Plan a walk</Button>
          </div>
        </Group>
      ) : (
        <Group footer="Swipe left on a plan to delete it.">
          {plans.map((p, i) => (
            <SwipeRow key={p.id} label={p.to?.name} onDelete={() => onDeletePlan(p.id)}>
              <Row leading={<Tile icon="calendar" />} title={p.walkTitle || p.to?.name}
                subtitle={`${whenLabel(p.date, p.time)} · ${p.isPublic ? 'Neighbors' : 'Just me'}`}
                chevron last={i === plans.length - 1} onClick={() => onEditPlan(p)} />
            </SwipeRow>
          ))}
        </Group>
      )}

      {/* ---------- badges ---------- */}
      <SectionHeader action={<span style={{ fontSize: 15, color: LABEL2 }}>{earned} of {BADGES.length}</span>}>Badges</SectionHeader>
      <Group>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', padding: '8px 4px' }}>
          {BADGES.map((b) => {
            const v = Math.min(b.value(stats), b.goal)
            const done = v >= b.goal
            return (
              <button key={b.id} onClick={() => setBadge(b)} className="hp-press" aria-label={`${b.title}, ${done ? 'earned' : `${v} of ${b.goal}`}`}
                style={{ border: 'none', background: 'none', padding: '10px 4px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                <span style={{ width: 58, height: 58, borderRadius: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative',
                  background: done ? TINT : FILL, color: done ? '#fff' : LABEL3, boxShadow: done ? '0 4px 12px rgba(255,77,158,0.35), inset 0 0 0 3px rgba(255,255,255,0.35)' : 'none' }}>
                  <Icon name={b.icon} size={26} />
                  {!done && b.goal > 1 && (
                    <svg width="58" height="58" viewBox="0 0 58 58" aria-hidden="true" style={{ position: 'absolute', inset: 0 }}>
                      <circle cx="29" cy="29" r="27" fill="none" stroke={TINT} strokeWidth="2.5" strokeLinecap="round"
                        strokeDasharray={2 * Math.PI * 27} strokeDashoffset={2 * Math.PI * 27 * (1 - v / b.goal)} transform="rotate(-90 29 29)" />
                    </svg>
                  )}
                </span>
                <span style={{ fontSize: 13, fontWeight: 600, color: done ? 'var(--label)' : LABEL2, textAlign: 'center', lineHeight: 1.2 }}>{b.title}</span>
                {!done && <span style={{ fontSize: 11, color: LABEL2, marginTop: -4 }}>{b.goal > 1 ? `${v}/${b.goal}` : 'Locked'}</span>}
              </button>
            )
          })}
        </div>
      </Group>

      {/* ---------- token wallet ---------- */}
      <SectionHeader>Tokens</SectionHeader>
      <Group>
        <div style={{ padding: '16px 16px 12px', display: 'flex', alignItems: 'center', gap: 14 }}>
          <span style={{ width: 48, height: 48, borderRadius: 14, background: 'rgba(255,77,158,0.12)', color: TINT, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="sparkle" size={26} /></span>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 34, fontWeight: 700, letterSpacing: -0.4, lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>{balance}</div>
            <div style={{ fontSize: 13, color: LABEL2, marginTop: 3 }}>10 for every walk, more for each stop</div>
          </div>
        </div>
        {ledger.length === 0 ? (
          <Row leading={<Tile icon="walk" bg={FILL} color={LABEL2} />} title="No tokens yet" subtitle="Walk somewhere and add a stop or two" last />
        ) : (
          [...ledger].reverse().slice(0, showAllLedger ? 50 : 4).map((l, i, arr) => (
            <Row key={l.id} leading={<Tile icon={l.amount < 0 ? 'gift' : l.kind === 'stop' ? 'flag' : 'walk'} bg={l.amount < 0 ? 'rgba(255,149,0,0.14)' : 'rgba(255,77,158,0.12)'} color={l.amount < 0 ? 'var(--warn-text)' : TINT} />}
              title={l.label} subtitle={whenLabel(dayISO(l.at), new Date(l.at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }))}
              detail={<span style={{ color: l.amount < 0 ? 'var(--label)' : 'var(--green-text)', fontWeight: 600 }}>{l.amount > 0 ? '+' : '−'}{Math.abs(l.amount)}</span>}
              last={i === arr.length - 1 && ledger.length <= 4} />
          ))
        )}
        {ledger.length > 4 && (
          <Row title={<span style={{ color: TINT_TEXT }}>{showAllLedger ? 'Show less' : `Show all ${ledger.length}`}</span>} onClick={() => setShowAllLedger((v) => !v)} last />
        )}
      </Group>

      <SectionHeader>Rewards</SectionHeader>
      <Group footer="Perks from local spots along your walks. Show the code at the counter.">
        {REWARDS.map((r, i) => {
          const can = balance >= r.cost
          return (
            <Row key={r.id} leading={<Tile icon={r.icon} color={r.color} />} title={r.title}
              subtitle={can ? r.where : `${r.cost - balance} more tokens · ${r.where}`} last={i === REWARDS.length - 1 && !redeemed.length}>
              <Button size={32} kind={can ? 'primary' : 'gray'} disabled={!can} onClick={() => setReward({ r })} style={{ padding: '0 12px' }} aria-label={`Redeem ${r.title} for ${r.cost} tokens`}>
                {r.cost}
              </Button>
            </Row>
          )
        })}
        {redeemed.length > 0 && (
          <div style={{ boxShadow: `inset 0 0.5px 0 ${SEP}`, padding: '10px 16px 12px' }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: LABEL2, textTransform: 'uppercase', marginBottom: 6 }}>Your codes</div>
            {[...redeemed].reverse().map((c) => (
              <div key={c.code} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '5px 0' }}>
                <Icon name="ticket" size={18} color={TINT} />
                <span style={{ flex: 1, fontSize: 15 }}>{c.title}</span>
                <span style={{ fontFamily: 'ui-monospace, SF Mono, Menlo, monospace', fontSize: 15, fontWeight: 600, letterSpacing: 0.5 }}>{c.code}</span>
              </div>
            ))}
          </div>
        )}
      </Group>

      {/* ---------- history ---------- */}
      <SectionHeader>History</SectionHeader>
      <Group footer={history.length ? 'Tap a walk to do it again.' : null}>
        {history.length === 0
          ? <Row leading={<Tile icon="walk" bg={FILL} color={LABEL2} />} title="No walks yet" subtitle="Your finished walks will be listed here" last />
          : history.slice(0, 12).map((w, i, arr) => (
            <Row key={w.id} leading={<RouteSketch points={w.points} color={w.color || TINT} />} title={`To ${w.to}`}
              subtitle={`${whenLabel(w.date)} · ${Math.max(1, Math.round(w.seconds / 60))} min · ${(w.meters / MI).toFixed(1)} mi${w.stops?.length ? ` · ${w.stops.length} stop${w.stops.length > 1 ? 's' : ''}` : ''}`}
              detail={<span style={{ fontSize: 15, color: TINT_TEXT, fontWeight: 600 }}>+{w.tokens}</span>}
              chevron last={i === arr.length - 1} onClick={() => setWalkOpen(w)} />
          ))}
      </Group>

      <SectionHeader>Saved walks</SectionHeader>
      <Group footer={savedRoutes.length ? null : 'Finish a walk and tap Save walk to keep it here.'}>
        {savedRoutes.length === 0
          ? <Row leading={<Tile icon="walk" bg="var(--fill)" color={LABEL2} />} title="No saved walks yet" last />
          : savedRoutes.map((r, i) => (
            <SwipeRow key={`${r.name}-${i}`} label={r.name} onDelete={() => onRemoveRoute(i)}>
              <Row leading={<Tile icon="walk" color={r.color || TINT} />} title={r.name} subtitle={`${r.duration} · ${r.distance}`} chevron
                last={i === savedRoutes.length - 1} onClick={() => onOpenRoute(r)} />
            </SwipeRow>
          ))}
      </Group>

      <SectionHeader>Saved events and walks</SectionHeader>
      <Group footer={items.length ? null : 'Tap the heart on anything in Community to save it.'}>
        {items.length === 0
          ? <Row leading={<Tile icon="heart" bg="var(--fill)" color={LABEL2} />} title="Nothing saved yet" last />
          : items.map((it, i) => (
            <Row key={it.id} leading={<Tile icon={it.kind === 'walk' ? 'tabPeople' : 'calendar'} bg="rgba(255,77,158,0.12)" />} title={it.title} subtitle={it.sub} last={i === items.length - 1}>
              <button onClick={() => onToggleSave(it.id)} aria-label={`Unsave ${it.title}`} className="hp-press"
                style={{ width: 44, height: 44, marginRight: -6, border: 'none', background: 'none', color: TINT, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0, cursor: 'pointer' }}>
                <Icon name="heartFill" size={20} />
              </button>
            </Row>
          ))}
      </Group>

      {/* ---------- settings ---------- */}
      <SectionHeader>Settings</SectionHeader>
      <Group>
        <Row leading="person" title="Name and character" detail={userName || 'Friend'} chevron onClick={() => setEditing(true)} />
        <div style={{ position: 'relative', padding: '10px 16px 12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
            <span style={{ width: 30, height: 30, borderRadius: 8, background: '#5856D6', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="tabPeople" size={17} /></span>
            <span style={{ fontSize: 17 }}>Who can join new plans</span>
          </div>
          <SegmentedControl label="Who can join new plans" value={settings.defaultPublic ? 'n' : 'm'} onChange={(v) => onSettings({ defaultPublic: v === 'n' })}
            options={[{ value: 'm', label: 'Just me', icon: 'lock' }, { value: 'n', label: 'Neighbors', icon: 'globe' }]} />
          <span aria-hidden="true" style={{ position: 'absolute', left: 58, right: 0, bottom: 0, height: 0.5, background: SEP }} />
        </div>
        <Row leading="message" leadingColor="#34C759" title="Trusted contact" subtitle={contact?.phone ? `${contact.label || 'Contact'} · ${contact.phone}` : 'Text someone your route from a walk'}
          chevron onClick={() => { setContactDraft({ label: contact?.label || '', phone: contact?.phone || '' }); setContactOpen(true) }} />
        <Row leading="refresh" leadingColor="#8E8E93" title="Replay the welcome" chevron onClick={() => { window.location.search = '?onboarding' }} />
        <Row leading="trash" leadingColor="#FF3B30" title="Reset my data" danger last onClick={() => setResetOpen(true)} />
      </Group>
      <div style={{ fontSize: 13, color: LABEL2, margin: '6px 16px 0', lineHeight: 1.35 }}>Everything is stored on this phone only. Nothing is sent anywhere.</div>
      <div className="credit-you" style={{ textAlign: 'center', marginTop: 20 }}><bm-credit /></div>

      {/* ---------- sheets ---------- */}
      <EditProfileSheet open={editing} onClose={() => setEditing(false)} name={userName} avatarId={avatarId} onSave={onSaveProfile} />

      <ModalSheet open={Boolean(badge)} onClose={() => setBadge(null)} detent="medium" label={badge?.title || 'Badge'}>
        {badge && (() => {
          const v = Math.min(badge.value(stats), badge.goal); const done = v >= badge.goal
          return (
            <div style={{ textAlign: 'center', paddingTop: 24 }}>
              <span style={{ width: 104, height: 104, margin: '0 auto', borderRadius: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', background: done ? TINT : FILL, color: done ? '#fff' : LABEL3, boxShadow: done ? '0 8px 24px rgba(255,77,158,0.4), inset 0 0 0 5px rgba(255,255,255,0.35)' : 'none', animation: 'hpPop .45s cubic-bezier(.2,.9,.25,1.3)' }}>
                <Icon name={badge.icon} size={48} />
              </span>
              <h2 style={{ margin: '18px 0 4px', fontSize: 22, fontWeight: 700 }}>{badge.title}</h2>
              <div style={{ fontSize: 17, color: LABEL2 }}>{badge.about}</div>
              <div style={{ display: 'inline-block', marginTop: 16, padding: '6px 14px', borderRadius: 999, fontSize: 15, fontWeight: 600, background: done ? 'rgba(52,199,89,0.14)' : FILL, color: done ? 'var(--green-text)' : 'var(--label)' }}>
                {done ? 'Earned' : `${v} of ${badge.goal}`}
              </div>
            </div>
          )
        })()}
      </ModalSheet>

      <ModalSheet open={Boolean(reward)} onClose={() => setReward(null)} detent="medium" label="Redeem reward"
        footer={reward && (reward.code
          ? <Button onClick={() => setReward(null)} style={{ width: '100%' }}>Done</Button>
          : <div style={{ display: 'flex', gap: 10 }}>
              <Button kind="gray" onClick={() => setReward(null)} style={{ flex: 1 }}>Not now</Button>
              <Button onClick={() => setReward({ ...reward, code: onRedeem(reward.r) })} style={{ flex: 1 }}>Redeem</Button>
            </div>)}>
        {reward && (
          <div style={{ textAlign: 'center', paddingTop: 20 }}>
            <span style={{ width: 72, height: 72, margin: '0 auto', borderRadius: 20, background: reward.r.color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name={reward.r.icon} size={36} /></span>
            <h2 style={{ margin: '16px 0 2px', fontSize: 22, fontWeight: 700 }}>{reward.r.title}</h2>
            <div style={{ fontSize: 15, color: LABEL2 }}>{reward.r.where}</div>
            {reward.code ? (
              <div style={{ marginTop: 22, background: 'var(--card)', borderRadius: 22, padding: '18px 16px', animation: 'hpPop .4s cubic-bezier(.2,.9,.25,1.3)' }}>
                <div style={{ fontSize: 13, color: LABEL2, textTransform: 'uppercase', fontWeight: 600 }}>Your code</div>
                <div style={{ fontFamily: 'ui-monospace, SF Mono, Menlo, monospace', fontSize: 30, fontWeight: 700, letterSpacing: 2, marginTop: 4 }}>{reward.code}</div>
                <div style={{ fontSize: 13, color: LABEL2, marginTop: 6 }}>Saved under Your codes. {balance} tokens left.</div>
              </div>
            ) : (
              <div style={{ fontSize: 17, marginTop: 22 }}>Use <b>{reward.r.cost} tokens</b>? You’ll have {balance - reward.r.cost} left.</div>
            )}
          </div>
        )}
      </ModalSheet>

      <ModalSheet open={Boolean(walkOpen)} onClose={() => setWalkOpen(null)} detent="medium" label="Past walk"
        footer={walkOpen && <Button onClick={() => { const w = walkOpen; setWalkOpen(null); onWalkAgain(w) }} style={{ width: '100%' }}><Icon name="walk" size={18} /> Walk it again</Button>}>
        {walkOpen && (
          <div style={{ paddingTop: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'center' }}><RouteSketch points={walkOpen.points} color={walkOpen.color || TINT} size={150} /></div>
            <h2 style={{ margin: '14px 0 2px', fontSize: 22, fontWeight: 700, textAlign: 'center' }}>To {walkOpen.to}</h2>
            <div style={{ fontSize: 15, color: LABEL2, textAlign: 'center' }}>From {walkOpen.from} · {whenLabel(walkOpen.date, new Date(walkOpen.at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }))}</div>
            <div style={{ display: 'flex', background: 'var(--card)', borderRadius: 18, marginTop: 14 }}>
              {[[`${Math.max(1, Math.round(walkOpen.seconds / 60))}`, 'min'], [(walkOpen.meters / MI).toFixed(1), 'miles'], [walkOpen.stops?.length || 0, 'stops'], [`+${walkOpen.tokens}`, 'tokens']].map(([v, l], i) => (
                <div key={l} style={{ flex: 1, textAlign: 'center', padding: '10px 2px', boxShadow: i ? `inset 0.5px 0 0 ${SEP}` : 'none' }}>
                  <div style={{ fontSize: 20, fontWeight: 700, color: i === 3 ? TINT_TEXT : 'var(--label)' }}>{v}</div>
                  <div style={{ fontSize: 13, color: LABEL2 }}>{l}</div>
                </div>
              ))}
            </div>
            {walkOpen.stops?.length > 0 && (
              <div style={{ fontSize: 15, color: LABEL2, marginTop: 10, textAlign: 'center' }}>Stopped at {walkOpen.stops.map((s) => s.label).join(', ')}</div>
            )}
          </div>
        )}
      </ModalSheet>

      <ModalSheet open={contactOpen} onClose={() => setContactOpen(false)} detent="medium" label="Trusted contact"
        footer={<div style={{ display: 'flex', gap: 10 }}>
          {contact?.phone && <Button kind="gray" onClick={() => { onSettings({ contact: null }); setContactOpen(false) }} style={{ flex: 1 }}>Remove</Button>}
          <Button disabled={!contactDraft.phone.trim()} onClick={() => { onSettings({ contact: { label: contactDraft.label.trim(), phone: contactDraft.phone.trim() } }); setContactOpen(false) }} style={{ flex: 1 }}>Save</Button>
        </div>}>
        <h2 style={{ margin: '8px 0 4px', fontSize: 22, fontWeight: 700, textAlign: 'center' }}>Trusted contact</h2>
        <div style={{ fontSize: 15, color: LABEL2, textAlign: 'center', margin: '0 12px 16px' }}>During a walk, the Safety sheet gets a button that opens Messages with your route and arrival time for them. You still press Send.</div>
        <Group>
          <TextField label="Who" value={contactDraft.label} onChange={(v) => setContactDraft((d) => ({ ...d, label: v }))} placeholder="Mom, a roommate…" />
          <div style={{ height: 0.5, background: SEP, marginLeft: 16 }} />
          <TextField label="Number" tel value={contactDraft.phone} onChange={(v) => setContactDraft((d) => ({ ...d, phone: v }))} placeholder="(408) 555-0134" />
        </Group>
      </ModalSheet>

      <ModalSheet open={resetOpen} onClose={() => setResetOpen(false)} detent="medium" label="Reset my data"
        footer={<div style={{ display: 'flex', gap: 10 }}>
          <Button kind="gray" onClick={() => setResetOpen(false)} style={{ flex: 1 }}>Cancel</Button>
          <Button onClick={() => { onReset(); setResetOpen(false) }} style={{ flex: 1, background: '#FF3B30' }}>Reset</Button>
        </div>}>
        <div style={{ textAlign: 'center', paddingTop: 24 }}>
          <span style={{ width: 64, height: 64, margin: '0 auto', borderRadius: 999, background: 'rgba(255,59,48,0.12)', color: '#FF3B30', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="trash" size={30} /></span>
          <h2 style={{ margin: '16px 0 4px', fontSize: 22, fontWeight: 700 }}>Reset everything?</h2>
          <div style={{ fontSize: 17, color: LABEL2, margin: '0 8px' }}>This clears your plans, walk history, tokens, codes, saved items and settings on this phone. It can’t be undone.</div>
        </div>
      </ModalSheet>
    </div>
  )
}
