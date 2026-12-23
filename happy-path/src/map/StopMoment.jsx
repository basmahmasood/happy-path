// Shown when a walker reaches a stop they added: a little celebration, tokens,
// then the walk carries on by itself after a 5-second countdown (or when they're ready).
import { useEffect, useState } from 'react'
import { Icon } from './icons'
import Buddy from '../crew/Buddy'
import confettiSvg from '../../hp_assets/welcome/confetti.svg'

const SECONDS = 5
const reduceMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

function useCountUp(to, ms = 700) {
  const [n, setN] = useState(reduceMotion() ? to : 0)
  useEffect(() => {
    if (reduceMotion()) { setN(to); return }
    let raf
    const t0 = performance.now()
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / ms)
      setN(Math.round(to * (1 - Math.pow(1 - p, 3))))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [to, ms])
  return n
}

export default function StopMoment({ stop, color, destination, balance, onContinue, buddyId = 7 }) {
  const [left, setLeft] = useState(SECONDS)
  const [held, setHeld] = useState(false)
  const earned = useCountUp(stop.tokens)

  useEffect(() => {
    if (held) return
    if (left <= 0) { onContinue(); return }
    const t = setTimeout(() => setLeft((s) => s - 1), 1000)
    return () => clearTimeout(t)
  }, [left, held]) // eslint-disable-line react-hooks/exhaustive-deps

  const R = 15
  const C = 2 * Math.PI * R
  return (
    <div className="glass" role="alertdialog" aria-label={`You reached ${stop.label}`}
      style={{ position: 'absolute', left: 12, right: 12, bottom: 22, zIndex: 40, borderRadius: 30, padding: '18px 18px 16px', textAlign: 'center', animation: 'hpUp .45s cubic-bezier(.2,.9,.25,1.15)' }}>
      <img src={confettiSvg} alt="" aria-hidden="true"
        style={{ position: 'absolute', left: '50%', top: -58, width: 150, marginLeft: -75, pointerEvents: 'none', animation: 'hpPop .6s cubic-bezier(.2,.9,.25,1.3)' }} />
      {/* Your character hops for joy next to the stop */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 10 }}>
        <Buddy id={buddyId} pose="cheer" size={50} />
        <span style={{ width: 60, height: 60, borderRadius: 999, background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 6px 18px ${color}55`, animation: 'hpPop .5s cubic-bezier(.2,.9,.25,1.4)' }}>
          <Icon name={stop.kind} size={30} />
        </span>
      </div>
      <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: -0.2, marginTop: 10 }}>You made it to {stop.label}!</div>
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginTop: 6 }}>
        <span style={{ fontSize: 17, fontWeight: 700, color: 'var(--tint-text)', background: 'rgba(255,77,158,0.12)', borderRadius: 999, padding: '4px 12px' }} aria-live="polite">+{earned} tokens</span>
        <span style={{ fontSize: 15, color: 'var(--label-2)' }}>{balance} total</span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 12, fontSize: 15, color: 'var(--label-strong)', minHeight: 34 }}>
        {held ? (
          <><Icon name="pause" size={16} /> Take your time. Your walk is waiting.</>
        ) : (
          <>
            <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
              <circle cx="17" cy="17" r={R} fill="none" stroke="rgba(118,118,128,0.2)" strokeWidth="3" />
              <circle cx="17" cy="17" r={R} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round"
                strokeDasharray={C} strokeDashoffset={C * (1 - left / SECONDS)} transform="rotate(-90 17 17)"
                style={{ transition: 'stroke-dashoffset 1s linear' }} />
              <text x="17" y="21.5" textAnchor="middle" fontSize="13" fontWeight="700" fill="currentColor">{left}</text>
            </svg>
            <span>Back to {destination}</span>
          </>
        )}
      </div>

      <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
        <button onClick={() => (held ? onContinue() : setHeld(true))} className="hp-press"
          style={{ flex: 1, height: 50, borderRadius: 999, border: 'none', background: 'var(--fill)', color: 'var(--label)', fontSize: 17, fontWeight: 600, cursor: 'pointer' }}>
          {held ? 'I’m ready' : 'Stay a bit'}
        </button>
        {!held && (
          <button onClick={onContinue} className="hp-press"
            style={{ flex: 1, height: 50, borderRadius: 999, border: 'none', background: '#FF4D9E', color: '#fff', fontSize: 17, fontWeight: 600, cursor: 'pointer' }}>
            Keep going
          </button>
        )}
      </div>
    </div>
  )
}
