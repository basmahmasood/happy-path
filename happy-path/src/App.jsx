// Stroll: three tabs (Explore · Community · You) and a Plan sheet that opens over any of them.
import { useCallback, useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import './styles/global.css'
import SafeMapView from './SafeMapView'
import CommunityScreen from './screens/CommunityScreen'
import YouScreen from './screens/YouScreen'
import PlanSheet, { newDraft } from './plan/PlanSheet'
import Onboarding from './Onboarding'
import { Icon } from './map/icons'
import { usePersisted, Toast, TINT_TEXT } from './ui/kit'
import { localISO } from './data/walks'
import { avatarById, MASCOT } from './data/avatars'
import { makeCode } from './data/rewards'

const TABS = [
  { id: 'explore', label: 'Explore', icon: 'tabMap' },
  { id: 'community', label: 'Community', icon: 'tabPeople' },
  { id: 'you', label: 'You', icon: 'tabPerson' },
]

// "07:30 PM" → minutes after midnight, for sorting
const minutesOf = (t = '') => {
  const m = t.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i)
  if (!m) return 0
  return ((parseInt(m[1], 10) % 12) + (/pm/i.test(m[3]) ? 12 : 0)) * 60 + parseInt(m[2], 10)
}
const byWhen = (a, b) => (a.date || '').localeCompare(b.date || '') || minutesOf(a.time) - minutesOf(b.time)

export default function App() {
  const [tab, setTab] = useState('explore')
  const [customPath, setCustomPath] = useState(null) // a route for Explore to open
  const [plans, setPlans] = usePersisted('hp_plans', [])
  const [savedRoutes, setSavedRoutes] = usePersisted('hp_saved_routes', [])
  const [saved, setSaved] = usePersisted('hp_saved_items', [])
  const [walkLog, setWalkLog] = usePersisted('hp_walk_log', [])
  const [ledger, setLedger] = usePersisted('hp_ledger', [])
  const [redeemed, setRedeemed] = usePersisted('hp_redeemed', [])
  const [settings, setSettings] = usePersisted('hp_settings', { defaultPublic: false, contact: null })
  const [planOpen, setPlanOpen] = useState(false)
  const [planDraft, setPlanDraft] = useState(null)

  // Onboarding plays on the first visit only. Add ?onboarding to the URL to see it again.
  const [showOnboarding, setShowOnboarding] = useState(() => {
    try {
      if (new URLSearchParams(window.location.search).has('onboarding')) return true
      return localStorage.getItem('hp_onboarded') !== 'true'
    } catch { return true }
  })
  // Name and character from onboarding (or Edit profile). Only the avatar id is stored.
  const readProfile = () => {
    try { return { name: localStorage.getItem('userName') || 'Friend', avatar: avatarById(JSON.parse(localStorage.getItem('userAvatar') || 'null')) } } catch { return { name: 'Friend', avatar: null } }
  }
  const [profile, setProfile] = useState(readProfile)
  const completeOnboarding = () => {
    try { localStorage.setItem('hp_onboarded', 'true') } catch {}
    setProfile(readProfile())
    setShowOnboarding(false)
  }

  // The page itself never scrolls (body is overflow:hidden), but focusing a field or moving the map
  // can still nudge it on short screens, which cuts off the top of the app. Pin it back.
  useEffect(() => {
    const pin = () => {
      if (document.body.scrollTop) document.body.scrollTop = 0
      if (window.scrollY) window.scrollTo(0, 0)
    }
    document.body.addEventListener('scroll', pin)
    window.addEventListener('scroll', pin)
    return () => { document.body.removeEventListener('scroll', pin); window.removeEventListener('scroll', pin) }
  }, [])

  const sortedPlans = useMemo(() => [...plans].sort(byWhen), [plans])
  // Upcoming = later today or after. A plan stays for 30 minutes after its time, then drops off.
  const today = localISO(new Date())
  const nowMin = new Date().getHours() * 60 + new Date().getMinutes()
  const upcoming = sortedPlans.filter((p) => {
    const d = p.date || today
    return d > today || (d === today && minutesOf(p.time) >= nowMin - 30)
  })
  const [toast, setToast] = useState(null)
  const say = (t) => setToast({ id: Date.now(), ...t })

  const go = (id) => { if (id !== 'explore') setCustomPath(null); setTab(id) }

  // ---------- Plan sheet ----------
  const openPlan = useCallback((patch = {}) => {
    const clean = Object.fromEntries(Object.entries(patch || {}).filter(([, v]) => v !== undefined))
    setPlanDraft(clean.id ? clean : newDraft({ isPublic: settings.defaultPublic, ...clean }))
    setPlanOpen(true)
  }, [settings.defaultPublic])
  const savePlan = (plan) => setPlans((list) => [...list.filter((p) => p.id !== plan.id), plan])
  const deletePlan = (id) => {
    const gone = plans.find((p) => p.id === id)
    setPlans((list) => list.filter((p) => p.id !== id))
    if (gone) say({ text: 'Plan deleted', icon: 'trash', action: 'Undo', onAction: () => setPlans((list) => [...list, gone]) })
  }

  const walkTo = (path) => { setCustomPath({ ...path, at: Date.now() }); setTab('explore') }
  const walkPlan = (plan) => {
    setPlanOpen(false)
    walkTo({
      startLocation: plan.from?.isMe ? 'My location' : plan.from?.name,
      startCoord: plan.from?.isMe ? undefined : plan.from?.coord,
      endLocation: plan.to?.name, endCoord: plan.to?.coord, endKind: plan.to?.kind,
      // A neighbor walk you joined: the group walks with you on the map
      group: plan.walkId ? { title: plan.walkTitle || 'Neighbor walk' } : null,
    })
  }
  // ---------- tokens, walk log, profile ----------
  const balance = ledger.reduce((n, l) => n + l.amount, 0)
  const earn = ({ label, amount, kind }) => setLedger((l) => [...l, { id: `t-${Date.now()}-${l.length}`, at: Date.now(), label, amount, kind }])
  const redeem = (r) => {
    const code = makeCode()
    setLedger((l) => [...l, { id: `t-${Date.now()}`, at: Date.now(), label: r.title, amount: -r.cost, kind: 'reward' }])
    setRedeemed((list) => [...list, { id: r.id, title: r.title, code, at: Date.now() }])
    return code
  }
  const saveProfile = ({ name, avatarId }) => {
    try { localStorage.setItem('userName', name); localStorage.setItem('userAvatar', JSON.stringify({ id: avatarId })) } catch {}
    setProfile(readProfile())
  }
  const resetData = () => {
    setPlans([]); setSavedRoutes([]); setSaved([]); setWalkLog([]); setLedger([]); setRedeemed([])
    setSettings({ defaultPublic: false, contact: null })
    try { localStorage.removeItem('hp_recent_places') } catch {}
  }
  const avatarSrc = profile.avatar?.src || MASCOT

  const toggleSave = (id) => {
    const adding = !saved.includes(id)
    setSaved((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]))
    navigator.vibrate?.(10)
    say(adding
      ? { text: 'Saved to You', icon: 'heartFill', ms: 2500 }
      : { text: 'Removed from saved', icon: 'heart', action: 'Undo', onAction: () => setSaved((list) => [...list, id]) })
  }

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', zIndex: 0, overflow: 'hidden', background: 'var(--bg)', color: 'var(--label)' }}>
      {showOnboarding ? (
        <Onboarding onComplete={completeOnboarding} />
      ) : (
        <>
          {tab === 'explore' && (
            <SafeMapView
              onSeeAllPlans={() => go('you')}
              customPath={customPath}
              userName={profile.name}
              avatarId={profile.avatar?.id}
              tokenBalance={balance}
              contact={settings.contact}
              onEarn={earn}
              onWalkComplete={(w) => setWalkLog((list) => [...list, w])}
              upcoming={upcoming[0]}
              upcomingCount={upcoming.length}
              onPlan={openPlan}
              onWalkPlan={walkPlan}
              onEditPlan={openPlan}
              onSaveRoute={(route) => setSavedRoutes((list) => [...list, route])}
            />
          )}
          {tab === 'community' && (
            <CommunityScreen saved={saved} onToggleSave={toggleSave} plans={plans} myAvatar={profile.avatar?.src}
              onWalkTo={walkTo} onPlan={openPlan} onEditPlan={openPlan} />
          )}
          {tab === 'you' && (
            <YouScreen userName={profile.name} avatarSrc={avatarSrc} avatarId={profile.avatar?.id} plans={upcoming} allPlans={plans} savedRoutes={savedRoutes} saved={saved}
              walkLog={walkLog} ledger={ledger} redeemed={redeemed} settings={settings}
              onSettings={(patch) => setSettings((s) => ({ ...s, ...patch }))} onRedeem={redeem} onSaveProfile={saveProfile} onReset={resetData}
              onWalkAgain={(w) => walkTo({ startLocation: w.fromCoord ? w.from : 'My location', startCoord: w.fromCoord || undefined, endLocation: w.to, endCoord: w.toCoord })}
              onEditPlan={openPlan} onDeletePlan={deletePlan} onPlan={openPlan} onToggleSave={toggleSave}
              onRemoveRoute={(i) => setSavedRoutes((list) => list.filter((_, j) => j !== i))}
              onOpenRoute={(r) => r.toCoord && walkTo({ startLocation: r.fromName || 'My location', startCoord: r.fromCoord || undefined, endLocation: r.toName, endCoord: r.toCoord })} />
          )}

          <PlanSheet open={planOpen} draft={planDraft} onClose={() => setPlanOpen(false)} onSave={savePlan} onWalkNow={walkPlan} onDelete={deletePlan} />
        </>
      )}

      <Toast toast={toast} onDone={() => setToast(null)} />

      {/* Floating glass tab bar, rendered into .bottom-nav (hidden while walking) */}
      {!showOnboarding && document.querySelector('.bottom-nav') && createPortal(
        <nav aria-label="Tabs" className="glass" style={{ display: 'flex', margin: '6px 40px', padding: '6px 8px', borderRadius: 999, height: 64, boxSizing: 'border-box', pointerEvents: 'auto' }}>
          {TABS.map((t) => {
            const on = tab === t.id
            return (
              <button key={t.id} onClick={() => go(t.id)} aria-current={on ? 'page' : undefined} className="tab-item"
                onMouseDown={() => navigator.vibrate?.(10)}
                style={{ flex: 1, background: on ? 'rgba(255,77,158,0.10)' : 'transparent', border: 'none', borderRadius: 999, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2, minHeight: 44, padding: 0, cursor: 'pointer', color: on ? TINT_TEXT : 'var(--label-strong)' }}>
                <Icon name={on ? `${t.icon}Fill` : t.icon} size={24} stroke={1.8} color={on ? '#FF4D9E' : 'currentColor'} />
                <span style={{ fontSize: 10, fontWeight: on ? 600 : 500 }}>{t.label}</span>
              </button>
            )
          })}
        </nav>,
        document.querySelector('.bottom-nav')
      )}
    </div>
  )
}
