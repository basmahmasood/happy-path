// Events near downtown San José. Moved out of App.jsx unchanged (emoji and color fields dropped).
import farmersMarket from '../../hp_assets/home/farmers-market.jpg'
import farmersLoop from '../../hp_assets/home/farmers-market-loop-weekend.jpg'
import artWorkshop from '../../hp_assets/home/art-workshop.jpg'
import muralHunt from '../../hp_assets/home/mural-hunt-morning.jpg'
import comedyNight from '../../hp_assets/home/comedy-night.jpg'
import techMuseum from '../../hp_assets/home/tech-museum.jpg'
import littleItaly from '../../hp_assets/home/little-italy.jpg'
import festival from '../../hp_assets/events.jpg'
// (Downtown Lights Evening Stroll.jpg is the same picture as harbor-sunset-walk.jpg, so it isn't used here)
import eveningWalk from '../../hp_assets/Harbor Sunset walk.jpg'
import muralWeekend from '../../hp_assets/home/mural-hunt-weekend.jpg'
import marketMorning from '../../hp_assets/home/farmers-market-loop-morning.jpg'
import harbor from '../../hp_assets/home/harbor-sunset-walk.jpg'

// ---------- dates ----------
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']
const WEEKDAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']
export const today0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d }
// Next date an event happens ("Today", "Sat Jul 4", "Every Wednesday", "Fri-Sun Jul 25-27"…)
export const eventDate = (text) => {
  const t = (text || '').toLowerCase()
  const base = today0()
  if (t.startsWith('today') || t.startsWith('tonight')) return base
  if (t.startsWith('tomorrow')) { base.setDate(base.getDate() + 1); return base }
  const every = t.match(/(every|various)\s+(\w{3})/)
  if (every) {
    const wd = WEEKDAYS.indexOf(every[2])
    base.setDate(base.getDate() + ((wd - base.getDay() + 7) % 7))
    return base
  }
  const m = t.match(/([a-z]{3})\s+(\d{1,2})/g)
  const md = m && m.map((x) => x.split(/\s+/)).find(([mon]) => MONTHS.includes(mon))
  if (!md) return base
  const d = new Date(base.getFullYear(), MONTHS.indexOf(md[0]), parseInt(md[1], 10))
  if (d < base) d.setFullYear(d.getFullYear() + 1)
  return d
}

// Event type from its tags and title; drives the map icon and the photo
export const kindFor = (e) => {
  const t = `${(e.tags || []).join(' ')} ${e.title}`.toLowerCase()
  if (/music|jazz|r&b|concert|theat|play|comedy|shakespeare/.test(t)) return 'theater'
  if (/food|market|whiskey/.test(t)) return 'food'
  if (/art|museum|culture|mural/.test(t)) return 'art'
  if (/tech|\bai\b|hack|conference|startup|professional|expo/.test(t)) return 'school'
  if (/yoga|wellness|outdoor|park/.test(t)) return 'park'
  return 'sparkle'
}

// Her photos, matched to each event by type. Several per type so neighbours rarely repeat.
const PHOTOS = {
  food: [farmersMarket, farmersLoop, littleItaly],
  art: [artWorkshop, muralHunt, muralWeekend],
  theater: [comedyNight, eveningWalk],
  school: [techMuseum],
  park: [harbor, marketMorning],
  sparkle: [festival, littleItaly, eveningWalk],
}
const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)
export const eventPhotos = (e) => PHOTOS[kindFor(e)] || PHOTOS.sparkle
export const eventPhoto = (e) => { const list = eventPhotos(e); return list[hash(e.title) % list.length] }
export const PHOTO_POOL = [festival, littleItaly, eveningWalk, farmersMarket, artWorkshop, comedyNight]
export const events = [
  {
    title: 'Community Family Festival: Scout-O-Rama',
    date: 'Sat Jul 4',
    time: '10:00am',
    location: 'History Park, San Jose',
    address: '635 Phelan Ave, San Jose, CA 95110',
    price: 'Free',
    attendees: 180,
    tags: ['Family', 'Outdoor', 'Community'],
    desc: 'Scout celebration with activities, demonstrations, and family fun for all ages.',
    featured: true,
    coords: [37.3312, -121.8904],
    source: 'Eventbrite',
    sourceUrl: 'https://www.eventbrite.com/d/ca--san-jose/all-events/',
    recurring: false,
  },
  {
    title: "The Bay Loves R & B - San Jose",
    date: 'Sat Jul 4',
    time: '1:30pm',
    location: 'Downtown San Jose',
    address: '194 S Market St, San Jose, CA 95113',
    price: 'Free',
    attendees: 320,
    tags: ['Music', 'R&B', 'Festival'],
    desc: 'Community celebration of R&B music with local artists, food vendors, and dancing.',
    featured: false,
    coords: [37.3382, -121.8863],
    source: 'Eventbrite',
    sourceUrl: 'https://www.eventbrite.com/d/ca--san-jose/all-events/',
    recurring: false,
  },
  {
    title: 'Les Play House Festival: San Jose',
    date: 'Thu Jul 3',
    time: '8:00pm',
    location: 'SP2 Communal Bar + Restaurant',
    address: '390 Saratoga Ave, San Jose, CA 95129',
    price: 'Free',
    attendees: 145,
    tags: ['Entertainment', 'Festival', 'Evening'],
    desc: 'Live performances, theater, and entertainment showcasing local talent.',
    featured: false,
    coords: [37.3340, -121.8840],
    source: 'Eventbrite',
    sourceUrl: 'https://www.eventbrite.com/d/ca--san-jose/all-events/',
    recurring: false,
  },
  {
    title: 'Startup World Cup Silicon Valley 2026',
    date: 'Wed Jul 1',
    time: '5:00pm',
    location: 'Tech Museum of Innovation',
    address: '201 S Market St, San Jose, CA 95113',
    price: 'Free',
    attendees: 450,
    tags: ['Business', 'Startups', 'Tech'],
    desc: 'Global startup competition and networking event for entrepreneurs.',
    featured: false,
    coords: [37.3382, -121.8863],
    source: 'Eventbrite',
    sourceUrl: 'https://www.eventbrite.com/d/ca--san-jose/all-events/',
    recurring: false,
  },
  {
    title: 'South Bay Expo 2026',
    date: 'Sun Jul 19',
    time: '12:00pm',
    location: 'San Jose Convention Center',
    address: '100 N 27th St, San Jose, CA 95116',
    price: 'Free',
    attendees: 500,
    tags: ['Expo', 'Family', 'Community'],
    desc: 'Large expo featuring local businesses, vendors, entertainment, and family activities.',
    featured: false,
    coords: [37.3382, -121.8863],
    source: 'Eventbrite',
    sourceUrl: 'https://www.eventbrite.com/d/ca--san-jose/all-events/',
    recurring: false,
  },
  {
    title: 'San Jose Jazz Concert Series',
    date: 'Sat Jul 5',
    time: '8:00pm',
    location: 'San Jose Center for Performing Arts',
    address: '255 Almaden Blvd, San Jose, CA 95113',
    price: '$45',
    attendees: 280,
    tags: ['Music', 'Jazz', 'Concert'],
    desc: 'Live jazz performances by renowned artists. Evening concert with light refreshments.',
    featured: false,
    coords: [37.3382, -121.8863],
    source: 'Eventbrite',
    sourceUrl: 'https://www.eventbrite.com/d/ca--san-jose/all-events/',
    recurring: false,
  },
  {
    title: 'Pride & Joy - San Jose',
    date: 'Sat Jul 11',
    time: '7:00pm',
    location: 'San Jose Theater',
    address: '42 W Santa Clara St, San Jose, CA 95113',
    price: 'Free',
    attendees: 220,
    tags: ['Entertainment', 'Community', 'Evening'],
    desc: 'Celebration of Pride with performances, music, and community gathering.',
    featured: false,
    coords: [37.3382, -121.8863],
    source: 'Eventbrite',
    sourceUrl: 'https://www.eventbrite.com/d/ca--san-jose/all-events/',
    recurring: false,
  },
  {
    title: 'Shakespeare in the Park - San Jose',
    date: 'Fri Jul 10',
    time: '7:30pm',
    location: 'Plaza de Cesar Chavez',
    address: 'San Jose Downtown',
    price: '$15',
    attendees: 350,
    tags: ['Theater', 'Shakespeare', 'Outdoor'],
    desc: 'Live outdoor performance of Shakespeare with beautiful downtown backdrop.',
    featured: false,
    coords: [37.3370, -121.8873],
    source: 'Eventbrite',
    sourceUrl: 'https://www.eventbrite.com/d/ca--san-jose/all-events/',
    recurring: false,
  },
  {
    title: 'Tech Summit & Innovation Conference 2026',
    date: 'Tue Jul 14',
    time: '8:00am',
    location: 'San Jose Convention Center',
    address: '100 N 27th St, San Jose, CA 95116',
    price: 'Free',
    attendees: 800,
    tags: ['Business', 'Tech', 'Conference'],
    desc: 'Major tech industry summit with keynotes, workshops, and networking opportunities.',
    featured: false,
    coords: [37.3382, -121.8863],
    source: 'Eventbrite',
    sourceUrl: 'https://www.eventbrite.com/d/ca--san-jose/all-events/',
    recurring: false,
  },
  {
    title: 'Women in Tech SV - AI - OutGeekWomen',
    date: 'Thu Jul 23',
    time: '6:00pm',
    location: 'San Jose Downtown',
    address: '194 S Market St, San Jose, CA 95113',
    price: '$30',
    attendees: 180,
    tags: ['Tech', 'Women', 'AI', 'Networking'],
    desc: 'Networking event for women in technology focused on AI innovations and career growth.',
    featured: true,
    coords: [37.3382, -121.8863],
    source: 'Eventbrite',
    sourceUrl: 'https://www.eventbrite.com/d/ca--san-jose/all-events/',
    recurring: false,
  },
  {
    title: 'FoodieLand Food Festival - San Jose',
    date: 'Fri-Sun Jul 25-27',
    time: '3:00pm',
    location: 'Santa Clara County Fairgrounds',
    address: '344 Tully Rd, San Jose, CA 95111',
    price: 'Free',
    attendees: 2000,
    tags: ['Food', 'Festival', 'Family', 'Outdoor'],
    desc: 'Massive food festival featuring cuisines from around the world, cooking demos, and entertainment.',
    featured: false,
    coords: [37.2707, -121.4921],
    source: 'Eventbrite',
    sourceUrl: 'https://www.eventbrite.com/d/ca--san-jose/all-events/',
    recurring: false,
  },
  {
    title: 'Music Nights - Tribute to Johnny Cash',
    date: 'Sat Jul 18',
    time: '7:00pm',
    location: 'San Jose Theater',
    address: '42 W Santa Clara St, San Jose, CA 95113',
    price: '$35',
    attendees: 320,
    tags: ['Music', 'Tribute', 'Entertainment'],
    desc: 'Live tribute performance celebrating the legacy of Johnny Cash with classic songs.',
    featured: false,
    coords: [37.3382, -121.8863],
    source: 'Eventbrite',
    sourceUrl: 'https://www.eventbrite.com/d/ca--san-jose/all-events/',
    recurring: false,
  },
  {
    title: 'Whiskey in the Park 2026',
    date: 'Sat Jul 25',
    time: '5:00pm',
    location: 'History Park, San Jose',
    address: '635 Phelan Ave, San Jose, CA 95110',
    price: 'Free',
    attendees: 400,
    tags: ['Social', 'Festival', 'Food & Drink'],
    desc: 'Outdoor celebration with craft whiskey tastings, food vendors, live music, and socializing.',
    featured: false,
    coords: [37.3312, -121.8904],
    source: 'Eventbrite',
    sourceUrl: 'https://www.eventbrite.com/d/ca--san-jose/all-events/',
    recurring: false,
  },
  {
    title: 'AI Supply Chain Hackathon 2026',
    date: 'Wed Jul 29',
    time: '5:00pm',
    location: 'San Jose Tech Hub',
    address: '1501 Technology Dr, San Jose, CA 95110',
    price: 'Free',
    attendees: 200,
    tags: ['Hackathon', 'Tech', 'AI', 'Community'],
    desc: 'Collaborative hackathon tackling food security and supply chain challenges with AI solutions.',
    featured: false,
    coords: [37.3382, -121.8863],
    source: 'Eventbrite',
    sourceUrl: 'https://www.eventbrite.com/d/ca--san-jose/all-events/',
    recurring: false,
  },
  {
    title: 'Professional Development Conference',
    date: 'Thu-Fri Jul 9-10',
    time: '9:00am',
    location: 'San Jose Convention Center',
    address: '100 N 27th St, San Jose, CA 95116',
    price: 'Free',
    attendees: 150,
    tags: ['Education', 'Conference', 'Professional'],
    desc: 'Conference featuring workshops and professional development opportunities.',
    featured: false,
    coords: [37.3382, -121.8863],
    source: 'Eventbrite',
    sourceUrl: 'https://www.eventbrite.com/d/ca--san-jose/all-events/',
    recurring: false,
  },
  {
    title: 'ArtNow 2026: Before / Between / Beyond Awards',
    date: 'Sat Jul 18',
    time: '3:00pm',
    location: 'San Jose Museum of Art',
    address: '110 S Market St, San Jose, CA 95113',
    price: 'Free',
    attendees: 180,
    tags: ['Arts', 'Awards', 'Culture'],
    desc: 'Contemporary art awards ceremony and exhibition celebrating emerging and established artists.',
    featured: false,
    coords: [37.3382, -121.8863],
    source: 'Eventbrite',
    sourceUrl: 'https://www.eventbrite.com/d/ca--san-jose/all-events/',
    recurring: false,
  },
  {
    title: 'Free Museum Sundays at SJMA',
    date: 'Various Sundays',
    time: '10:00am',
    location: 'San Jose Museum of Art',
    address: '110 S Market St, San Jose, CA 95113',
    price: 'Free',
    attendees: 120,
    tags: ['Arts', 'Museum', 'Family'],
    desc: 'Free admission Sundays at San Jose Museum of Art featuring rotating art exhibitions and community programs.',
    featured: false,
    coords: [37.3382, -121.8863],
    source: 'Eventbrite',
    sourceUrl: 'https://www.eventbrite.com/d/ca--san-jose/all-events/',
    recurring: true,
  },
  {
    title: 'Tech Innovation Workshop Series',
    date: 'Fri Jul 31',
    time: '8:00am',
    location: 'San Jose Tech Hub',
    address: '1501 Technology Dr, San Jose, CA 95110',
    price: 'Free',
    attendees: 250,
    tags: ['Workshop', 'Tech', 'Innovation'],
    desc: 'Technical workshop exploring emerging technologies and innovative solutions for real-world challenges.',
    featured: false,
    coords: [37.3382, -121.8863],
    source: 'Eventbrite',
    sourceUrl: 'https://www.eventbrite.com/d/ca--san-jose/all-events/',
    recurring: false,
  },
  {
    title: 'Downtown Farmers Market',
    date: 'Every Wednesday',
    time: '9:00am – 1:30pm',
    location: '101 Paseo de San Antonio',
    address: 'Downtown San Jose, CA 95113',
    price: 'Free',
    attendees: 300,
    tags: ['Farmers Market', 'Chill', 'Local'],
    desc: 'Fresh produce, local vendors, and hot meals in the heart of downtown. Free 90-min parking at ParkSJ garages. Celebrating 1 year of markets — prize giveaways!',
    featured: false,
    coords: [37.3382, -121.8863],
    source: 'SJ Downtown',
    sourceUrl: 'https://sjdowntown.com',
    recurring: true,
  },
  {
    title: 'Today Morning Yoga',
    date: 'Today',
    time: '8:00am',
    location: 'Plaza de Cesar Chavez',
    address: 'San Jose Downtown',
    price: 'Free',
    attendees: 35,
    tags: ['Wellness', 'Morning', 'Fitness'],
    desc: 'Morning yoga session in the park. Bring a mat or use the provided ones.',
    featured: false,
    coords: [37.3370, -121.8873],
    source: 'Local Events',
    sourceUrl: 'https://sjdowntown.com',
    recurring: false,
  },
  {
    title: 'Tonight Jazz Night',
    date: 'Today',
    time: '6:00pm',
    location: 'San Jose Jazz Heritage Center',
    address: 'San Jose Downtown',
    price: '$15',
    attendees: 120,
    tags: ['Music', 'Jazz', 'Evening'],
    desc: 'Live jazz performances by local musicians. Doors open at 5:30 PM.',
    featured: false,
    coords: [37.3382, -121.8863],
    source: 'Live Music Events',
    sourceUrl: 'https://sjdowntown.com',
    recurring: false,
  },
  {
    title: 'Tomorrow Street Fair',
    date: 'Tomorrow',
    time: '10:00am',
    location: 'East Santa Clara Street',
    address: 'San Jose Downtown',
    price: 'Free',
    attendees: 250,
    tags: ['Fair', 'Community', 'Shopping'],
    desc: 'Street fair with local vendors, crafts, food trucks, and live performances.',
    featured: false,
    coords: [37.3390, -121.8850],
    source: 'SJ Events',
    sourceUrl: 'https://sjdowntown.com',
    recurring: false,
  },
  {
    title: 'This Weekend Art Walk',
    date: 'Sat May 25',
    time: '11:00am',
    location: 'Gallery District Downtown',
    address: 'San Jose Downtown',
    price: 'Free',
    attendees: 180,
    tags: ['Art', 'Weekend', 'Culture'],
    desc: 'Gallery walk featuring local artists, installations, and interactive art experiences.',
    featured: false,
    coords: [37.3375, -121.8880],
    source: 'Arts Council',
    sourceUrl: 'https://sjdowntown.com',
    recurring: false,
  },
  {
    title: 'This Weekend Farmers Market',
    date: 'Sun May 26',
    time: '9:00am',
    location: 'Downtown Farmers Market',
    address: 'San Jose Downtown',
    price: 'Free',
    attendees: 400,
    tags: ['Market', 'Weekend', 'Food'],
    desc: 'Weekly farmers market with fresh produce, local goods, and food vendors.',
    featured: false,
    coords: [37.3365, -121.8890],
    source: 'Farmers Market Assoc',
    sourceUrl: 'https://sjdowntown.com',
    recurring: true,
  },
]

// A photo for any place (used for your own walks): known spots first, then by kind
export const placePhoto = (place) => {
  const id = place?.id
  if (id === 'tech') return techMuseum
  if (id === 'italy') return littleItaly
  const byKind = { museum: artWorkshop, art: muralHunt, food: farmersMarket, park: harbor, school: techMuseum, theater: comedyNight, library: artWorkshop }
  return byKind[place?.kind] || eveningWalk
}
