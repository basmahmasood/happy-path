// The Stroll crew: Basmah's four body shapes (square, ghost, triangle, circle) in her colours.
// Bodies and faces are her drawings from hp_assets/profiles/profile picture N.svg, moved so every
// body's bottom sits at y=190 in a 200×250 box. Legs follow her originals (profilepic-1..4.svg):
// a solid near leg and a lighter far leg in a deeper shade of the body, with a rounded boot.

const SHAPES = {
  ghost: {
    dy: -15.5,
    path: 'M141.377 205.5H55C45.6112 205.5 38 197.889 38 188.5V85.3864C38 75.6057 39.9184 65.7412 44.7158 57.2178C51.7858 44.6566 63.4349 31 89 31C103.983 31 116.59 37.9128 125.479 45.3711C134.523 52.9592 138.75 64.4275 141.186 75.9787L162.903 178.96C165.787 192.636 155.354 205.5 141.377 205.5Z',
    eyes: [[62, 86, 7, 7], [89, 86, 7, 7]],
    mouth: 'M65 101C66.3696 105.2 69.6734 108 74.1304 108C79.6087 108 82.8043 106.133 86 101',
    shoulder: [146, 150],
  },
  triangle: {
    dy: -2,
    path: 'M35.8781 175.405L83.0564 61.5783C86.7965 52.5545 99.1755 51.5415 104.333 59.8371L167.501 161.44C175.783 174.763 166.203 192 150.516 192H46.9636C38.4103 192 32.6031 183.307 35.8781 175.405Z',
    eyes: [[77, 115, 7, 7], [104, 115, 7, 7]],
    mouth: 'M80 130C81.3696 134.2 84.6734 137 89.1304 137C94.6087 137 97.8043 135.133 101 130',
    shoulder: [138, 150],
  },
  circle: {
    dy: 10.5,
    path: 'M158 125.5C161 159 135.928 179.5 105 179.5C74.0721 179.5 46 155.6 46 125.5C46 95.4005 71.0721 71 102 71C132.928 71 155 92 158 125.5Z',
    eyes: [[75.8049, 113.552, 5.80488, 5.55172], [98.195, 113.552, 5.80488, 5.55172]],
    mouth: 'M78.2927 125.448C79.4285 128.779 82.1682 131 85.8643 131C90.4073 131 93.0573 129.52 95.7074 125.448',
    shoulder: [150, 140],
  },
  square: {
    dy: 12,
    path: 'M39 83C39 74.7157 45.7157 68 54 68H130.425C137.699 68 143.925 73.2192 145.195 80.3817L157.711 150.985C160.209 165.074 149.373 178 135.064 178H54C45.7157 178 39 171.284 39 163V83Z',
    eyes: [[67, 108.5, 7, 7], [94, 108.5, 7, 7]],
    mouth: 'M70 123.5C71.3696 127.7 74.6734 130.5 79.1304 130.5C84.6087 130.5 87.8043 128.633 91 123.5',
    shoulder: [150, 145],
  },
}

// id → shape and colours. Ids match the avatar ids people already have saved.
export const CREW = {
  2: { shape: 'ghost', body: '#6A3ED6', bodyOpacity: 0.69, leg: '#6A3ED6' },
  3: { shape: 'triangle', body: '#1C6CFE', bodyOpacity: 0.72, leg: '#1C6CFE' },
  4: { shape: 'circle', body: '#FFA800', bodyOpacity: 0.8, leg: '#FFA800' },
  5: { shape: 'square', body: '#FFB933', bodyOpacity: 1, leg: '#F59E00' },
  7: { shape: 'triangle', body: '#FF7EC8', bodyOpacity: 1, leg: '#FF44B0' },
  8: { shape: 'circle', body: '#987AE3', bodyOpacity: 0.8, leg: '#7B57D9' },
  9: { shape: 'square', body: '#FF7EC8', bodyOpacity: 1, leg: '#FF44B0' },
  11: { shape: 'triangle', body: '#FFB933', bodyOpacity: 1, leg: '#F59E00' },
  12: { shape: 'circle', body: '#5C95FE', bodyOpacity: 0.8, leg: '#2F74F5' },
}
export const CREW_IDS = Object.keys(CREW).map(Number)
// The logo crew, as in her walking GIF: pink square, purple ghost, blue triangle, yellow circle
export const LOGO_CREW = [9, 2, 3, 4]

export const shapeOf = (id) => {
  const c = CREW[id] || CREW[7]
  return { ...c, ...SHAPES[c.shape] }
}
