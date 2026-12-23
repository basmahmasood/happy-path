// The characters people pick in onboarding: the Stroll crew, full body with legs (src/crew).
// `src` is a still picture for <img>; use <Buddy id={…} pose="…" /> where it should move.
import { CREW_IDS } from '../crew/shapes'
import { buddyDataUrl } from '../crew/buddySvg'

export const AVATARS = CREW_IDS.map((id) => ({ id, src: buddyDataUrl(id), name: `Avatar ${id}` }))

// Shown before someone picks a character
export const DEFAULT_BUDDY = 7
export const MASCOT = buddyDataUrl(DEFAULT_BUDDY)

// Saved avatars used to hold the full asset URL; now only the id matters
export const avatarById = (idOrObj) => {
  const id = typeof idOrObj === 'object' && idOrObj ? idOrObj.id : idOrObj
  return AVATARS.find((a) => a.id === Number(id)) || null
}
