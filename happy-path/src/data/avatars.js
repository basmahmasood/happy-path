// The characters people pick in onboarding. Imported as raw SVG so the white
// background box can be removed: the character then sits cleanly on the map or a tint.
import a2 from '../../hp_assets/profiles/profile picture 2.svg?raw'
import a3 from '../../hp_assets/profiles/profile picture 3.svg?raw'
import a4 from '../../hp_assets/profiles/profile picture 4.svg?raw'
import a5 from '../../hp_assets/profiles/profile picture 5.svg?raw'
import a7 from '../../hp_assets/profiles/profile picture 7.svg?raw'
import a8 from '../../hp_assets/profiles/profile picture 8.svg?raw'
import a9 from '../../hp_assets/profiles/profile picture 9.svg?raw'
import a11 from '../../hp_assets/profiles/profile picture 11.svg?raw'
import a12 from '../../hp_assets/profiles/profile picture 12.svg?raw'
import mascot from '../../hp_assets/yourwalk.svg'

const clean = (svg) => `data:image/svg+xml;utf8,${encodeURIComponent(svg.replace(/<rect[^>]*fill="white"\s*\/>/, ''))}`

export const AVATARS = [[2, a2], [3, a3], [4, a4], [5, a5], [7, a7], [8, a8], [9, a9], [11, a11], [12, a12]]
  .map(([id, svg]) => ({ id, src: clean(svg), name: `Avatar ${id}` }))

export const MASCOT = mascot

// Saved avatars used to hold the full asset URL; now only the id matters
export const avatarById = (idOrObj) => {
  const id = typeof idOrObj === 'object' && idOrObj ? idOrObj.id : idOrObj
  return AVATARS.find((a) => a.id === Number(id)) || null
}
