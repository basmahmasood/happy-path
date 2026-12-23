// Small iOS building blocks shared by every screen: inset grouped lists, buttons,
// segmented control, large titles, and a localStorage-backed state hook.
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Icon } from '../map/icons'

export const TINT = '#FF4D9E'
export const TINT_TEXT = 'var(--tint-text)' // pink for text on white (passes AA)
export const LABEL2 = 'var(--label-2)'
export const LABEL3 = 'var(--label-3)'
export const SEP = 'var(--sep)'
export const FILL = 'var(--fill)'

// useState that survives a reload
export function usePersisted(key, initial) {
  const [value, setValue] = useState(() => {
    try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : initial } catch { return initial }
  })
  const raw = JSON.stringify(value)
  useEffect(() => {
    try { if (localStorage.getItem(key) !== raw) localStorage.setItem(key, raw) } catch {}
  }, [key, raw])
  // Another tab changed it: take the new value so this tab never writes stale data back
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key !== key) return
      try { setValue(e.newValue ? JSON.parse(e.newValue) : initial) } catch {}
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [key]) // eslint-disable-line react-hooks/exhaustive-deps
  return [value, setValue]
}

export function LargeTitle({ children, trailing }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12, padding: '14px 0 10px' }}>
      <h1 style={{ margin: 0, fontSize: 34, fontWeight: 700, letterSpacing: -0.4, lineHeight: 1.12 }}>{children}</h1>
      {trailing}
    </div>
  )
}

export function SectionHeader({ children, action }) {
  return (
    <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', margin: '22px 4px 6px' }}>
      <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700, letterSpacing: -0.2, color: 'var(--label)' }}>{children}</h2>
      {action}
    </div>
  )
}

export function Group({ children, footer, style }) {
  return (
    <>
      <div style={{ background: 'var(--card)', borderRadius: 22, overflow: 'hidden', ...style }}>{children}</div>
      {footer && <div style={{ fontSize: 13, color: LABEL2, margin: '6px 16px 0', lineHeight: 1.35 }}>{footer}</div>}
    </>
  )
}

// One row in an inset group. leading = icon name or a node.
export function Row({ leading, leadingColor = TINT, title, subtitle, detail, chevron, onClick, last, children, danger }) {
  const Tag = onClick ? 'button' : 'div'
  return (
    <Tag onClick={onClick}
      style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, minHeight: 52, padding: '8px 16px', background: 'none', border: 'none', textAlign: 'left', cursor: onClick ? 'pointer' : 'default', transform: 'none', position: 'relative', color: danger ? '#FF3B30' : 'var(--label)' }}>
      {typeof leading === 'string'
        ? <span style={{ width: 30, height: 30, borderRadius: 8, background: leadingColor, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Icon name={leading} size={17} /></span>
        : leading}
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ display: 'block', fontSize: 17, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{title}</span>
        {subtitle && <span style={{ display: 'block', fontSize: 13, color: LABEL2, marginTop: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{subtitle}</span>}
      </span>
      {detail && <span style={{ fontSize: 17, color: LABEL2, flexShrink: 0 }}>{detail}</span>}
      {children}
      {chevron && <Icon name="chevron" size={16} color={LABEL3} stroke={2.4} />}
      {!last && <span aria-hidden="true" style={{ position: 'absolute', left: leading ? 58 : 16, right: 0, bottom: 0, height: 0.5, background: SEP }} />}
    </Tag>
  )
}

export function Button({ children, onClick, kind = 'primary', disabled, style, size = 50, ...rest }) {
  const looks = {
    primary: { background: TINT, color: '#fff' },
    tinted: { background: 'rgba(255,77,158,0.12)', color: TINT_TEXT },
    gray: { background: FILL, color: 'var(--label)' },
  }[kind]
  return (
    <button onClick={onClick} disabled={disabled} className="hp-press hp-hit" {...rest}
      style={{ height: size, padding: '0 18px', borderRadius: 999, border: 'none', fontSize: size >= 44 ? 17 : 15, fontWeight: 600, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6, cursor: disabled ? 'default' : 'pointer', whiteSpace: 'nowrap', ...looks, ...(disabled ? { background: 'var(--fill-strong)', color: '#AEAEB2' } : null), ...style }}>
      {children}
    </button>
  )
}

export function SegmentedControl({ value, onChange, options, label }) {
  const idx = Math.max(0, options.findIndex((o) => o.value === value))
  return (
    <div role="radiogroup" aria-label={label} style={{ position: 'relative', display: 'flex', background: FILL, borderRadius: 999, padding: 2 }}>
      <div aria-hidden="true" style={{ position: 'absolute', top: 2, bottom: 2, left: `calc(${(100 / options.length) * idx}% + 2px)`, width: `calc(${100 / options.length}% - 4px)`, background: 'var(--card)', borderRadius: 999, boxShadow: '0 3px 8px rgba(0,0,0,0.12), 0 3px 1px rgba(0,0,0,0.04)', transition: 'left 300ms cubic-bezier(.2,.9,.3,1.15)' }} />
      {options.map((o) => (
        <button key={o.value} role="radio" aria-checked={o.value === value} onClick={() => onChange(o.value)} className="hp-hit"
          style={{ position: 'relative', flex: 1, minHeight: 32, background: 'transparent', border: 'none', borderRadius: 999, fontSize: 15, fontWeight: o.value === value ? 600 : 500, color: 'var(--label)', cursor: 'pointer', transform: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
          {o.icon && <Icon name={o.icon} size={15} />}{o.label}
        </button>
      ))}
    </div>
  )
}

export function Chip({ on, children, onClick }) {
  return (
    <button onClick={onClick} aria-pressed={on} className="hp-press hp-hit"
      style={{ height: 34, padding: '0 14px', borderRadius: 999, border: 'none', flexShrink: 0, fontSize: 15, fontWeight: on ? 600 : 500, cursor: 'pointer', background: on ? 'var(--label)' : 'var(--card)', color: on ? 'var(--bg)' : 'var(--label)', boxShadow: on ? 'none' : '0 0 0 0.5px rgba(0,0,0,0.1)' }}>
      {children}
    </button>
  )
}

export function Facepile({ faces, count, label = 'going' }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, color: LABEL2, whiteSpace: 'nowrap', minWidth: 0 }}>
      <span style={{ display: 'flex', flexShrink: 0 }}>
        {faces.slice(0, 3).map((f, i) => <img key={i} src={f} alt="" style={{ width: 24, height: 24, flexShrink: 0, borderRadius: 999, border: '2px solid var(--card)', marginLeft: i ? -8 : 0, background: 'var(--bg)' }} />)}
      </span>
      {count} {label}
    </span>
  )
}

export function HeartButton({ on, onClick, label, size = 44 }) {
  return (
    <button onClick={onClick} aria-pressed={on} aria-label={label} className="hp-press hp-hit"
      style={{ width: size, height: size, borderRadius: 999, border: 'none', background: 'transparent', color: on ? TINT : LABEL2, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0, cursor: 'pointer', flexShrink: 0 }}>
      <Icon name={on ? 'heartFill' : 'heart'} size={22} />
    </button>
  )
}

// "2026-12-22" + "10:30 AM" → "Tomorrow · 10:30 AM"
export const whenLabel = (date, time) => {
  if (!date) return time || ''
  const d = new Date(`${date}T00:00`)
  const today = new Date(); today.setHours(0, 0, 0, 0)
  const diff = Math.round((d - today) / 86400000)
  const day = diff === 0 ? 'Today' : diff === 1 ? 'Tomorrow' : d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })
  const t = (time || '').replace(/^0/, '')
  return t ? `${day} · ${t}` : day
}

// A short message at the bottom of the screen with an optional action (Undo). Clears itself.
export function Toast({ toast, onDone }) {
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(onDone, toast.ms || 5000)
    return () => clearTimeout(t)
  }, [toast]) // eslint-disable-line react-hooks/exhaustive-deps
  const host = typeof document !== 'undefined' && (document.querySelector('.phone-screen') || document.body)
  if (!toast || !host) return null
  return createPortal(
    <div role="status" aria-live="polite" className="glass" key={toast.id}
      style={{ position: 'absolute', left: 16, right: 16, bottom: 96, zIndex: 90, borderRadius: 999, minHeight: 48, padding: '0 8px 0 18px', display: 'flex', alignItems: 'center', gap: 10, animation: 'hpUp .3s cubic-bezier(.2,.9,.25,1.1)' }}>
      {toast.icon && <Icon name={toast.icon} size={18} color={TINT} />}
      <span style={{ flex: 1, fontSize: 15, fontWeight: 500, color: 'var(--label)' }}>{toast.text}</span>
      {toast.action && (
        <button onClick={() => { toast.onAction?.(); onDone() }}
          style={{ minHeight: 44, padding: '0 12px', border: 'none', background: 'none', color: TINT_TEXT, fontSize: 17, fontWeight: 600, cursor: 'pointer', transform: 'none' }}>
          {toast.action}
        </button>
      )}
    </div>,
    host
  )
}
