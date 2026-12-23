// iOS modal sheet: dims the screen behind it, slides up with a spring, has a grabber
// and two heights (medium, large). Drag down, tap the dimmed area, or press Escape to close.
// Rendered into .phone-screen so it also covers the tab bar.
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

const HEIGHTS = { medium: '64%', large: 'calc(100% - 44px)' }

export default function ModalSheet({ open, onClose, detent = 'large', onDetent, label, children, footer }) {
  const [shown, setShown] = useState(open) // stays mounted during the closing animation
  const [entered, setEntered] = useState(false)
  const [dragY, setDragY] = useState(null) // { start, dy }
  const panel = useRef(null)
  const returnFocus = useRef(null)

  useEffect(() => {
    if (open) {
      returnFocus.current = document.activeElement
      setShown(true)
      const r = requestAnimationFrame(() => requestAnimationFrame(() => setEntered(true)))
      return () => cancelAnimationFrame(r)
    }
    setEntered(false)
    const t = setTimeout(() => { setShown(false); returnFocus.current?.focus?.({ preventScroll: true }) }, 320)
    return () => clearTimeout(t)
  }, [open])

  useEffect(() => { if (entered) panel.current?.focus({ preventScroll: true }) }, [entered])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose?.() } }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const host = typeof document !== 'undefined' && (document.querySelector('.phone-screen') || document.body)
  if (!shown || !host) return null

  const dy = dragY?.dy || 0
  const begin = (e) => { e.currentTarget.setPointerCapture(e.pointerId); setDragY({ start: e.clientY, dy: 0 }) }
  const move = (e) => dragY && setDragY({ ...dragY, dy: e.clientY - dragY.start })
  const end = () => {
    if (!dragY) return
    if (dragY.dy > 110) onClose?.()
    else if (dragY.dy > 50 && detent === 'large' && onDetent) onDetent('medium')
    else if (dragY.dy < -50 && detent === 'medium' && onDetent) onDetent('large')
    setDragY(null)
  }
  // Pulling up past the top stretches only a little (rubber band)
  const offset = dy < 0 ? dy * 0.15 : dy

  return createPortal(
    <div style={{ position: 'absolute', inset: 0, zIndex: 80 }}>
      <div onClick={onClose} aria-hidden="true"
        style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.32)', opacity: entered ? 1 : 0, transition: 'opacity 300ms ease' }} />
      <section ref={panel} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1}
        style={{
          position: 'absolute', left: 0, right: 0, bottom: 0, height: HEIGHTS[detent],
          background: 'var(--bg)', borderTopLeftRadius: 38, borderTopRightRadius: 38,
          boxShadow: '0 -10px 40px rgba(0,0,0,0.18)', display: 'flex', flexDirection: 'column', overflow: 'hidden', outline: 'none',
          transform: entered ? `translateY(${offset}px)` : 'translateY(100%)',
          transition: dragY ? 'none' : 'transform 420ms cubic-bezier(.2,.9,.25,1.05), height 380ms cubic-bezier(.2,.9,.25,1.05)',
        }}>
        <div onPointerDown={begin} onPointerMove={move} onPointerUp={end} onPointerCancel={end}
          style={{ padding: '7px 0 4px', display: 'flex', justifyContent: 'center', cursor: 'grab', touchAction: 'none', flexShrink: 0 }}>
          <div style={{ width: 36, height: 5, borderRadius: 3, background: 'var(--label-3)' }} />
        </div>
        <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '0 16px 20px', scrollbarWidth: 'none' }}>{children}</div>
        {footer && <div style={{ flexShrink: 0, padding: '10px 16px 22px', background: 'linear-gradient(transparent, var(--bg) 30%)' }}>{footer}</div>}
      </section>
    </div>,
    host
  )
}
