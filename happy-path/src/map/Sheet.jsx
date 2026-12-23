// iOS-style bottom sheet with a grabber and three heights (small / medium / tall).
// Drag the grabber area or tap it to cycle. Springy settle; respects reduced motion via global CSS.
import { useRef, useState } from 'react'

export const DETENTS = { small: 232, medium: 392, tall: 720 }

export default function Sheet({ detent = 'small', onDetent, children, label = 'Route panel', footerSpace = 108, tint = false }) {
  const [drag, setDrag] = useState(null) // { startY, startH, h }
  const ref = useRef(null)
  const height = drag ? drag.h : DETENTS[detent]

  const begin = (y) => setDrag({ startY: y, startH: DETENTS[detent], h: DETENTS[detent], moved: false })
  const move = (y) => setDrag((d) => d && { ...d, h: Math.max(150, Math.min(780, d.startH + (d.startY - y))), moved: d.moved || Math.abs(d.startY - y) > 4 })
  const end = () => {
    if (!drag) return
    if (!drag.moved) {
      const order = ['small', 'medium', 'tall']
      onDetent?.(order[(order.indexOf(detent) + 1) % 3])
    } else {
      // Snap to the nearest height, nudged by direction of travel
      const nudged = drag.h + (drag.h - drag.startH) * 0.25
      const best = Object.entries(DETENTS).sort((a, b) => Math.abs(a[1] - nudged) - Math.abs(b[1] - nudged))[0][0]
      onDetent?.(best)
    }
    setDrag(null)
  }

  return (
    <section
      ref={ref}
      aria-label={label}
      style={{
        position: 'absolute', left: 0, right: 0, bottom: 0, zIndex: 30,
        height,
        background: tint ? 'linear-gradient(180deg, var(--sheet-tint) 0px, var(--card) 150px)' : 'var(--card)',
        borderTopLeftRadius: 38, borderTopRightRadius: 38,
        boxShadow: '0 -1px 0 rgba(0,0,0,0.04), 0 -10px 40px rgba(0,0,0,0.12)',
        transition: drag ? 'none' : 'height 420ms cubic-bezier(.2, .9, .25, 1.08)',
        display: 'flex', flexDirection: 'column', overflow: 'hidden',
      }}
    >
      <div
        role="button"
        tabIndex={0}
        aria-label="Resize panel"
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); begin(e.clientY) }}
        onPointerMove={(e) => drag && move(e.clientY)}
        onPointerUp={end}
        onPointerCancel={end}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onDetent?.(detent === 'tall' ? 'small' : detent === 'small' ? 'medium' : 'tall') } }}
        style={{ padding: '8px 0 6px', display: 'flex', justifyContent: 'center', cursor: 'grab', touchAction: 'none', flexShrink: 0 }}
      >
        <div style={{ width: 36, height: 5, borderRadius: 3, background: 'var(--label-3)' }} />
      </div>
      <div style={{ flex: 1, overflowY: 'auto', padding: `0 16px ${footerSpace}px`, scrollbarWidth: 'none' }}>
        {children}
      </div>
    </section>
  )
}
