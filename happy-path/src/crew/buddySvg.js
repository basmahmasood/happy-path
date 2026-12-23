// Draws a crew member as SVG markup. One string builder so React screens, map markers
// (HTML strings) and plain <img> sources all show the same character.
// Moves (idle, walk, wave, cheer, peek) are CSS in styles/global.css, keyed on data-pose.
import { shapeOf } from './shapes'

const VB_W = 200
const VB_H = 250
const HIP_Y = 176
const NEAR_X = 82
const FAR_X = 120

// Bodies are drawn opaque (her see-through colours blended on white) so legs can tuck behind them
const solid = (hex, a = 1) => {
  if (a >= 1) return hex
  const n = parseInt(hex.slice(1), 16)
  const mix = (c) => Math.round(c * a + 255 * (1 - a)).toString(16).padStart(2, '0')
  return `#${mix(n >> 16)}${mix((n >> 8) & 255)}${mix(n & 255)}`
}

// A leg hangs from the hip: a rounded leg and a boot whose toe points the way the face looks
const leg = (x, color, opacity, cls, still) =>
  `<g class="${cls}"${still ? ` style="transform-box:view-box;transform-origin:${x}px ${HIP_Y}px;transform:rotate(${still}deg)"` : ''}>` +
  `<rect x="${x - 14}" y="${HIP_Y}" width="28" height="50" rx="12" fill="${color}" fill-opacity="${opacity}"/>` +
  `<rect x="${x - 32}" y="${HIP_Y + 38}" width="48" height="21" rx="10.5" fill="${color}" fill-opacity="${opacity}"/>` +
  '</g>'

let uid = 0
export function buddySvg(id, { size = 64, pose = 'idle', facing = 'left', still = false, label = '' } = {}) {
  const s = shapeOf(id)
  const body = solid(s.body, s.bodyOpacity)
  const h = Math.round((size * VB_H) / VB_W)
  // Random blink timing so a group never blinks at once; facing right mirrors the whole character
  const css = [
    still ? '' : `--bd-blink:${(3 + ((uid++ * 7919) % 23) / 10).toFixed(1)}s;--bd-delay:-${((uid * 104729) % 37) / 10}s`,
    facing === 'right' ? 'transform:scaleX(-1)' : '',
  ].filter(Boolean).join(';')
  const styleAttr = css ? ` style="${css}"` : ''
  const [sx, sy] = s.shoulder
  const eyes = s.eyes.map(([cx, cy, rx, ry]) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#1C1C1C"/>`).join('')
  const a11y = label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'
  return (
    `<svg class="hp-buddy" data-pose="${still ? 'still' : pose}" ${a11y} width="${size}" height="${h}" viewBox="0 0 ${VB_W} ${VB_H}" overflow="visible" xmlns="http://www.w3.org/2000/svg"${styleAttr}>` +
    `<g class="bd-all">` +
    `<g class="bd-legs">` +
    leg(FAR_X, solid(s.leg, 0.6), 1, 'bd-leg bd-leg-far', still ? 9 : 0) +
    leg(NEAR_X, s.leg, 1, 'bd-leg bd-leg-near', still ? -9 : 0) +
    `</g>` +
    `<g class="bd-torso"><g transform="translate(0 ${s.dy})">` +
    (still ? '' : `<rect class="bd-arm" x="${sx - 12}" y="${sy - 62}" width="24" height="66" rx="12" fill="${s.leg}"/>`) +
    `<path d="${s.path}" fill="${body}"/>` +
    `<g class="bd-eyes">${eyes}</g>` +
    `<path class="bd-mouth" d="${s.mouth}" stroke="#1C1C1C" stroke-width="6" stroke-linecap="round" fill="none"/>` +
    `</g></g>` +
    `</g></svg>`
  )
}

// A still picture of the character for <img src>, mid-stride like her drawings
export const buddyDataUrl = (id) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(buddySvg(id, { size: 200, still: true }))}`
