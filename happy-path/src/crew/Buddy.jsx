// <Buddy id={7} pose="walk" size={64} /> — a crew member with legs and moves.
// Poses: idle (breathe + blink), walk, wave (an arm pops out), cheer (hop), peek. All blink.
import { useMemo } from 'react'
import { buddySvg } from './buddySvg'

export default function Buddy({ id, pose = 'idle', size = 64, facing = 'left', label = '', style, className = '', onClick }) {
  const html = useMemo(() => buddySvg(id, { size, pose, facing, label }), [id, size, pose, facing, label])
  return (
    <span className={`hp-buddy-wrap ${className}`} onClick={onClick}
      style={{ display: 'inline-block', lineHeight: 0, ...style }}
      dangerouslySetInnerHTML={{ __html: html }} />
  )
}
