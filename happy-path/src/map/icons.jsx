// SF Symbols–style line icons (24×24, 2px strokes). Used as React components and as
// SVG strings inside map markers.

const P = {
  museum: '<path d="M3 9.5 12 4l9 5.5M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3.5 20h17"/>',
  food: '<path d="M7 3v8M4.5 3v5a2.5 2.5 0 0 0 5 0V3M7 11v10M16.5 21V3c-2.2 1-3.5 3.6-3.5 7v3h3.5"/>',
  park: '<path d="M12 21v-6M12 15c-4 0-6.5-2.3-6.5-5.3C5.5 6.5 8.4 3 12 3s6.5 3.5 6.5 6.7c0 3-2.5 5.3-6.5 5.3Z"/>',
  library: '<path d="M4 5.5C6.5 4 9.5 4 12 5.5v14C9.5 18 6.5 18 4 19.5ZM20 5.5C17.5 4 14.5 4 12 5.5v14c2.5-1.5 5.5-1.5 8 0Z"/>',
  school: '<path d="m2.5 9 9.5-5 9.5 5-9.5 5Z"/><path d="M6.5 11v5c1.5 1.5 3.5 2.2 5.5 2.2s4-.7 5.5-2.2v-5M21.5 9v6"/>',
  theater: '<path d="M4 5h16v5a8 8 0 0 1-16 0Z"/><path d="M9 9h.01M15 9h.01M9 13c1.7 1.5 4.3 1.5 6 0"/>',
  street: '<path d="M8 3 5 21M16 3l3 18M12 4v3M12 10.5v3M12 17v3"/>',
  landmark: '<path d="M4 21h16M6 21V10M18 21V10M10 21v-5h4v5M3.5 10 12 4l8.5 6Z"/>',
  art: '<path d="M12 3a9 9 0 0 0 0 18c1.4 0 2-1 2-2 0-1.6-1.3-1.7-1.3-3 0-1 .9-1.7 2-1.7H17a4 4 0 0 0 4-4C21 6.4 17 3 12 3Z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>',
  shop: '<path d="M5 8h14l-1 12H6Z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/>',
  pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m20 20-4.8-4.8"/>',
  locate: '<path d="M20.5 3.5 3.5 10.6l7 2.9 2.9 7Z"/>',
  locateFill: '<path d="M20.5 3.5 3.5 10.6l7 2.9 2.9 7Z" fill="currentColor"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  share: '<path d="M12 3v12M8 7l4-4 4 4M6 11H5v10h14V11h-1"/>',
  phone: '<path d="M5 3.5h3.5l1.5 4.5-2.2 1.4a11 11 0 0 0 6.8 6.8l1.4-2.2 4.5 1.5V19a2 2 0 0 1-2 2C10.5 21 3 13.5 3 5.5a2 2 0 0 1 2-2Z"/>',
  shield: '<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.2 7.5 9.5 4.3-1.3 7.5-4.9 7.5-9.5V6Z"/><path d="m9 12 2 2 4-4"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  walk: '<circle cx="13" cy="4.5" r="1.8"/><path d="m9 21 2.5-6.5L14 17v4M7 12l2.5-4.5 3.5-.5 2.5 3.5L18 12M11.5 14.5 13 7"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  chevron: '<path d="m9 5 7 7-7 7"/>',
  back: '<path d="m15 5-7 7 7 7"/>',
  flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  arrowUp: '<path d="M12 20V5M6 11l6-6 6 6"/>',
  turnLeft: '<path d="M17 20v-8a3 3 0 0 0-3-3H6M10 5 6 9l4 4"/>',
  turnRight: '<path d="M7 20v-8a3 3 0 0 1 3-3h8M14 5l4 4-4 4"/>',
  slightLeft: '<path d="M15 20v-6L8 7M8 13V7h6"/>',
  slightRight: '<path d="M9 20v-6l7-7M16 13V7h-6"/>',
  uturn: '<path d="M8 20V9a4 4 0 0 1 8 0v4M12 10l4 4 4-4"/>',
  history: '<path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5M4 4v4.5h4.5"/><path d="M12 8v4l3 2"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.6v.2"/>',
  ticket: '<path d="M4 7.5A1.5 1.5 0 0 1 5.5 6h13A1.5 1.5 0 0 1 20 7.5V10a2 2 0 0 0 0 4v2.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 16.5V14a2 2 0 0 0 0-4Z"/><path d="M14.5 6v12" stroke-dasharray="2 2.2"/>',
  star: '<path d="m12 3.8 2.5 5.1 5.6.8-4 3.9 1 5.6-5.1-2.7-5 2.7 1-5.6-4.1-3.9 5.6-.8Z"/>',
  flame: '<path d="M12 21c-3.6 0-6.5-2.6-6.5-6.2 0-3.4 2.4-5.3 3.6-8.3.4 1.9 1.3 3 2.4 3.6C11.9 7 13 4.6 15.2 3c-.2 3 1 4.8 2.2 6.6.9 1.4 1.6 2.9 1.6 5.2C19 18.4 15.9 21 12 21Z"/><path d="M12 21c-1.6 0-2.8-1.2-2.8-2.8 0-1.8 1.5-2.6 2.1-4.2.9 1 3.5 2.3 3.5 4.2 0 1.6-1.2 2.8-2.8 2.8Z"/>',
  sunrise: '<path d="M4 18h16M7 18a5 5 0 0 1 10 0M12 4v4M5.2 9.2l1.6 1.6M18.8 9.2l-1.6 1.6M3 21h18M9.5 6.5 12 4l2.5 2.5"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0Z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20.5h7M9.5 17h5v3.5h-5Z"/>',
  message: '<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 3.5V17h0a2.5 2.5 0 0 1-1.5-2.3Z"/>',
  sliders: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  person: '<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20.5c.8-4 3.8-6.3 7.5-6.3s6.7 2.3 7.5 6.3"/>',
  refresh: '<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3M19.5 4v4.5H15"/>',
  pause: '<path d="M9 5.5v13M15 5.5v13"/>',
  // tab bar (outline + filled)
  tabMap: '<path d="M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6Z"/><path d="M9 4v14M15 6v14"/>',
  tabMapFill: '<path d="M9 4 3.5 6v14L9 18Z" fill="currentColor"/><path d="M15 6 9 4v14l6 2Z" fill="currentColor" opacity=".55"/><path d="M15 6v14l5.5-2V4Z" fill="currentColor"/>',
  tabPeople: '<circle cx="9" cy="8" r="3.3"/><path d="M2.8 19.5c.6-3.3 3.1-5.3 6.2-5.3s5.6 2 6.2 5.3Z"/><path d="M15.5 4.9a3.2 3.2 0 0 1 0 6.2M17.3 14.5c2 .6 3.4 2.3 3.9 5"/>',
  tabPeopleFill: '<circle cx="9" cy="8" r="3.3" fill="currentColor"/><path d="M2.8 19.5c.6-3.3 3.1-5.3 6.2-5.3s5.6 2 6.2 5.3Z" fill="currentColor"/><path d="M15.5 4.9a3.2 3.2 0 0 1 0 6.2M17.3 14.5c2 .6 3.4 2.3 3.9 5"/>',
  tabPerson: '<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20.5c.8-4 3.8-6.3 7.5-6.3s6.7 2.3 7.5 6.3Z"/>',
  tabPersonFill: '<circle cx="12" cy="8" r="3.8" fill="currentColor"/><path d="M4.5 20.5c.8-4 3.8-6.3 7.5-6.3s6.7 2.3 7.5 6.3Z" fill="currentColor"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20Z"/>',
  heartFill: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20Z" fill="currentColor"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.3 3.6 5.2 3.6 8.5s-1.2 6.2-3.6 8.5c-2.4-2.3-3.6-5.2-3.6-8.5S9.6 5.8 12 3.5Z"/>',
  trash: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5"/>',
  edit: '<path d="M14.5 5.5 18.5 9.5M4 20l1-4.5L15.8 4.7a2 2 0 0 1 2.9 0l.6.6a2 2 0 0 1 0 2.9L8.5 19Z"/>',
  list: '<path d="M9 6.5h11M9 12h11M9 17.5h11"/><circle cx="4.8" cy="6.5" r="1" fill="currentColor"/><circle cx="4.8" cy="12" r="1" fill="currentColor"/><circle cx="4.8" cy="17.5" r="1" fill="currentColor"/>',
  gift: '<rect x="4" y="9" width="16" height="11.5" rx="2"/><path d="M3 9h18M12 9v11.5M12 9c-1.2-3.5-5.5-4.5-5.5-1.8C6.5 9 12 9 12 9Zm0 0c1.2-3.5 5.5-4.5 5.5-1.8C17.5 9 12 9 12 9Z"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  sparkle: '<path d="M12 3.5c.6 4.3 2.2 5.9 6.5 6.5-4.3.6-5.9 2.2-6.5 6.5-.6-4.3-2.2-5.9-6.5-6.5 4.3-.6 5.9-2.2 6.5-6.5Z"/><path d="M18.5 15.5c.3 1.9 1 2.6 3 3-2 .3-2.7 1-3 3-.3-2-1-2.7-3-3 2-.4 2.7-1.1 3-3Z"/>',
}

export const iconSvg = (name, color = 'currentColor', size = 20, stroke = 2) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || P.pin}</svg>`

export function Icon({ name, color = 'currentColor', size = 20, stroke = 2, style }) {
  return (
    <span
      aria-hidden="true"
      style={{ display: 'inline-flex', width: size, height: size, flexShrink: 0, color, ...style }}
      dangerouslySetInnerHTML={{ __html: iconSvg(name, 'currentColor', size, stroke) }}
    />
  )
}

// Direction arrow for a router step
export const stepIcon = (step) => {
  if (!step) return 'arrowUp'
  if (step.type === 'arrive') return 'flag'
  const m = step.modifier || ''
  if (m === 'uturn') return 'uturn'
  if (m === 'slight left') return 'slightLeft'
  if (m === 'slight right') return 'slightRight'
  if (m.includes('left')) return 'turnLeft'
  if (m.includes('right')) return 'turnRight'
  return 'arrowUp'
}
