// Neighbor walks (hosted by other people) and the Explore home lists.
import p1 from '../../hp_assets/profiles/profile picture 1.svg'
import p3 from '../../hp_assets/profiles/profile picture 3.svg'
import p4 from '../../hp_assets/profiles/profile picture 4.svg'
import p5 from '../../hp_assets/profiles/profile picture 5.svg'
import p7 from '../../hp_assets/profiles/profile picture 7.svg'
import p8 from '../../hp_assets/profiles/profile picture 8.svg'
import p9 from '../../hp_assets/profiles/profile picture 9.svg'
import farmersMarketLoop from '../../hp_assets/home/farmers-market-loop-morning.jpg'
import muralHunt from '../../hp_assets/home/mural-hunt-weekend.jpg'
import harborSunset from '../../hp_assets/Harbor Sunset walk.jpg'
import downtownLights from '../../hp_assets/Downtown Lights Evening Stroll.jpg'
import techMuseumPhoto from '../../hp_assets/home/tech-museum.jpg'
import littleItalyPhoto from '../../hp_assets/home/little-italy.jpg'

export const FACES = [p1, p3, p4, p5, p7, p8, p9]

// `place` is the meeting spot, resolved with findKnown() in map/places.js
export const walks = [
  { id: 'w-market', host: 'maya_walks', avatar: p1, title: 'Sunrise Farmers Market Loop', time: 'Sat 7:30am', dur: '45 min', joined: 8, image: farmersMarketLoop, place: 'San Pedro Square Market', tags: ['Morning', 'Weekend'], desc: 'A gentle morning stroll through the market. Coffee stop included!' },
  { id: 'w-murals', host: 'dev_explores', avatar: p3, title: 'Mural Hunt Downtown', time: 'Sun 11am', dur: '90 min', joined: 4, image: muralHunt, place: 'SoFA District', tags: ['Art', 'Weekend'], desc: 'Hunt for hidden street art with a local guide. Bring your camera!' },
  { id: 'w-sunset', host: 'sara_steps', avatar: p4, title: 'Harbor Sunset Walk', time: 'Fri 6:30pm', dur: '30 min', joined: 12, image: harborSunset, place: 'Guadalupe River Park', tags: ['Scenic', 'Evening'], desc: 'Golden hour along the harbor. Perfect for winding down the week.' },
  { id: 'w-lights', host: 'alex_twilight', avatar: p5, title: 'Downtown Lights Evening Stroll', time: 'Thu 7:00pm', dur: '45 min', joined: 6, image: downtownLights, place: 'Plaza de César Chávez', tags: ['Evening', 'Social'], desc: 'Explore downtown as the city lights come alive. Great for photos and conversation.' },
]

// Explore sheet: "Popular routes" have a fixed start ("Happening soon" comes from data/events.js)
export const popular = [
  { id: 'p-tech', title: 'Tech Museum', from: 'San Jose State University', to: 'Tech Museum', image: techMuseumPhoto, people: 12 },
  { id: 'p-italy', title: 'Little Italy', from: 'MLK Library', to: 'Little Italy', image: littleItalyPhoto, people: 18 },
]

// "Sat 7:30am" → the next date with that weekday (local ISO) and "07:30 AM"
const DAYS = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }
export const localISO = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const nextWalkSlot = (timeText) => {
  const m = (timeText || '').match(/(\w{3})\w*\s+(\d{1,2})(?::(\d{2}))?\s*(am|pm)/i)
  if (!m) return {}
  const [, day, h, min = '00', ap] = m
  const d = new Date()
  let ahead = ((DAYS[day] ?? d.getDay()) - d.getDay() + 7) % 7
  if (ahead === 0) ahead = 7
  d.setDate(d.getDate() + ahead)
  return { date: localISO(d), time: `${String(parseInt(h, 10)).padStart(2, '0')}:${min} ${ap.toUpperCase()}` }
}
