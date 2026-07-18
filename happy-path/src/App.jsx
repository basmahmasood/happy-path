import { useState, useEffect, useMemo, useRef } from 'react'
import { createPortal } from 'react-dom'
import './styles/global.css'
import { colors, spacing, typography, shadows, transitions, cards, buttons } from './styles/designTokens'
import LeafletMapView from './LeafletMapView'
import SafeMapView from './SafeMapView'
import PrivatePublicToggle from './PrivatePublicToggle'
import ScrollableTimePicker from './ScrollableTimePicker'
import RouteSelector from './RouteSelector'
import logo from './assets/logo.png'
import { sanJoseLandmarks, generateWaypointsBetween, calculateDistance, calculateSafetyScore, generatePOIAlongPath } from './locationData'
import iconHome from './assets/home.svg'
import iconNeighbors from './assets/neighbors.png'
import iconPlan from './assets/plan.svg'
import iconProfile from './assets/profile.svg'
import iconMap from './assets/map.svg'
import iconEvents from './assets/events.svg'
import iconHomeActive from '../hp_assets/icons/Home-Active.svg'
import iconMapActive from '../hp_assets/icons/map-Active.svg'
import iconPlanActive from '../hp_assets/icons/plan-Active.svg'
import iconEventsActive from '../hp_assets/icons/Events-Active.svg'
import iconNeighborsActive from '../hp_assets/icons/neighbors-Active.png'
// Profile pictures for Neighbors Screen
import profilepic1 from '../hp_assets/profiles/profile picture 1.svg'
import profilepic3 from '../hp_assets/profiles/profile picture 3.svg'
import profilepic4 from '../hp_assets/profiles/profile picture 4.svg'
import profilepic5 from '../hp_assets/profiles/profile picture 5.svg'
import profilepic7 from '../hp_assets/profiles/profile picture 7.svg'
import profilepic8 from '../hp_assets/profiles/profile picture 8.svg'
import profilepic9 from '../hp_assets/profiles/profile picture 9.svg'
import profilepic11 from '../hp_assets/profiles/profile picture 11.svg'
import profilepic12 from '../hp_assets/profiles/profile picture 12.svg'
import profilePictureIcon from '../hp_assets/icons/profilepicture.svg'
import yourwalk from '../hp_assets/yourwalk.svg'
import whereIcon from '../hp_assets/icons/where.svg'
import destinationIcon from '../hp_assets/icons/destination.svg'
// Predefined route map assets
import mapScreenshot1 from '../hp_assets/maps/screenshot1.png'
import mapScreenshot2 from '../hp_assets/maps/screenshot2.png'
import mapScreenshot3 from '../hp_assets/maps/screenshot3.png'
// Home page block card photos
import techMuseumPhoto from '../hp_assets/home/tech-museum.jpg'
import littleItalyPhoto from '../hp_assets/home/little-italy.jpg'
import farmersMarketPhoto from '../hp_assets/home/farmers-market.jpg'
import comedyNightPhoto from '../hp_assets/home/comedy-night.jpg'
import artWorkshopPhoto from '../hp_assets/home/art-workshop.jpg'
// Neighbors walk card photos (per-section variants)
import farmersMarketLoopMorningPhoto from '../hp_assets/home/farmers-market-loop-morning.jpg'
import farmersMarketLoopWeekendPhoto from '../hp_assets/home/farmers-market-loop-weekend.jpg'
import muralHuntMorningPhoto from '../hp_assets/home/mural-hunt-morning.jpg'
import muralHuntWeekendPhoto from '../hp_assets/home/mural-hunt-weekend.jpg'
import harborSunsetWalkPhoto from '../hp_assets/home/harbor-sunset-walk.jpg'
// UI icons (replacing emoji across Plans, Events, Neighbors)
import iconEdit from '../hp_assets/icons/Edit.svg'
import iconHeart from '../hp_assets/icons/Heart.svg'
import iconFilledHeart from '../hp_assets/icons/filledHeart.svg'
import iconDelete from '../hp_assets/icons/Delete.svg'
import iconPrivate from '../hp_assets/icons/Private.svg'
import iconPublic from '../hp_assets/icons/Public.svg'
import iconGoing from '../hp_assets/icons/Going.svg'
import iconNeighborsGoing from '../hp_assets/icons/neighbors.png'
import iconTime from '../hp_assets/icons/Time.svg'
import iconTimer from '../hp_assets/icons/Timer.svg'
import iconLink from '../hp_assets/icons/Link.svg'
import iconMorningWalk from '../hp_assets/icons/Morning Walk.svg'
import iconEveningWalk from '../hp_assets/icons/Evening Walk.svg'
import iconWeekendWalks from '../hp_assets/icons/Weekend Walks.svg'
// Plan card detail icons
import iconTimeAndDate from '../hp_assets/icons/Timeanddate.svg'
import iconSafetyPrivate from '../hp_assets/icons/Safety - Private.svg'
import iconSafetyPublic from '../hp_assets/icons/Safety - Public.svg'
// Events map view background
import defaultEventMapImg from '../hp_assets/map/default map view.png'

// ── Design Tokens (mapped from designTokens.js) ────────────────────────────────────────────────
const C = {
  bg: colors.lightGray,        // Page background
  card: colors.white,          // Card backgrounds
  accent: colors.primary,      // Primary accent (pink)
  accentPale: colors.primary,  // Light accent (now using primary)
  text: colors.darkText,       // Primary text
  muted: colors.lightText,     // Secondary text
  border: colors.border,       // Borders
  teal: colors.primary,        // Tags (now using primary for consistency)
  pink: colors.primary,        // Pink accent
  purple: colors.accent,       // Purple accent
  blue: colors.primary,        // Blue removed - use primary instead
  green: colors.accent,        // Green accent (map to purple)
  orange: colors.primary,      // Orange removed - use primary instead
}

// ── Gradient Helper ───────────────────────────────────────
const primaryGradient = `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primary} 100%)`

// ── Reusable Icon Component ───────────────────────────────────────
// Renders an image/SVG asset at a consistent size and vertical alignment.
// Pass `alt` for meaningful icons; leave empty for decorative ones.
// Light mode icons automatically use reduced opacity for lighter appearance.
function AppIcon({ src, alt = '', size = 16, style = {}, light = false, color = null }) {
  return (
    <img
      src={src}
      alt={alt}
      aria-hidden={alt === '' ? true : undefined}
      style={{
        width: size,
        height: size,
        objectFit: 'contain',
        display: 'inline-block',
        verticalAlign: 'middle',
        flexShrink: 0,
        opacity: light ? 0.6 : 1,
        filter: color === 'gray' ? 'brightness(0) saturate(1) opacity(0.47)' : undefined,
        ...style,
      }}
    />
  )
}

// ── Reusable Empty State ──────────────────────────────────────────
// Designed placeholder for lists that can be empty: soft icon badge,
// title, supporting line, and an optional call-to-action button.
function EmptyState({ icon, title, subtitle, actionLabel, onAction }) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center',
      padding: '28px 20px',
      gap: 6,
    }}>
      <div style={{
        width: 56,
        height: 56,
        borderRadius: '50%',
        background: 'rgba(255, 77, 158, 0.08)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 6,
      }}>
        {icon && <img src={icon} alt="" aria-hidden="true" style={{ width: 26, height: 26, opacity: 0.85 }} />}
      </div>
      <div style={{ fontSize: 14, fontWeight: 700, color: colors.darkText }}>{title}</div>
      {subtitle && (
        <div style={{ fontSize: 12, color: colors.lightText, maxWidth: 220, lineHeight: 1.45 }}>
          {subtitle}
        </div>
      )}
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          style={{
            marginTop: 10,
            background: colors.primary,
            color: '#fff',
            border: 'none',
            borderRadius: 20,
            padding: '8px 18px',
            fontSize: 13,
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          {actionLabel}
        </button>
      )}
    </div>
  )
}

// ── Block Card ────────────────────────────────────────────────────
// Opal-style block: full-bleed artwork with a title overlaid at the
// bottom, a short description, and a subtle action pill. Used in the
// home "Popular routes" and "Nearby right now" carousels.
function BlockCard({ image, icon, title, subtitle, badge, actionLabel, onClick }) {
  return (
    <div
      className="hp-card"
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick?.() } }}
      style={{
        flexShrink: 0,
        width: 176,
        borderRadius: 20,
        overflow: 'hidden',
        background: colors.white,
        border: `1px solid ${colors.border}`,
        boxShadow: '0 4px 14px rgba(0, 0, 0, 0.08)',
        cursor: 'pointer',
        scrollSnapAlign: 'start',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Artwork with title overlay */}
      <div style={{ position: 'relative', height: 148 }}>
        <img
          src={image}
          alt=""
          aria-hidden="true"
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(to top, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0.15) 45%, rgba(0,0,0,0) 72%)',
        }} />
        {badge != null && (
          <div style={{
            position: 'absolute',
            top: 10,
            right: 10,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            background: 'rgba(255,255,255,0.92)',
            borderRadius: 20,
            padding: '3px 8px',
            fontSize: 10,
            fontWeight: 700,
            color: colors.darkText,
          }}>
            <AppIcon src={iconGoing} alt="" size={12} />
            {badge}
          </div>
        )}
        <div style={{
          position: 'absolute',
          left: 12,
          right: 12,
          bottom: 10,
          display: 'flex',
          alignItems: 'center',
          gap: 6,
        }}>
          {icon && (
            <img src={icon} alt="" aria-hidden="true" width="15" height="15"
              style={{ flexShrink: 0, filter: 'brightness(0) invert(1)' }} />
          )}
          <div style={{
            color: '#fff',
            fontSize: 15,
            fontWeight: 800,
            lineHeight: 1.15,
            textShadow: '0 1px 6px rgba(0,0,0,0.5)',
          }}>
            {title}
          </div>
        </div>
      </div>

      {/* Body */}
      <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
        <div style={{ fontSize: 12, color: colors.lightText, lineHeight: 1.4, flex: 1 }}>
          {subtitle}
        </div>
        <div style={{
          width: '100%',
          borderRadius: 14,
          padding: '9px 0',
          background: 'rgba(255, 77, 158, 0.10)',
          color: colors.textPink,
          fontSize: 13,
          fontWeight: 700,
          textAlign: 'center',
        }}>
          {actionLabel}
        </div>
      </div>
    </div>
  )
}

// ── Predefined Routes (Curated Figma Maps) ───────────────────────
// ── Venues & Routes Data ─────────────────────────────────────────
const venues = [
  { x: 70, y: 265, emoji: '', label: 'Farmers Market', color: C.green },
  { x: 310, y: 245, emoji: '', label: 'Comedy Night', color: C.orange },
  { x: 340, y: 255, emoji: '', label: 'Open Mic', color: C.teal },
  { x: 280, y: 265, emoji: '', label: 'Cozy Café', color: C.accent },
  { x: 320, y: 270, emoji: '', label: 'Rose Garden', color: C.green },
  { x: 60, y: 280, emoji: '', label: 'Library', color: C.teal },
  { x: 210, y: 65, emoji: '', label: 'Art Studio', color: C.orange },
]

const routes = [
  {
    color: C.teal,
    points: [[55, 260], [90, 200], [130, 155], [175, 110], [230, 90], [290, 105], [330, 140]],
    label: 'Teal Route',
  },
  {
    color: C.accent,
    points: [[55, 260], [85, 240], [120, 225], [160, 200], [200, 185], [245, 175], [290, 190], [330, 210]],
    label: 'Orange Route',
  },
  {
    color: C.orange,
    points: [[55, 260], [75, 220], [80, 170], [95, 130], [115, 100], [155, 75], [210, 65], [270, 75], [320, 90]],
    label: 'Yellow Route',
  },
]

// Array of profile pictures for randomization
const profilePictures = [profilepic1, profilepic3, profilepic4, profilepic5, profilepic7, profilepic8, profilepic9, profilepic11, profilepic12]

const walks = [
  {
    host: 'maya_walks',
    avatar: profilePictures[0],
    handle: '@maya_walks',
    title: 'Sunrise Farmers Market Loop',
    time: 'Sat 7:30am',
    dur: '45 min',
    joined: 8,
    emoji: '',
    color: C.green,
    image: farmersMarketLoopMorningPhoto,
    imageWeekend: farmersMarketLoopWeekendPhoto,
    tags: ['Morning', 'Social', 'Weekend'],
    desc: 'A gentle morning stroll through the market. Coffee stop included!',
  },
  {
    host: 'dev_explores',
    avatar: profilePictures[1],
    handle: '@dev_explores',
    title: 'Mural Hunt Downtown',
    time: 'Sun 11am',
    dur: '90 min',
    joined: 4,
    emoji: '',
    color: C.teal,
    image: muralHuntMorningPhoto,
    imageWeekend: muralHuntWeekendPhoto,
    tags: ['Art', 'Weekend', 'Morning'],
    desc: 'Hunt for hidden street art with a local guide. Bring your camera!',
  },
  {
    host: 'sara_steps',
    avatar: profilePictures[2],
    handle: '@sara_steps',
    title: 'Harbor Sunset Walk',
    time: 'Fri 6:30pm',
    dur: '30 min',
    joined: 12,
    emoji: '',
    color: C.orange,
    image: harborSunsetWalkPhoto,
    tags: ['Scenic', 'Evening'],
    desc: 'Golden hour along the harbor. Perfect for winding down the week.',
  },
]

const forecast = [
  { time: '7am', icon: '', temp: '62°' },
  { time: '10am', icon: '', temp: '68°' },
  { time: '1pm', icon: '', temp: '72°' },
  { time: '4pm', icon: '', temp: '69°' },
  { time: '7pm', icon: '', temp: '64°' },
]

const tomorrowPlans = [
  {
    emoji: '',
    title: 'Morning Constitutional',
    sub: 'Best window: 7–9am · Perfect weather',
    color: C.orange,
    badge: 'Ideal',
    desc: 'Light breeze, 65°F. Your best window for a long walk this week.',
  },
  {
    emoji: '',
    title: 'Saturday Market',
    sub: '9am–1pm · 0.4 mi away',
    color: C.green,
    badge: 'Nearby',
    desc: 'Local vendors, fresh produce, live music. Free entry.',
  },
  {
    emoji: '',
    title: 'Outdoor Theatre',
    sub: '6pm · $8 suggested · Riverfront',
    color: C.teal,
    badge: 'Popular',
    desc: 'Free outdoor Shakespeare. Bring a blanket and snacks!',
  },
]

// ── Event Filtering Function ────────────────────────────────────────
function filterEventsByTime(eventsList, timeFilter) {
  if (timeFilter === 'All') return eventsList

  // Parse event dates - handle formats like "Sat May 9", "Today", "Tomorrow"
  const parseEventDate = (dateStr) => {
    if (dateStr.toLowerCase() === 'today') return new Date()
    if (dateStr.toLowerCase() === 'tonight') return new Date()
    if (dateStr.toLowerCase() === 'tomorrow') {
      const tomorrow = new Date()
      tomorrow.setDate(tomorrow.getDate() + 1)
      return tomorrow
    }

    const [dayName, month, day] = dateStr.split(' ')
    const year = new Date().getFullYear()
    return new Date(`${month} ${day}, ${year}`)
  }

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)

  const weekEnd = new Date(today)
  weekEnd.setDate(weekEnd.getDate() + 7)

  return eventsList.filter(event => {
    const eventDate = parseEventDate(event.date)
    eventDate.setHours(0, 0, 0, 0)

    switch (timeFilter) {
      case 'Today':
        return eventDate.getTime() === today.getTime()
      case 'Tonight':
        // Events after 5 PM today
        return eventDate.getTime() === today.getTime() && parseInt(event.time) >= 17
      case 'Tomorrow':
        return eventDate.getTime() === tomorrow.getTime()
      case 'This Week':
        return eventDate >= today && eventDate <= weekEnd
      case 'This Weekend':
        const dayOfWeek = eventDate.getDay()
        return dayOfWeek === 6 || dayOfWeek === 0 // Saturday or Sunday
      default:
        return true
    }
  })
}

// ── Helper Function to Get Route Map ────────────────────────────
function getRouteMap(startLocation, endLocation) {
  const start = startLocation?.toLowerCase().trim() || ''
  const end = endLocation?.toLowerCase().trim() || ''

  // South Market Street → Community Family Festival
  if ((start.includes('south market') || start.includes('market street')) &&
      end.includes('community family')) {
    return mapScreenshot1
  }

  // San Jose State University → Tech Museum
  if (start.includes('san jose state') &&
      (end.includes('tech museum') || end.includes('tech'))) {
    return mapScreenshot2
  }

  // MLK Library / Martin Luther King Jr. Library → Little Italy
  if ((start.includes('mlk') || start.includes('martin luther king')) &&
      end.includes('italy')) {
    return mapScreenshot3
  }

  // Default to screenshot1 for any other combination
  return mapScreenshot1
}

const events = [
  {
    emoji: '',
    title: 'Community Family Festival: Scout-O-Rama',
    date: 'Sat Jul 4',
    time: '10:00am',
    location: 'History Park, San Jose',
    address: '635 Phelan Ave, San Jose, CA 95110',
    price: 'Free',
    color: C.green,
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
    emoji: '',
    title: 'The Bay ❤️\'s R & B - San Jose',
    date: 'Sat Jul 4',
    time: '1:30pm',
    location: 'Downtown San Jose',
    address: '194 S Market St, San Jose, CA 95113',
    price: 'Free',
    color: C.orange,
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
    emoji: '',
    title: 'Les Play House Festival: San Jose',
    date: 'Thu Jul 3',
    time: '8:00pm',
    location: 'SP2 Communal Bar + Restaurant',
    address: '390 Saratoga Ave, San Jose, CA 95129',
    price: 'Free',
    color: C.accent,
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
    emoji: '',
    title: 'Startup World Cup Silicon Valley 2026',
    date: 'Wed Jul 1',
    time: '5:00pm',
    location: 'Tech Museum of Innovation',
    address: '201 S Market St, San Jose, CA 95113',
    price: 'Free',
    color: C.teal,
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
    emoji: '',
    title: 'South Bay Expo 2026',
    date: 'Sun Jul 19',
    time: '12:00pm',
    location: 'San Jose Convention Center',
    address: '100 N 27th St, San Jose, CA 95116',
    price: 'Free',
    color: C.orange,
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
    emoji: '',
    title: 'San Jose Jazz Concert Series',
    date: 'Sat Jul 5',
    time: '8:00pm',
    location: 'San Jose Center for Performing Arts',
    address: '255 Almaden Blvd, San Jose, CA 95113',
    price: '$45',
    color: C.orange,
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
    emoji: '',
    title: 'Pride & Joy - San Jose',
    date: 'Sat Jul 11',
    time: '7:00pm',
    location: 'San Jose Theater',
    address: '42 W Santa Clara St, San Jose, CA 95113',
    price: 'Free',
    color: C.teal,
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
    emoji: '',
    title: 'Shakespeare in the Park - San Jose',
    date: 'Fri Jul 10',
    time: '7:30pm',
    location: 'Plaza de Cesar Chavez',
    address: 'San Jose Downtown',
    price: '$15',
    color: C.accent,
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
    emoji: '',
    title: 'Tech Summit & Innovation Conference 2026',
    date: 'Tue Jul 14',
    time: '8:00am',
    location: 'San Jose Convention Center',
    address: '100 N 27th St, San Jose, CA 95116',
    price: 'Free',
    color: C.accent,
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
    emoji: '',
    title: 'Women in Tech SV - AI - OutGeekWomen',
    date: 'Thu Jul 23',
    time: '6:00pm',
    location: 'San Jose Downtown',
    address: '194 S Market St, San Jose, CA 95113',
    price: '$30',
    color: C.teal,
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
    emoji: '',
    title: 'FoodieLand Food Festival - San Jose',
    date: 'Fri-Sun Jul 25-27',
    time: '3:00pm',
    location: 'Santa Clara County Fairgrounds',
    address: '344 Tully Rd, San Jose, CA 95111',
    price: 'Free',
    color: C.orange,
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
    emoji: '',
    title: 'Music Nights - Tribute to Johnny Cash',
    date: 'Sat Jul 18',
    time: '7:00pm',
    location: 'San Jose Theater',
    address: '42 W Santa Clara St, San Jose, CA 95113',
    price: '$35',
    color: C.accent,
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
    emoji: '',
    title: 'Whiskey in the Park 2026',
    date: 'Sat Jul 25',
    time: '5:00pm',
    location: 'History Park, San Jose',
    address: '635 Phelan Ave, San Jose, CA 95110',
    price: 'Free',
    color: C.orange,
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
    emoji: '',
    title: 'AI Supply Chain Hackathon 2026',
    date: 'Wed Jul 29',
    time: '5:00pm',
    location: 'San Jose Tech Hub',
    address: '1501 Technology Dr, San Jose, CA 95110',
    price: 'Free',
    color: C.teal,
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
    emoji: '',
    title: 'Professional Development Conference',
    date: 'Thu-Fri Jul 9-10',
    time: '9:00am',
    location: 'San Jose Convention Center',
    address: '100 N 27th St, San Jose, CA 95116',
    price: 'Free',
    color: C.teal,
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
    emoji: '',
    title: 'ArtNow 2026: Before / Between / Beyond Awards',
    date: 'Sat Jul 18',
    time: '3:00pm',
    location: 'San Jose Museum of Art',
    address: '110 S Market St, San Jose, CA 95113',
    price: 'Free',
    color: C.green,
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
    emoji: '',
    title: 'Free Museum Sundays at SJMA',
    date: 'Various Sundays',
    time: '10:00am',
    location: 'San Jose Museum of Art',
    address: '110 S Market St, San Jose, CA 95113',
    price: 'Free',
    color: C.teal,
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
    emoji: '',
    title: 'Tech Innovation Workshop Series',
    date: 'Fri Jul 31',
    time: '8:00am',
    location: 'San Jose Tech Hub',
    address: '1501 Technology Dr, San Jose, CA 95110',
    price: 'Free',
    color: C.accent,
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
    emoji: '',
    title: 'Downtown Farmers Market',
    date: 'Every Wednesday',
    time: '9:00am – 1:30pm',
    location: '101 Paseo de San Antonio',
    address: 'Downtown San Jose, CA 95113',
    price: 'Free',
    color: C.green,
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
    emoji: '',
    title: 'Today Morning Yoga',
    date: 'Today',
    time: '8:00am',
    location: 'Plaza de Cesar Chavez',
    address: 'San Jose Downtown',
    price: 'Free',
    color: C.green,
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
    emoji: '',
    title: 'Tonight Jazz Night',
    date: 'Today',
    time: '6:00pm',
    location: 'San Jose Jazz Heritage Center',
    address: 'San Jose Downtown',
    price: '$15',
    color: C.orange,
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
    emoji: '',
    title: 'Tomorrow Street Fair',
    date: 'Tomorrow',
    time: '10:00am',
    location: 'East Santa Clara Street',
    address: 'San Jose Downtown',
    price: 'Free',
    color: C.teal,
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
    emoji: '',
    title: 'This Weekend Art Walk',
    date: 'Sat May 25',
    time: '11:00am',
    location: 'Gallery District Downtown',
    address: 'San Jose Downtown',
    price: 'Free',
    color: C.accent,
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
    emoji: '',
    title: 'This Weekend Farmers Market',
    date: 'Sun May 26',
    time: '9:00am',
    location: 'Downtown Farmers Market',
    address: 'San Jose Downtown',
    price: 'Free',
    color: C.green,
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

// ── Event Venue Markers (San Jose area) ──────────────────────────
const eventVenues = [
  { name: 'History Park', emoji: '', lat: 37.3312, lng: -121.8904, color: C.green },
  { name: 'Downtown San Jose', emoji: '', lat: 37.3382, lng: -121.8863, color: C.orange },
  { name: 'SP2 Restaurant', emoji: '', lat: 37.3340, lng: -121.8840, color: C.accent },
  { name: 'Computer History Museum', emoji: '', lat: 37.3861, lng: -122.0839, color: C.teal },
  { name: 'Sunnyvale Theater', emoji: '', lat: 37.3688, lng: -122.0363, color: C.orange },
  { name: 'Plug and Play', emoji: '', lat: 37.3688, lng: -122.0363, color: C.accent },
  { name: 'County Fairgrounds', emoji: '', lat: 37.2707, lng: -121.4921, color: C.orange },
  { name: 'New Museum Los Gatos', emoji: '', lat: 37.2328, lng: -121.9726, color: C.teal },
]

// Convert lat/lng to SVG coordinates (simple projection for Bay Area)
function latLngToSVG(lat, lng) {
  // Bounding box: roughly 37.2 to 37.4 lat, -122.1 to -121.8 lng
  const x = ((lng + 122.1) / (122.1 - 121.8)) * 390
  const y = ((37.4 - lat) / (37.4 - 37.2)) * 290
  return [Math.max(10, Math.min(380, x)), Math.max(10, Math.min(280, y))]
}

// ── SVG Map Component ────────────────────────────────────────────
function MapView({ style, minimal = false }) {
  const [active, setActive] = useState(null)

  return (
    <div style={{ position: 'relative', borderRadius: 16, overflow: 'hidden', ...style }}>
      <svg viewBox="0 0 390 290" width="100%" style={{ display: 'block' }}>
        <rect width="390" height="290" fill={minimal ? '#EDD7F0' : '#FAF8FF'} />

        {[60, 120, 180, 240, 300].map((x) => (
          <line key={`v${x}`} x1={x} y1="0" x2={x} y2="290"
            stroke={minimal ? '#E8D9EC' : '#EDD7F0'} strokeWidth="8" />
        ))}
        {[50, 100, 150, 200, 250].map((y) => (
          <line key={`h${y}`} x1="0" y1={y} x2="390" y2={y}
            stroke={minimal ? '#E8D9EC' : '#EDD7F0'} strokeWidth="8" />
        ))}

        {!minimal && (
          <>
            <ellipse cx="160" cy="160" rx="45" ry="30" fill="${colors.primary}" opacity="0.2" />
            <ellipse cx="290" cy="230" rx="35" ry="22" fill="${colors.primary}" opacity="0.15" />
          </>
        )}

        {routes.map((r, i) => (
          <polyline
            key={i}
            points={r.points.map((p) => p.join(',')).join(' ')}
            fill="none"
            stroke={r.color}
            strokeWidth="3.5"
            strokeDasharray="6 4"
            strokeLinecap="round"
            opacity="0.9"
          />
        ))}

        {venues.map((v, i) => (
          <g key={i} style={{ cursor: 'pointer' }} onClick={() => setActive(active === i ? null : i)}>
            <circle cx={v.x} cy={v.y} r="16" fill={C.card}
              stroke={active === i ? v.color : C.border}
              strokeWidth={active === i ? 2.5 : 1.5}
              filter="url(#shadow)" />
            <text x={v.x} y={v.y + 5} textAnchor="middle" fontSize="13">
              {v.emoji}
            </text>
          </g>
        ))}

        {/* Event venue markers */}
        {eventVenues.map((venue, i) => {
          const [x, y] = latLngToSVG(venue.lat, venue.lng)
          return (
            <g key={`event-${i}`} style={{ cursor: 'pointer' }} onClick={() => setActive(`event-${i}`)}>
              <circle cx={x} cy={y} r="14" fill={C.card}
                stroke={active === `event-${i}` ? venue.color : C.border}
                strokeWidth={active === `event-${i}` ? 2.5 : 1.5}
                filter="url(#shadow)" />
              <text x={x} y={y + 4} textAnchor="middle" fontSize="12">
                {venue.emoji}
              </text>
            </g>
          )
        })}

        <circle cx="55" cy="260" r="9" fill={C.accent} stroke="white" strokeWidth="2.5" />
        <circle cx="55" cy="260" r="14" fill={C.accent} opacity="0.2" />

        <text x="360" y="22" fontSize="18" textAnchor="middle">
        </text>

        <rect x="8" y="8" width="70" height="18" rx="9" fill={C.card} opacity="0.85" />
        <text x="43" y="20" textAnchor="middle" fontSize="9" fontWeight="700"
          fill={C.muted} fontFamily="Plus Jakarta Sans, sans-serif">
          Jul 2026
        </text>

        <defs>
          <filter id="shadow" x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="1" stdDeviation="2" floodOpacity="0.12" />
          </filter>
        </defs>
      </svg>

      {active !== null && (
        <div
          style={{
            position: 'absolute',
            left: typeof active === 'string' && active.startsWith('event-')
              ? `${(latLngToSVG(eventVenues[parseInt(active.split('-')[1])].lat, eventVenues[parseInt(active.split('-')[1])].lng)[0] / 390) * 100}%`
              : `${(venues[active].x / 390) * 100}%`,
            top: typeof active === 'string' && active.startsWith('event-')
              ? `${(latLngToSVG(eventVenues[parseInt(active.split('-')[1])].lat, eventVenues[parseInt(active.split('-')[1])].lng)[1] / 290) * 100}%`
              : `${(venues[active].y / 290) * 100}%`,
            transform: 'translate(-50%, -130%)',
            background: C.card,
            border: `1px solid ${C.border}`,
            borderRadius: 10,
            padding: '5px 10px',
            fontSize: 11,
            fontWeight: 600,
            color: C.text,
            whiteSpace: 'nowrap',
            boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
            pointerEvents: 'none',
          }}
        >
          {typeof active === 'string' && active.startsWith('event-')
            ? `${eventVenues[parseInt(active.split('-')[1])].emoji} ${eventVenues[parseInt(active.split('-')[1])].name}`
            : `${venues[active].emoji} ${venues[active].label}`}
        </div>
      )}

      <div
        style={{
          position: 'absolute',
          bottom: 8,
          right: 8,
          background: 'rgba(255,255,255,0.9)',
          borderRadius: 8,
          padding: '5px 8px',
          display: 'flex',
          flexDirection: 'column',
          gap: 3,
        }}
      >
        {routes.map((r, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <div style={{ width: 18, height: 2.5, background: r.color, borderRadius: 2 }}></div>
            <span style={{ fontSize: 9, color: C.muted, fontWeight: 600 }}>
              {r.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Today View ───────────────────────────────────────────────────
function TodayView({ onShowRoutes }) {
  const [startLocation, setStartLocation] = useState('Current Location')
  const [endLocation, setEndLocation] = useState('')
  const [randomLocations, setRandomLocations] = useState({})

  const popularSpots = ['Riverside Park', 'Downtown Market', 'Botanical Garden', 'Harbor Walk']

  useEffect(() => {
    const shuffled = [...sanJoseLandmarks].sort(() => Math.random() - 0.5)
    setRandomLocations({
      start: { name: 'Current Location', coords: [37.3382, -121.8863] },
      end: shuffled[0] || shuffled[0],
    })
  }, [])

  // Home view: Show location input + planned walks
  return (
    <div style={{ padding: `${spacing.lg}px ${spacing.lg}px`, display: 'flex', flexDirection: 'column', gap: spacing.md, overflow: 'auto', flex: 1 }}>
      {/* Location Selection Section */}
      <div>
        <div style={{ fontSize: 20, fontWeight: 800, color: C.text, marginBottom: 10 }}>
          Where would you like to walk?
        </div>

        {/* Route Selector */}
        <RouteSelector
          startLocation={startLocation}
          onStartChange={setStartLocation}
          startOptions={landmarks.map(l => l.name)}
          endLocation={endLocation}
          onEndChange={setEndLocation}
          endOptions={['Little Italy', 'Tech Museum', 'Civic Center', 'Adobe Headquarters', 'Young-Hoff', 'SOFA District', 'Market Street']}
        />

        {/* Popular Spots */}
        <div style={{ marginBottom: spacing.md }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: C.muted, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 }}>
            Popular spots neighbors are walking to
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {popularSpots.map((spot) => (
              <button
                key={spot}
                onClick={() => setEndLocation(spot)}
                style={{
                  background: endLocation === spot ? 'primaryGradient' : C.card,
                  border: `1px solid ${endLocation === spot ? colors.primary : C.border}`,
                  borderRadius: 20,
                  padding: '6px 12px',
                  fontSize: 12,
                  fontWeight: 600,
                  color: endLocation === spot ? 'white' : C.text,
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                {spot}
              </button>
            ))}
          </div>
        </div>

        {/* Show Routes Button */}
        <button
          onClick={() => onShowRoutes?.(startLocation, endLocation)}
          disabled={!endLocation}
          style={{
            width: '100%',
            padding: '12px',
            background: endLocation ? 'primaryGradient' : C.muted,
            color: 'white',
            border: 'none',
            borderRadius: 16,
            fontSize: 14,
            fontWeight: 700,
            cursor: endLocation ? 'pointer' : 'not-allowed',
            transition: 'all 0.2s',
            opacity: endLocation ? 1 : 0.5,
          }}
        >
          Show Routes
        </button>
      </div>

      {/* Your Happy Walks Section */}
      <div style={{ fontSize: 20, fontWeight: 800, color: C.text, marginTop: 8 }}>
        Your Happy Walks
      </div>

      {/* Ongoing Walks Section */}
      <div>
        <div style={{ ...typography.subheading, color: C.text, marginBottom: 10 }}>
          🔴 Ongoing now
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div
            style={{
              background: 'linear-gradient(135deg, #FFE5F0 0%, #FFF0F5 100%)',
              borderRadius: 12,
              padding: '14px',
              border: `1.5px solid rgb(255, 77, 158)`,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              cursor: 'pointer',
            }}
          >
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: C.text }}>
                Harbor Sunset Walk
              </div>
              <div style={{ fontSize: 11, color: C.muted, marginTop: 4 }}>
                👤 Sara K. · 📍 0.5 mi away · ⏱️ 12 min remaining
              </div>
            </div>
            <button
              style={{
                background: colors.primary,
                color: 'white',
                border: 'none',
                borderRadius: 20,
                padding: '6px 14px',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                marginLeft: 8,
              }}
            >
              View
            </button>
          </div>
        </div>
      </div>

      {/* Planned Walks Section */}
      <div>
        <div style={{ ...typography.subheading, color: C.text, marginBottom: 10 }}>
          📅 Planned for you
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {[
            { title: 'Downtown to Riverside Park Loop', date: 'Tomorrow 9am', duration: '35 min', color: colors.primary },
            { title: 'Tech Museum to Kelley Park Walk', date: 'Saturday 10am', duration: '45 min', color: '${colors.primary}' },
            { title: 'Market Street Cultural Trail', date: 'Next Sunday 2pm', duration: '25 min', color: '${colors.primary}' },
          ].map((walk, idx) => (
            <div
              key={idx}
              style={{
                background: C.card,
                borderRadius: 12,
                padding: `${spacing.lg}px`,
                border: `1.5px solid ${walk.color}33`,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                cursor: 'pointer',
              }}
            >
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: C.text }}>
                  {walk.title}
                </div>
                <div style={{ fontSize: 11, color: C.muted, marginTop: 4 }}>
                  {walk.date} · {walk.duration}
                </div>
              </div>
              <button
                style={{
                  background: walk.color,
                  color: 'white',
                  border: 'none',
                  borderRadius: 20,
                  padding: '6px 14px',
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  marginLeft: 8,
                }}
              >
                Start
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Group Walks Section */}
      <div>
        <div style={{ ...typography.subheading, color: C.text, marginBottom: 10 }}>
          👥 Group walks
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {[
            { host: 'Maya R.', title: 'Sunrise Farmers Market Loop', time: 'Tomorrow 7:30am', joined: 8, color: C.accent },
            { host: 'Dev P.', title: 'Mural Hunt Downtown', time: 'Sunday 11am', joined: 4, color: C.teal },
            { host: 'Sara K.', title: 'Harbor Sunset Walk', time: 'Friday 6:30pm', joined: 12, color: C.orange },
          ].map((walk, idx) => (
            <div
              key={idx}
              style={{
                background: C.card,
                borderRadius: 12,
                padding: `${spacing.lg}px`,
                border: `1px solid ${C.border}`,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                cursor: 'pointer',
              }}
            >
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: C.text }}>
                  {walk.title}
                </div>
                <div style={{ fontSize: 11, color: C.muted, marginTop: 4 }}>
                  {walk.host} · {walk.time} · {walk.joined} joined
                </div>
              </div>
              <button
                style={{
                  background: C.accentPale,
                  color: C.accent,
                  border: `1.5px solid ${C.accent}`,
                  borderRadius: 20,
                  padding: '6px 12px',
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  marginLeft: 8,
                }}
              >
                Join
              </button>
            </div>
          ))}
        </div>
      </div>

      <div style={{ height: 8 }} />
    </div>
  )
}

// Separate Explore View Component
function ExploreView({ onCustomPathCreate, onNavigateToMap, onNavigateToPlan }) {
  const [started, setStarted] = useState(false)

  const StartingPointPinIcon = () => (
    <img src={whereIcon} alt="Where" width="20" height="24" style={{ verticalAlign: 'middle', filter: `brightness(0) saturate(100%) invert(35%) sepia(59%) saturate(1149%) hue-rotate(306deg) brightness(103%) contrast(101%)` }} />
  );

  const DestinationPinIcon = () => (
    <img src={destinationIcon} alt="Destination" width="20" height="24" style={{ verticalAlign: 'middle', filter: `brightness(0) saturate(100%) invert(35%) sepia(59%) saturate(1149%) hue-rotate(306deg) brightness(103%) contrast(101%)` }} />
  );

  const MutedStartingPinIcon = () => (
    <img src={whereIcon} alt="Where" width="20" height="24" style={{ verticalAlign: 'middle', filter: `brightness(0) saturate(100%) invert(60%)` }} />
  );

  const MutedDestinationPinIcon = () => (
    <img src={destinationIcon} alt="Destination" width="20" height="24" style={{ verticalAlign: 'middle', filter: `brightness(0) saturate(100%) invert(60%)` }} />
  );

  return (
    <div style={{ padding: `${spacing.lg}px ${spacing.lg}px`, display: 'flex', flexDirection: 'column', gap: spacing.xl, overflow: 'auto', flex: 1, background: 'linear-gradient(180deg, rgba(255, 223, 241, 0.5) 0%, rgba(255, 184, 224, 0.5) 100%)' }}>
      {/* Welcome Header */}
      <div style={{ fontSize: 20, fontWeight: 800, color: C.text }}>
        Welcome Sarah
      </div>

      {/* Where? Field with Plan Button - HERO SECTION */}
      <div style={{ display: 'flex', alignItems: 'center', gap: spacing.md }}>

        <div
          onClick={() => onNavigateToMap?.()}
          style={{
            flex: 1,
            background: colors.white,
            borderRadius: 24,
            padding: `${spacing.md}px ${spacing.lg}px`,
            border: `1px solid ${colors.border}`,
            cursor: 'pointer',
            transition: 'all 0.2s',
            display: 'flex',
            alignItems: 'center',
            gap: spacing.md,
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1), 0 0 24px rgba(255, 77, 158, 0.4)',
          }}
        >
          <img src={whereIcon} alt="Where" width="16" height="20" style={{ flexShrink: 0, verticalAlign: 'middle', filter: `brightness(0) saturate(100%) invert(35%) sepia(59%) saturate(1149%) hue-rotate(306deg) brightness(103%) contrast(101%)` }} />
          <div style={{ fontSize: 15, color: colors.darkText, fontWeight: 500, flex: 1 }}>
            Where?
          </div>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }} aria-hidden="true">
            <path d="M6 9l6 6 6-6" stroke={colors.lightText} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <button
          onClick={() => onNavigateToPlan?.()}
          style={{
            background: colors.primary,
            color: colors.white,
            border: 'none',
            borderRadius: 20,
            padding: `${spacing.sm}px ${spacing.lg}px`,
            fontSize: 14,
            fontWeight: 600,
            cursor: 'pointer',
            whiteSpace: 'nowrap',
            flexShrink: 0,
          }}
        >
          Plan
        </button>
      </div>

      {/* Your Usual Walk */}
      <div className="hp-card" style={{
        background: C.card,
        borderRadius: 12,
        padding: 14,
        border: `1px solid ${colors.gray}`,
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
        marginBottom: spacing.lg,
      }}>
        <img
          src={yourwalk}
          alt="Your usual walk: Plaza de Cesar Chavez, 12 minutes"
          style={{
            width: 48,
            height: 48,
            borderRadius: 14,
            flexShrink: 0,
            objectFit: 'cover',
          }}
        />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: C.text }}>My Usual Stroll</div>
          <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>Plaza de Cesar Chavez · 12 mins</div>
          <div style={{ fontSize: 10, color: C.teal, fontWeight: 600, marginTop: 3 }}>
            Walked this 5× this month
          </div>
        </div>
        <div
          onClick={() => {
            setStarted(!started)
            // Navigate to Map page showing the usual walk route image
            onCustomPathCreate?.({ startLocation: 'Your Location', endLocation: 'Plaza de Cesar Chavez' })
          }}
          style={{
            fontSize: 18,
            background: 'transparent',
            border: 'none',
            width: 32,
            height: 32,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: colors.primary,
            fontWeight: 700,
            lineHeight: 1,
            cursor: 'pointer',
          }}
        >
          →
        </div>
      </div>

      {/* Popular routes right now — Opal-style block cards */}
      <div>
        <div style={{ fontSize: 13, fontWeight: 600, color: '#A18896', marginBottom: 10 }}>
          Popular routes right now
        </div>
        <div
          className="scroll-carousel"
          role="region"
          aria-label="Popular routes"
          style={{
            display: 'flex',
            gap: 12,
            overflowX: 'auto',
            paddingBottom: 4,
            scrollSnapType: 'x mandatory',
            WebkitOverflowScrolling: 'touch',
            marginLeft: -spacing.lg,
            marginRight: -spacing.lg,
            paddingLeft: spacing.lg,
            paddingRight: spacing.lg,
          }}
        >
          {[
            { start: 'San Jose State University', end: 'Tech Museum', neighbors: 12, photo: techMuseumPhoto },
            { start: 'MLK Library', end: 'Little Italy', neighbors: 18, photo: littleItalyPhoto },
          ].map((route, i) => (
            <BlockCard
              key={i}
              image={route.photo}
              icon={destinationIcon}
              title={route.end}
              subtitle={`From ${route.start}`}
              badge={route.neighbors}
              actionLabel="View route"
              onClick={() => {
                const mapImage = getRouteMap(route.start, route.end)
                onCustomPathCreate?.({
                  name: `${route.start} to ${route.end}`,
                  startLocation: route.start,
                  endLocation: route.end,
                  mapImage,
                  color: colors.primary,
                  isPredefined: true,
                })
                onNavigateToMap?.()
              }}
            />
          ))}
        </div>
      </div>

      {/* Nearby right now — Opal-style block cards */}
      <div>
        <div style={{ fontSize: 13, fontWeight: 600, color: '#A18896', marginBottom: 10 }}>
          Nearby right now
        </div>
        <div
          className="scroll-carousel"
          role="region"
          aria-label="Nearby right now"
          style={{
            display: 'flex',
            gap: 12,
            overflowX: 'auto',
            paddingBottom: 4,
            scrollSnapType: 'x mandatory',
            WebkitOverflowScrolling: 'touch',
            marginLeft: -spacing.lg,
            marginRight: -spacing.lg,
            paddingLeft: spacing.lg,
            paddingRight: spacing.lg,
          }}
        >
          {[
            { title: 'Farmers Market', sub: 'Open now · 0.3 mi', image: farmersMarketPhoto },
            { title: 'Comedy Night', sub: 'Tonight 8pm · 0.5 mi', image: comedyNightPhoto },
            { title: 'Art Workshop', sub: 'Sat 2pm · Free', image: artWorkshopPhoto },
          ].map((item, i) => (
            <BlockCard
              key={i}
              image={item.image}
              title={item.title}
              subtitle={item.sub}
              actionLabel="Go"
              onClick={() => onCustomPathCreate?.({ startLocation: 'Your Location', endLocation: item.title })}
            />
          ))}
        </div>
      </div>

    </div>
  )
}

// ── Neighbors View ───────────────────────────────────────────────
function NeighborsView({ onJoinWalk, onPlanWalk }) {
  const [randomizedWalks, setRandomizedWalks] = useState([])
  const [walkFilter, setWalkFilter] = useState('All')
  const [showMoreFilters, setShowMoreFilters] = useState(false)

  useEffect(() => {
    // Shuffle walks array
    const shuffledWalks = [...walks].sort(() => Math.random() - 0.5)
    setRandomizedWalks(shuffledWalks)
  }, [])

  const displayWalks = randomizedWalks.length > 0 ? randomizedWalks : walks

  // Filter walks based on selected filter
  let filteredWalks = displayWalks
  if (walkFilter === 'Morning') {
    filteredWalks = displayWalks.filter(w => w.tags.includes('Morning'))
  } else if (walkFilter === 'Evening') {
    filteredWalks = displayWalks.filter(w => w.tags.includes('Evening'))
  } else if (walkFilter === 'Weekend') {
    filteredWalks = displayWalks.filter(w => w.tags.includes('Weekend'))
  }

  const primaryFilters = ['All', 'Morning']
  const secondaryFilters = ['Evening', 'Weekend']
  const walkFilters = showMoreFilters ? [...primaryFilters, ...secondaryFilters] : primaryFilters

  return (
    <div style={{ padding: `${spacing.lg}px ${spacing.lg}px`, display: 'flex', flexDirection: 'column', gap: spacing.xl, overflow: 'auto' }}>
      {/* Header - Plain Title with Plan Button */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ ...typography.heading, color: C.text }}>
          Walk with neighbors
        </div>
        <button
          onClick={onPlanWalk}
          style={{
            ...buttons.secondary,
            borderRadius: 20,
            padding: '8px 16px',
            fontSize: 12,
            fontWeight: 700,
            cursor: 'pointer',
            whiteSpace: 'nowrap',
            transition: 'all 0.2s',
          }}
        >
          Plan your walk
        </button>
      </div>

      {/* Walk Filters */}
      <div style={{
        display: 'flex',
        gap: spacing.sm,
        flexWrap: 'wrap',
        justifyContent: 'flex-start',
        alignItems: 'center',
      }}>
        {walkFilters.map((f) => (
          <button
            key={f}
            onClick={() => setWalkFilter(f)}
            style={{
              borderRadius: 20,
              padding: `${spacing.sm}px ${spacing.md}px`,
              fontSize: 12,
              fontWeight: 700,
              cursor: 'pointer',
              background: walkFilter === f ? 'transparent' : colors.gray,
              color: walkFilter === f ? colors.primary : C.muted,
              border: `${walkFilter === f ? '2' : '1'}px solid ${walkFilter === f ? colors.primary : C.border}`,
              whiteSpace: 'nowrap',
              transition: transitions.standard,
            }}
          >
            {f}
          </button>
        ))}
        {!showMoreFilters && (
          <button
            onClick={() => setShowMoreFilters(true)}
            aria-label="Show more filters"
            style={{
              borderRadius: 20,
              padding: `${spacing.sm}px ${spacing.md}px`,
              fontSize: 12,
              fontWeight: 600,
              cursor: 'pointer',
              background: colors.white,
              color: colors.lightText,
              border: `1px solid ${colors.border}`,
              whiteSpace: 'nowrap',
              transition: transitions.standard,
            }}
          >
            + More
          </button>
        )}
      </div>

      {/* Morning Walks */}
      {(walkFilter === 'All' || walkFilter === 'Morning') && filteredWalks.filter(w => w.tags.includes('Morning')).length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: spacing.md }}>
          <div style={{ ...typography.subheading, color: C.text, paddingLeft: 4, marginTop: 4, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
            <AppIcon src={iconMorningWalk} alt="" size={18} color="gray" />
            Morning Walks
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: spacing.md }}>
            {filteredWalks.filter(w => w.tags.includes('Morning')).map((w, i) => (
              <NeighborBlockCard key={i} w={w} onJoinWalk={onJoinWalk} />
            ))}
          </div>
        </div>
      )}

      {/* Evening Walks */}
      {(walkFilter === 'All' || walkFilter === 'Evening') && filteredWalks.filter(w => w.tags.includes('Evening')).length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: spacing.md }}>
          <div style={{ ...typography.subheading, color: C.text, paddingLeft: 4, marginTop: 4, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
            <AppIcon src={iconEveningWalk} alt="" size={18} color="gray" />
            Evening Walks
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: spacing.md }}>
            {filteredWalks.filter(w => w.tags.includes('Evening')).map((w, i) => (
              <NeighborBlockCard key={i} w={w} onJoinWalk={onJoinWalk} />
            ))}
          </div>
        </div>
      )}

      {/* Weekend Walks */}
      {(walkFilter === 'All' || walkFilter === 'Weekend') && filteredWalks.filter(w => w.tags.includes('Weekend')).length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: spacing.md }}>
          <div style={{ ...typography.subheading, color: C.text, paddingLeft: 4, marginTop: 4, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
            <AppIcon src={iconWeekendWalks} alt="" size={18} color="gray" />
            Weekend Walks
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: spacing.md }}>
            {filteredWalks.filter(w => w.tags.includes('Weekend')).map((w, i) => (
              <NeighborBlockCard key={i} w={w} onJoinWalk={onJoinWalk} useWeekendImage />
            ))}
          </div>
        </div>
      )}

      <div style={{ height: 8 }} />
    </div>
  )
}

// Opal-style block card: full-bleed image, title + tag chip overlaid at
// the top, a circular join button overlaid at the bottom, and a compact
// meta caption below. Falls back to a themed gradient when w.image is
// not yet set (see the `walks` array TODOs).
function NeighborBlockCard({ w, onJoinWalk, useWeekendImage = false }) {
  const [joined, setJoined] = useState(false)
  const primaryTag = w.tags[0]
  const tagColor = primaryTag === 'Morning' ? '#6B1BA3' : primaryTag === 'Evening' ? '#5B95FE' : primaryTag === 'Weekend' ? '#FFB833' : '#D946A6'
  const image = (useWeekendImage && w.imageWeekend) ? w.imageWeekend : w.image

  const handleJoin = () => {
    setJoined(!joined)
    if (!joined && onJoinWalk) {
      onJoinWalk(w)
    }
  }

  return (
    <div
      className="hp-card"
      style={{
        borderRadius: 20,
        overflow: 'hidden',
        background: colors.white,
        border: `1px solid ${colors.border}`,
        boxShadow: '0 4px 14px rgba(0, 0, 0, 0.08)',
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Artwork */}
      <div style={{
        position: 'relative',
        aspectRatio: '1 / 1',
        background: image ? undefined : `linear-gradient(150deg, ${tagColor}33 0%, rgba(255, 77, 158, 0.35) 100%)`,
      }}>
        {image && (
          <img src={image} alt="" aria-hidden="true"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
        )}
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, rgba(0,0,0,0.42) 0%, rgba(0,0,0,0) 32%), linear-gradient(0deg, rgba(0,0,0,0.30) 0%, rgba(0,0,0,0) 30%)',
        }} />

        {/* Tag chip */}
        <div style={{
          position: 'absolute',
          top: 10,
          right: 10,
          background: 'rgba(255,255,255,0.92)',
          borderRadius: 8,
          padding: '3px 8px',
          fontSize: 10,
          fontWeight: 700,
          color: tagColor,
        }}>
          {primaryTag}
        </div>

        {/* Title */}
        <div style={{
          position: 'absolute',
          top: 10,
          left: 10,
          right: 68,
          color: '#fff',
          fontSize: 14,
          fontWeight: 800,
          lineHeight: 1.2,
          textShadow: '0 1px 6px rgba(0,0,0,0.5)',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        }}>
          {w.title}
        </div>

        {/* Join action */}
        <button
          onClick={handleJoin}
          aria-label={joined ? `Leave ${w.title}` : `Join ${w.title}`}
          aria-pressed={joined}
          style={{
            position: 'absolute',
            bottom: 10,
            left: 10,
            width: 34,
            height: 34,
            borderRadius: '50%',
            border: 'none',
            background: joined ? colors.primary : 'rgba(0,0,0,0.38)',
            color: '#fff',
            fontSize: 15,
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            transition: 'background 0.2s',
          }}
        >
          {joined ? '✓' : '→'}
        </button>
      </div>

      {/* Caption */}
      <div style={{ padding: '8px 10px 10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 3 }}>
          <img src={w.avatar} alt="" aria-hidden="true" style={{ width: 15, height: 15, borderRadius: '50%', objectFit: 'cover' }} />
          <span style={{ fontSize: 10, fontWeight: 700, color: C.text }}>{w.host}</span>
        </div>
        <div style={{ fontSize: 10, color: C.muted, fontWeight: 500 }}>
          {w.time} · {w.dur} · {w.joined + (joined ? 1 : 0)} going
        </div>
      </div>
    </div>
  )
}

// ── Tomorrow View ────────────────────────────────────────────────
const landmarks = [
  { emoji: '🏫', name: 'San Jose State University', addr: 'SJSU Campus' },
  { emoji: '📚', name: 'MLK Library', addr: 'Downtown' },
  { emoji: '🎨', name: 'San Jose Museum', addr: 'Museum Quarter' },
  { emoji: '🛣️', name: 'South Market Street', addr: 'Market Street' },
  { emoji: '🏛️', name: 'Civic Center', addr: 'City Hall Area' },
]

const formatDate = (dateString) => {
  const [year, month, day] = dateString.split('-').map(Number)
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
  return `${months[month - 1]} ${day}, ${year}`
}

// Primary button style (based on Neighbors page button)
const primaryButtonStyle = {
  background: primaryGradient,
  color: 'white',
  border: 'none',
  borderRadius: 20,
  fontSize: 12,
  fontWeight: 700,
  cursor: 'pointer',
  transition: 'all 0.2s',
}

function TomorrowView({ endLocationProp = null, onNavigateToMap = null, savedPlans = [], setSavedPlans = () => {}, favoritedPlans = [], setFavoritedPlans = () => {}, initialTab = 'create', onInitialTabUsed = () => {}, planningFromEvent = false, setPlanningFromEvent = () => {}, pendingWalkProp = null, onClearPendingWalk = () => {}, convertWalkToPlan = () => {} }) {
  const [step, setStep] = useState('form')
  const [activeTab, setActiveTab] = useState(initialTab) // 'create' or 'myplans'
  const [startLocation, setStartLocation] = useState('')
  const [endLocation, setEndLocation] = useState(endLocationProp || '')
  const [selectedTime, setSelectedTime] = useState('10:30 AM')
  const [selectedDate, setSelectedDate] = useState('2026-05-08')
  const [isPublic, setIsPublic] = useState(false)
  const [showConfirmation, setShowConfirmation] = useState(false)
  const [confirmedPlan, setConfirmedPlan] = useState(null)
  const [isEditing, setIsEditing] = useState(false)
  const [isSaved, setIsSaved] = useState(false)
  const [showSaveConfirm, setShowSaveConfirm] = useState(false)
  const [expandPublic, setExpandPublic] = useState(true)
  const [expandPrivate, setExpandPrivate] = useState(true)
  const [expandEvents, setExpandEvents] = useState(true)
  const [expandNeighbors, setExpandNeighbors] = useState(true)
  const [pendingWalk, setPendingWalk] = useState(null)
  const [joinWalkIsPublic, setJoinWalkIsPublic] = useState(false)

  // Confirm joining walk with chosen privacy setting
  const confirmJoinWalk = () => {
    if (pendingWalk) {
      const plan = convertWalkToPlan(pendingWalk, joinWalkIsPublic)
      setSavedPlans([...savedPlans, plan])
      setPendingWalk(null)
      onClearPendingWalk()
      setActiveTab('myplans')
    }
  }

  // Update activeTab when initialTab changes and reset planTabToOpen after using initialTab
  useEffect(() => {
    if (initialTab !== 'create') {
      setActiveTab(initialTab)
      onInitialTabUsed()
    }
  }, [initialTab, onInitialTabUsed])

  // Handle pending walk from joining neighbor walk
  useEffect(() => {
    if (pendingWalkProp) {
      setPendingWalk(pendingWalkProp)
      setJoinWalkIsPublic(false)
    }
  }, [pendingWalkProp])

  const allTimes = ['7:00 AM', '8:30 AM', '10:30 AM', '12:00 PM', '2:30 PM', '4:00 PM', '6:30 PM', '8:00 PM', '10:00 PM', '12:00 AM']
  const afternoonTimes = ['10:30 AM', '12:00 PM', '2:30 PM', '4:00 PM', '6:30 PM', '8:00 PM', '10:00 PM']

  const getTimesForDate = () => {
    return selectedDate === '2026-05-08' ? afternoonTimes : allTimes
  }

  const handleSetPath = () => {
    if (startLocation && endLocation && selectedTime && selectedDate) {
      const plan = {
        id: Date.now(),
        startLocation,
        endLocation,
        selectedTime,
        selectedDate,
        isPublic,
        createdAt: new Date(),
        source: planningFromEvent ? 'event' : 'created',
      }
      setConfirmedPlan(plan)
      setSavedPlans([...savedPlans, plan])
      setShowConfirmation(true)
      if (planningFromEvent) {
        setPlanningFromEvent(false) // Reset the flag
      }
    }
  }

  // Get calendar days for the selected month
  const getDaysInMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
  }

  const getFirstDayOfMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay()
  }

  if (step === 'form') {
    return (
      <div style={{ padding: '14px 14px 100px 14px', display: 'flex', flexDirection: 'column', gap: 14, overflow: 'auto', flex: 1 }}>
        {/* Tab Structure */}
        <div style={{ display: 'flex', gap: 8, borderBottom: `1px solid ${C.border}`, marginBottom: 8 }}>
          <button
            onClick={() => {
              setActiveTab('create')
              setStep('form')
              setStartLocation('')
              setEndLocation('')
              setSelectedTime('10:30 AM')
              setSelectedDate('2026-05-08')
            }}
            style={{
              flex: 1,
              paddingBottom: 12,
              background: 'none',
              border: 'none',
              borderBottom: activeTab === 'create' ? `3px solid ${colors.primary}` : 'none',
              fontSize: 14,
              fontWeight: 700,
              color: activeTab === 'create' ? colors.primary : C.muted,
              cursor: 'pointer',
            }}
          >
            Create Plan
          </button>
          <button
            onClick={() => setActiveTab('myplans')}
            style={{
              flex: 1,
              paddingBottom: 12,
              background: 'none',
              border: 'none',
              borderBottom: activeTab === 'myplans' ? `3px solid ${colors.primary}` : 'none',
              fontSize: 14,
              fontWeight: 700,
              color: activeTab === 'myplans' ? colors.primary : C.muted,
              cursor: 'pointer',
            }}
          >
            My Plans
          </button>
        </div>

        {activeTab === 'myplans' ? (
          // My Plans Tab Content with Sections
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {savedPlans.length === 0 ? (
              <EmptyState
                icon={iconPlan}
                title="No plans yet"
                subtitle="Plan your first walk and it'll show up here."
                actionLabel="Create a plan"
                onAction={() => {
                  setActiveTab('create')
                  setStep('form')
                }}
              />
            ) : (
              <>
                {/* Your Public Paths Section */}
                {savedPlans.filter(p => p.source === 'created' && p.isPublic).length > 0 && (
                  <div>
                    <div
                      onClick={() => setExpandPublic(!expandPublic)}
                      style={{ fontSize: 12, fontWeight: 700, color: C.muted, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
                      Your Public Paths {!expandPublic && `(${savedPlans.filter(p => p.source === 'created' && p.isPublic).length})`}
                      <span style={{ fontSize: 16 }}>{expandPublic ? '▼' : '▶'}</span>
                    </div>
                    {expandPublic && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        {savedPlans.filter(p => p.source === 'created' && p.isPublic).map((plan) => (
                  <div
                    key={plan.id}
                    style={{
                      background: C.card,
                      borderRadius: 16,
                      padding: 14,
                      border: `1px solid rgba(255, 185, 51, 0.5)`,
                      boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                    }}
                >
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: C.text, display: 'flex', alignItems: 'center', gap: 8 }}>
                      <AppIcon src={whereIcon} alt="Where" size={14} light />
                      {plan.startLocation || 'Choose start'}
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: C.text, display: 'flex', alignItems: 'center', gap: 8 }}>
                      <AppIcon src={destinationIcon} alt="Destination" size={14} light />
                      {plan.endLocation}
                    </div>
                    <div style={{ fontSize: 12, color: C.muted, display: 'flex', alignItems: 'center', gap: 8 }}>
                      <AppIcon src={iconTimeAndDate} alt="Time" size={14} light />
                      {formatDate(plan.selectedDate)} · {plan.selectedTime}
                    </div>
                    <div style={{ fontSize: 12, color: C.muted, display: 'flex', alignItems: 'center', gap: 8 }}>
                      <AppIcon src={plan.isPublic ? iconSafetyPublic : iconSafetyPrivate} alt={plan.isPublic ? 'Public' : 'Private'} size={14} light />
                      {plan.isPublic ? 'Public' : 'Private'}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8, marginLeft: 12, flexShrink: 0 }}>
                    <button
                      onClick={() => {
                        setStartLocation(plan.startLocation)
                        setEndLocation(plan.endLocation)
                        setSelectedTime(plan.selectedTime)
                        setSelectedDate(plan.selectedDate)
                        setIsPublic(plan.isPublic)
                        setActiveTab('create')
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        fontSize: 16,
                        cursor: 'pointer',
                        padding: 0,
                      }}
                      title="Edit"
                    >
                      <AppIcon src={iconEdit} alt="Edit" size={16} light />
                    </button>
                    <button
                      onClick={() => {
                        if (favoritedPlans.includes(plan.id)) {
                          setFavoritedPlans(favoritedPlans.filter(id => id !== plan.id))
                        } else {
                          setFavoritedPlans([...favoritedPlans, plan.id])
                        }
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        padding: 0,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                      title="Favorite"
                    >
                      <AppIcon src={favoritedPlans.includes(plan.id) ? iconFilledHeart : iconHeart} alt="Favorite" size={20} light={!favoritedPlans.includes(plan.id)} />
                    </button>
                    <button
                      onClick={() => {
                        setSavedPlans(savedPlans.filter(p => p.id !== plan.id))
                        setFavoritedPlans(favoritedPlans.filter(id => id !== plan.id))
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        fontSize: 16,
                        cursor: 'pointer',
                        padding: 0,
                        color: C.muted,
                      }}
                      title="Delete"
                    >
                      <AppIcon src={iconDelete} alt="Delete" size={16} light />
                    </button>
                  </div>
                </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Your Private Paths Section */}
                {savedPlans.filter(p => p.source === 'created' && !p.isPublic).length > 0 && (
                  <div>
                    <div
                      onClick={() => setExpandPrivate(!expandPrivate)}
                      style={{ fontSize: 12, fontWeight: 700, color: C.muted, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
                      Your Private Paths {!expandPrivate && `(${savedPlans.filter(p => p.source === 'created' && !p.isPublic).length})`}
                      <span style={{ fontSize: 16 }}>{expandPrivate ? '▼' : '▶'}</span>
                    </div>
                    {expandPrivate && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        {savedPlans.filter(p => p.source === 'created' && !p.isPublic).map((plan) => (
                  <div
                    key={plan.id}
                    style={{
                      background: C.card,
                      borderRadius: 16,
                      padding: 14,
                      border: `1px solid rgba(92, 149, 254, 0.5)`,
                      boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                    }}
                >
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: C.text, display: 'flex', alignItems: 'center', gap: 8 }}>
                      <AppIcon src={whereIcon} alt="Where" size={14} light />
                      {plan.startLocation || 'Choose start'}
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: C.text, display: 'flex', alignItems: 'center', gap: 8 }}>
                      <AppIcon src={destinationIcon} alt="Destination" size={14} light />
                      {plan.endLocation}
                    </div>
                    <div style={{ fontSize: 12, color: C.muted, display: 'flex', alignItems: 'center', gap: 8 }}>
                      <AppIcon src={iconTimeAndDate} alt="Time" size={14} light />
                      {formatDate(plan.selectedDate)} · {plan.selectedTime}
                    </div>
                    <div style={{ fontSize: 12, color: C.muted, display: 'flex', alignItems: 'center', gap: 8 }}>
                      <AppIcon src={plan.isPublic ? iconSafetyPublic : iconSafetyPrivate} alt={plan.isPublic ? 'Public' : 'Private'} size={14} light />
                      {plan.isPublic ? 'Public' : 'Private'}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8, marginLeft: 12, flexShrink: 0 }}>
                    <button
                      onClick={() => {
                        setStartLocation(plan.startLocation)
                        setEndLocation(plan.endLocation)
                        setSelectedTime(plan.selectedTime)
                        setSelectedDate(plan.selectedDate)
                        setIsPublic(plan.isPublic)
                        setActiveTab('create')
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        fontSize: 16,
                        cursor: 'pointer',
                        padding: 0,
                      }}
                      title="Edit"
                    >
                      <AppIcon src={iconEdit} alt="Edit" size={16} light />
                    </button>
                    <button
                      onClick={() => {
                        if (favoritedPlans.includes(plan.id)) {
                          setFavoritedPlans(favoritedPlans.filter(id => id !== plan.id))
                        } else {
                          setFavoritedPlans([...favoritedPlans, plan.id])
                        }
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        padding: 0,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                      title="Favorite"
                    >
                      <AppIcon src={favoritedPlans.includes(plan.id) ? iconFilledHeart : iconHeart} alt="Favorite" size={20} light={!favoritedPlans.includes(plan.id)} />
                    </button>
                    <button
                      onClick={() => {
                        setSavedPlans(savedPlans.filter(p => p.id !== plan.id))
                        setFavoritedPlans(favoritedPlans.filter(id => id !== plan.id))
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        fontSize: 16,
                        cursor: 'pointer',
                        padding: 0,
                        color: C.muted,
                      }}
                      title="Delete"
                    >
                      <AppIcon src={iconDelete} alt="Delete" size={16} light />
                    </button>
                  </div>
                </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Event Paths Section */}
                {savedPlans.filter(p => p.source === 'event').length > 0 && (
                  <div>
                    <div
                      onClick={() => setExpandEvents(!expandEvents)}
                      style={{ fontSize: 12, fontWeight: 700, color: C.muted, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
                      Event Paths {!expandEvents && `(${savedPlans.filter(p => p.source === 'event').length})`}
                      <span style={{ fontSize: 16 }}>{expandEvents ? '▼' : '▶'}</span>
                    </div>
                    {expandEvents && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        {savedPlans.filter(p => p.source === 'event').map((plan) => (
                  <div
                    key={plan.id}
                    style={{
                      background: C.card,
                      borderRadius: 16,
                      padding: 14,
                      border: `1px solid rgba(152, 122, 227, 0.5)`,
                      boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                    }}
                >
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: C.text, display: 'flex', alignItems: 'center', gap: 8 }}>
                      <AppIcon src={whereIcon} alt="Where" size={14} light />
                      {plan.startLocation || 'Choose start'}
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: C.text, display: 'flex', alignItems: 'center', gap: 8 }}>
                      <AppIcon src={destinationIcon} alt="Destination" size={14} light />
                      {plan.endLocation}
                    </div>
                    <div style={{ fontSize: 12, color: C.muted, display: 'flex', alignItems: 'center', gap: 8 }}>
                      <AppIcon src={iconTimeAndDate} alt="Time" size={14} light />
                      {formatDate(plan.selectedDate)} · {plan.selectedTime}
                    </div>
                    <div style={{ fontSize: 12, color: C.muted, display: 'flex', alignItems: 'center', gap: 8 }}>
                      <AppIcon src={plan.isPublic ? iconSafetyPublic : iconSafetyPrivate} alt={plan.isPublic ? 'Public' : 'Private'} size={14} light />
                      {plan.isPublic ? 'Public' : 'Private'}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8, marginLeft: 12, flexShrink: 0 }}>
                    <button
                      onClick={() => {
                        setStartLocation(plan.startLocation)
                        setEndLocation(plan.endLocation)
                        setSelectedTime(plan.selectedTime)
                        setSelectedDate(plan.selectedDate)
                        setIsPublic(plan.isPublic)
                        setActiveTab('create')
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        fontSize: 16,
                        cursor: 'pointer',
                        padding: 0,
                      }}
                      title="Edit"
                    >
                      <AppIcon src={iconEdit} alt="Edit" size={16} light />
                    </button>
                    <button
                      onClick={() => {
                        if (favoritedPlans.includes(plan.id)) {
                          setFavoritedPlans(favoritedPlans.filter(id => id !== plan.id))
                        } else {
                          setFavoritedPlans([...favoritedPlans, plan.id])
                        }
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        padding: 0,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                      title="Favorite"
                    >
                      <AppIcon src={favoritedPlans.includes(plan.id) ? iconFilledHeart : iconHeart} alt="Favorite" size={20} light={!favoritedPlans.includes(plan.id)} />
                    </button>
                    <button
                      onClick={() => {
                        setSavedPlans(savedPlans.filter(p => p.id !== plan.id))
                        setFavoritedPlans(favoritedPlans.filter(id => id !== plan.id))
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        fontSize: 16,
                        cursor: 'pointer',
                        padding: 0,
                        color: C.muted,
                      }}
                      title="Delete"
                    >
                      <AppIcon src={iconDelete} alt="Delete" size={16} light />
                    </button>
                  </div>
                </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Neighbors walk Paths Section */}
                {savedPlans.filter(p => p.source === 'joined_walk').length > 0 && (
                  <div>
                    <div
                      onClick={() => setExpandNeighbors(!expandNeighbors)}
                      style={{ fontSize: 12, fontWeight: 700, color: C.muted, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
                      Neighbors walk Paths {!expandNeighbors && `(${savedPlans.filter(p => p.source === 'joined_walk').length})`}
                      <span style={{ fontSize: 16 }}>{expandNeighbors ? '▼' : '▶'}</span>
                    </div>
                    {expandNeighbors && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        {savedPlans.filter(p => p.source === 'joined_walk').map((plan) => (
                  <div
                    key={plan.id}
                    style={{
                      background: C.card,
                      borderRadius: 16,
                      padding: 14,
                      border: `1px solid rgba(255, 111, 191, 0.5)`,
                      boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                    }}
                  >
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <div style={{ fontSize: 13, fontWeight: 700, color: C.text, display: 'flex', alignItems: 'center', gap: 8 }}>
                        <AppIcon src={whereIcon} alt="Where" size={14} light />
                        {plan.startLocation || 'Choose start'}
                      </div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: C.text, display: 'flex', alignItems: 'center', gap: 8 }}>
                        <AppIcon src={destinationIcon} alt="Destination" size={14} light />
                        {plan.endLocation}
                      </div>
                      <div style={{ fontSize: 12, color: C.muted, display: 'flex', alignItems: 'center', gap: 8 }}>
                        <AppIcon src={iconTimeAndDate} alt="Time" size={14} light />
                        {formatDate(plan.selectedDate)} · {plan.selectedTime}
                      </div>
                      <div style={{ fontSize: 12, color: C.muted, display: 'flex', alignItems: 'center', gap: 8 }}>
                        <AppIcon src={plan.isPublic ? iconSafetyPublic : iconSafetyPrivate} alt={plan.isPublic ? 'Public' : 'Private'} size={14} light />
                        {plan.isPublic ? 'Public' : 'Private'}
                      </div>
                    </div>
                  <div style={{ display: 'flex', gap: 8, marginLeft: 12, flexShrink: 0 }}>
                    <button
                      onClick={() => {
                        setStartLocation(plan.startLocation)
                        setEndLocation(plan.endLocation)
                        setSelectedTime(plan.selectedTime)
                        setSelectedDate(plan.selectedDate)
                        setIsPublic(plan.isPublic)
                        setActiveTab('create')
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        fontSize: 16,
                        cursor: 'pointer',
                        padding: 0,
                      }}
                      title="Edit"
                    >
                      <AppIcon src={iconEdit} alt="Edit" size={16} light />
                    </button>
                    <button
                      onClick={() => {
                        if (favoritedPlans.includes(plan.id)) {
                          setFavoritedPlans(favoritedPlans.filter(id => id !== plan.id))
                        } else {
                          setFavoritedPlans([...favoritedPlans, plan.id])
                        }
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        padding: 0,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                      title="Favorite"
                    >
                      <AppIcon src={favoritedPlans.includes(plan.id) ? iconFilledHeart : iconHeart} alt="Favorite" size={20} light={!favoritedPlans.includes(plan.id)} />
                    </button>
                    <button
                      onClick={() => {
                        setSavedPlans(savedPlans.filter(p => p.id !== plan.id))
                        setFavoritedPlans(favoritedPlans.filter(id => id !== plan.id))
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        fontSize: 16,
                        cursor: 'pointer',
                        padding: 0,
                        color: C.muted,
                      }}
                      title="Delete"
                    >
                      <AppIcon src={iconDelete} alt="Delete" size={16} light />
                    </button>
                  </div>
                </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        ) : (
          // Create Plan Tab Content
          <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: 0 }}>
            {/* Top section: Title + Location Selector */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: spacing.xl, paddingBottom: 20, flexShrink: 0 }}>
              <div style={{ ...typography.heading, color: C.text }}>
                Plan your safe walk
              </div>

              {/* Route Selector (Start + End Location) */}
              <RouteSelector
                startLocation={startLocation}
                onStartChange={setStartLocation}
                startOptions={['My current location', ...landmarks.map(l => l.name)]}
                endLocation={endLocation}
                onEndChange={setEndLocation}
                endOptions={['Little Italy', 'Tech Museum', 'Civic Center', 'Adobe Headquarters', 'Young-Hoff', 'SOFA District', 'Market Street']}
              />
            </div>

            {/* Middle section: Scrollable Time Picker */}
            <div style={{ flex: 1, overflowY: 'auto', paddingBottom: 20 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20, paddingLeft: spacing.lg, paddingRight: spacing.lg }}>
                <div style={{ width: '100%' }}>
                  <div style={{ ...typography.subheading, color: C.text, marginBottom: 8 }}>
                    Departure time
                  </div>
                  <ScrollableTimePicker
                    selectedDate={selectedDate}
                    selectedTime={selectedTime}
                    onDateChange={setSelectedDate}
                    onTimeChange={setSelectedTime}
                  />
                </div>
              </div>
            </div>

            {/* Bottom section: Toggle + Button */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: spacing.md, paddingTop: 12, borderTop: `1px solid ${C.border}`, flexShrink: 0 }}>
              {/* Private/Public Toggle Section - Left Aligned */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, justifyContent: 'flex-start', width: '100%' }}>
                <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                  <PrivatePublicToggle isPublic={isPublic} onChange={setIsPublic} size="small" />
                </div>
                {/* Privacy Description */}
                <div style={{ ...typography.caption, color: C.muted }}>
                  {isPublic ? 'Neighbors can see this planned walk.' : 'Only you will see this walk.'}
                </div>
              </div>

              {/* Set Path Button - Full Width */}
              <button
                onClick={handleSetPath}
                disabled={!startLocation || !endLocation || !selectedTime || !selectedDate}
                style={{
                  ...primaryButtonStyle,
                  ...typography.subheading,
                  width: '100%',
                  height: '32px',
                  background: startLocation && endLocation && selectedTime && selectedDate ? primaryButtonStyle.background : '#FFD4E8',
                  cursor: startLocation && endLocation && selectedTime && selectedDate ? 'pointer' : 'not-allowed',
                  opacity: startLocation && endLocation && selectedTime && selectedDate ? 1 : 0.6,
                  borderRadius: 20,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                Set Path
              </button>
            </div>
          </div>
        )}

        {/* Confirmation Popup */}
        {showConfirmation && (
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: spacing.lg,
          }}>
            <div style={{
              background: C.card,
              borderRadius: 24,
              padding: '32px 24px',
              textAlign: 'center',
              maxWidth: 340,
              width: '100%',
              boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
            }}>
              {/* Celebratory Checkmark */}
              <div style={{
                width: 80,
                height: 80,
                background: colors.primary,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 20px',
                fontSize: 48,
                fontWeight: 700,
                color: 'white',
              }}>
                ✓
              </div>

              {/* Heading */}
              <div style={{ ...typography.heading, color: C.text, marginBottom: 8 }}>
                Your plan is set
              </div>
              <div style={{ fontSize: 13, color: C.muted, marginBottom: 24 }}>
                Ready to explore your route
              </div>

              {/* Plan Details Card */}
              <div style={{
                background: colors.lightGray,
                borderRadius: 16,
                padding: 16,
                marginBottom: 24,
                textAlign: 'left',
              }}>
                {/* From Location */}
                <div style={{ display: 'flex', gap: 12, marginBottom: 12, alignItems: 'center' }}>
                  <svg width="18" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0 }}>
                    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" fill="none" stroke={colors.primary} strokeWidth="1.5" />
                  </svg>
                  <div>
                    <div style={{ fontSize: 11, color: C.muted, fontWeight: 500 }}>From</div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: C.text }}>
                      {startLocation || 'Your Location'}
                    </div>
                  </div>
                </div>

                {/* To Location */}
                <div style={{ display: 'flex', gap: 12, marginBottom: 12, alignItems: 'flex-start' }}>
                  <svg width="18" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0, marginTop: 2 }}>
                    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" fill={colors.primary} />
                  </svg>
                  <div>
                    <div style={{ fontSize: 11, color: C.muted, fontWeight: 500 }}>To</div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: C.text }}>
                      {endLocation}
                    </div>
                  </div>
                </div>

                {/* Time */}
                <div style={{ display: 'flex', gap: 12, marginBottom: 12, alignItems: 'flex-start' }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0, marginTop: 2 }}>
                    <circle cx="12" cy="12" r="10" stroke={colors.primary} strokeWidth="1.5" />
                    <path d="M12 6V12L16 14" stroke={colors.primary} strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                  <div>
                    <div style={{ fontSize: 11, color: C.muted, fontWeight: 500 }}>Departs</div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: C.text }}>
                      {selectedTime && selectedDate ?
                        `${new Date(selectedDate).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} at ${selectedTime}`
                        : 'Not set'
                      }
                    </div>
                  </div>
                </div>

                {/* Privacy Status */}
                <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  {isPublic ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0, marginTop: 2 }}>
                      <circle cx="12" cy="12" r="10" stroke={colors.primary} strokeWidth="1.5" />
                      <path d="M7.5 12C7.5 9.51 9.51 7.5 12 7.5C14.49 7.5 16.5 9.51 16.5 12C16.5 14.49 14.49 16.5 12 16.5C9.51 16.5 7.5 14.49 7.5 12Z" stroke={colors.primary} strokeWidth="1.5" />
                    </svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0, marginTop: 2 }}>
                      <path d="M12 2C8.13 2 5 5.13 5 9V14C5 16.55 12 21 12 21S19 16.55 19 14V9C19 5.13 15.87 2 12 2Z" stroke={colors.primary} strokeWidth="1.5" fill="none" />
                      <path d="M10 12L11.5 13.5L15 10" stroke={colors.primary} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                  <div>
                    <div style={{ fontSize: 11, color: C.muted, fontWeight: 500 }}>Visibility</div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: C.text }}>
                      {isPublic ? 'Public walk' : 'Private walk'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Primary CTA - View All Plans */}
              <button
                onClick={() => {
                  setShowConfirmation(false)
                  setActiveTab('myplans')
                  setStep('form')
                }}
                style={{
                  background: colors.primary,
                  color: colors.white,
                  border: 'none',
                  borderRadius: 24,
                  padding: '12px 24px',
                  fontSize: 15,
                  fontWeight: 700,
                  cursor: 'pointer',
                  width: '100%',
                  transition: 'all 0.2s',
                }}
              >
                View All Plans
              </button>
            </div>
          </div>
        )}

      </div>
    )
  }

  if (step === 'preview') {
    return (
      <div style={{ padding: `${spacing.lg}px ${spacing.lg}px`, display: 'flex', flexDirection: 'column', gap: 14, overflow: 'auto', flex: 1 }}>
        {/* Tab Structure */}
        <div style={{ display: 'flex', gap: 8, borderBottom: `1px solid ${C.border}`, marginBottom: 8 }}>
          <button
            onClick={() => {
              setActiveTab('create')
              setStep('form')
              setStartLocation('')
              setEndLocation('')
              setSelectedTime('10:30 AM')
              setSelectedDate('2026-05-08')
            }}
            style={{
              flex: 1,
              paddingBottom: 12,
              background: 'none',
              border: 'none',
              borderBottom: activeTab === 'create' ? `3px solid ${colors.primary}` : 'none',
              fontSize: 14,
              fontWeight: 700,
              color: activeTab === 'create' ? colors.primary : C.muted,
              cursor: 'pointer',
            }}
          >
            Create Plan
          </button>
          <button
            onClick={() => setActiveTab('myplans')}
            style={{
              flex: 1,
              paddingBottom: 12,
              background: 'none',
              border: 'none',
              borderBottom: activeTab === 'myplans' ? `3px solid ${colors.primary}` : 'none',
              fontSize: 14,
              fontWeight: 700,
              color: activeTab === 'myplans' ? colors.primary : C.muted,
              cursor: 'pointer',
            }}
          >
            My Plans
          </button>
        </div>

        {/* Preview Card with Edit and Save Icons */}
        <div style={{
          width: '100%',
          maxWidth: '390px',
          aspectRatio: '1080/642',
          boxSizing: 'border-box',
          background: '#FAF8FF',
          borderRadius: '37px',
          border: '2px solid #EDD9F1',
          padding: '24px',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
        }}>
          {/* Edit Icon */}
          <button
            onClick={() => {
              setIsEditing(true)
              setStep('form')
            }}
            style={{
              position: 'absolute',
              top: 26,
              right: 50,
              background: 'none',
              border: 'none',
              fontSize: 16,
              cursor: 'pointer',
              padding: 0,
              color: C.muted,
            }}
            title="Edit"
          >
            <AppIcon src={iconEdit} alt="Edit" size={16} />
          </button>

          {/* Save Icon */}
          <button
            onClick={() => {
              setIsSaved(!isSaved)
              setShowSaveConfirm(true)
              setTimeout(() => setShowSaveConfirm(false), 1500)
            }}
            style={{
              position: 'absolute',
              top: 26,
              right: 16,
              background: 'none',
              border: 'none',
              fontSize: 16,
              cursor: 'pointer',
              padding: 0,
              color: C.muted,
            }}
            title="Favorite"
          >
            <AppIcon src={iconHeart} alt="Favorite" size={16} />
          </button>

          <div style={{ fontSize: 14, fontWeight: 800, color: C.text, marginBottom: 16, paddingRight: 60 }}>
            Your safe walk
          </div>
          <div style={{ fontSize: 13, color: C.text, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 10 }}>
            <AppIcon src={whereIcon} alt="Where" size={16} light />
            {startLocation}
          </div>
          <div style={{ fontSize: 13, color: C.text, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 10 }}>
            <AppIcon src={destinationIcon} alt="Destination" size={16} light />
            {endLocation}
          </div>
          <div style={{ fontSize: 13, color: C.text, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 10 }}>
            <AppIcon src={iconTimeAndDate} alt="Time" size={16} light />
            {selectedTime} · {selectedDate}
          </div>
          <div style={{ fontSize: 13, color: C.text, marginBottom: 0, display: 'flex', alignItems: 'center', gap: 10 }}>
            <AppIcon src={isPublic ? iconSafetyPublic : iconSafetyPrivate} alt={isPublic ? 'Public walk' : 'Private walk'} size={16} light />
            {isPublic ? 'Public walk' : 'Private walk'}
          </div>
        </div>

        {/* Save Confirmation */}
        {showSaveConfirm && (
          <div style={{
            background: '#FFE0F0',
            border: `1px solid #FFB5D8`,
            borderRadius: 12,
            padding: 12,
            textAlign: 'center',
            fontSize: 12,
            fontWeight: 700,
            color: colors.primary,
          }}>
            ✓ Plan saved to your collection
          </div>
        )}

        {/* View All Plans Button */}
        <button
          onClick={() => {
            setActiveTab('myplans')
            setStep('form')
          }}
          style={{
            ...buttons.secondary,
            width: '100%',
            padding: '12px',
            borderRadius: 20,
            fontSize: 13,
            fontWeight: 700,
            cursor: 'pointer',
            transition: 'opacity 0.2s',
          }}
          onMouseEnter={(e) => e.target.style.opacity = '0.9'}
          onMouseLeave={(e) => e.target.style.opacity = '1'}
        >
          View All Plans
        </button>

        <div style={{ height: 8 }} />
      </div>
    )
  }

  return <div>Loading...</div>
}

function PlanCard({ p }) {
  const [saved, setSaved] = useState(false)

  return (
    <div style={{
      background: C.card,
      borderRadius: 16,
      padding: '14px 16px',
      border: `1px solid ${C.border}`,
      boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
      display: 'flex',
      gap: spacing.md,
      alignItems: 'flex-start',
    }}>
      <div style={{
        width: 44,
        height: 44,
        borderRadius: 13,
        background: `${p.color}18`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 20,
        flexShrink: 0,
      }}>
        {p.emoji}
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
          <div style={{ fontSize: 14, fontWeight: 800, color: C.text }}>
            {p.title}
          </div>
          <span style={{
            fontSize: 9,
            fontWeight: 700,
            color: p.color,
            background: `${p.color}18`,
            borderRadius: 6,
            padding: '2px 6px',
          }}>
            {p.badge}
          </span>
        </div>
        <div style={{ fontSize: 11, color: C.muted, marginBottom: 6 }}>
          {p.sub}
        </div>
        <div style={{
          fontSize: 11,
          color: C.text,
          lineHeight: 1.4,
          marginBottom: 8,
        }}>
          {p.desc}
        </div>
        <div style={{ display: 'flex', gap: 7 }}>
          <button style={{
            background: primaryGradient,
            color: 'white',
            border: 'none',
            borderRadius: 16,
            padding: '6px 14px',
            fontSize: 11,
            fontWeight: 700,
            cursor: 'pointer',
          }}>
            Plan it
          </button>
          <button
            onClick={() => setSaved(!saved)}
            style={{
              background: saved ? '#FFD4E8' : 'none',
              border: `1px solid ${saved ? colors.primary : C.border}`,
              borderRadius: 16,
              padding: '6px 12px',
              fontSize: 11,
              fontWeight: 700,
              color: saved ? colors.primary : C.muted,
              cursor: 'pointer',
            }}
          >
            {saved ? '♥ Saved' : '♡ Save'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Enhanced Event Row ──────────────────────────────────────────
function EnhancedEventRow({ e, onPlanEvent, savedEvents, setSavedEvents }) {
  const isSaved = savedEvents.some(ev => ev.title === e.title)
  const isFreeEvent = e.price === 'Free'
  const primaryTag = e.tags[0]

  return (
    <div
      className="hp-card"
      style={{
        background: colors.white,
        borderRadius: 20,
        padding: `${spacing.lg}px`,
        border: `1px solid ${colors.border}`,
        boxShadow: '0 4px 14px rgba(0, 0, 0, 0.08)',
      }}
    >
      <div style={{ display: 'flex', gap: spacing.md, alignItems: 'stretch' }}>
        {/* Thumbnail — small and rectangular; text stays the priority.
            TODO: swap in a real photo per event via e.image when available. */}
        <div style={{
          position: 'relative',
          width: 64,
          minHeight: 96,
          borderRadius: 14,
          overflow: 'hidden',
          flexShrink: 0,
          background: `linear-gradient(150deg, ${e.color}33 0%, rgba(255, 77, 158, 0.35) 100%)`,
        }}>
          {e.image && (
            <img src={e.image} alt="" aria-hidden="true"
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
          )}
          {primaryTag && (
            <div style={{
              position: 'absolute',
              top: 6,
              left: 6,
              right: 6,
              background: 'rgba(255,255,255,0.92)',
              borderRadius: 6,
              padding: '2px 5px',
              fontSize: 8,
              fontWeight: 700,
              color: e.color,
              textAlign: 'center',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}>
              {primaryTag}
            </div>
          )}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            ...typography.subheading,
            color: C.text,
            marginBottom: 2,
          }}>
            {e.title}
          </div>
          <div style={{
            fontSize: 10,
            color: C.muted,
            marginBottom: 4,
            display: 'flex',
            alignItems: 'center',
            gap: 4,
          }}>
            <AppIcon src={destinationIcon} alt="" size={12} />
            {e.address}
          </div>
          <div style={{
            fontSize: 10,
            color: C.muted,
            marginBottom: 8,
            display: 'flex',
            alignItems: 'center',
            gap: 4,
          }}>
            <AppIcon src={iconTime} alt="" size={12} />
            {e.date} · {e.time}
            {e.recurring && <span style={{ background: C.bg, borderRadius: 6, padding: '2px 6px' }}>Recurring</span>}
          </div>
          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 10 }}>
            <span style={{
              background: isFreeEvent ? '#E8D5F2' : '#E3F2FD',
              borderRadius: 6,
              padding: '2px 7px',
              fontSize: 9,
              fontWeight: 700,
              color: isFreeEvent ? '#9C27B0' : '#42A5F5',
            }}>
              {e.price}
            </span>
            {e.tags.slice(0, 2).map((t) => (
              <span
                key={t}
                style={{
                  background: C.bg,
                  borderRadius: 6,
                  padding: '2px 7px',
                  fontSize: 9,
                  fontWeight: 600,
                  color: C.muted,
                }}
              >
                {t}
              </span>
            ))}
            <span
              style={{
                background: C.bg,
                borderRadius: 6,
                padding: '2px 7px',
                fontSize: 8,
                fontWeight: 600,
                color: C.accent,
                marginLeft: 'auto',
              }}
            >
              {e.source}
            </span>
          </div>
          <div style={{
            fontSize: 11,
            color: C.text,
            lineHeight: 1.4,
            marginBottom: 10,
            maxHeight: 40,
            overflow: 'hidden',
          }}>
            {e.desc}
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button onClick={() => onPlanEvent?.(e.location)} style={{
              width: 277,
              height: 32,
              background: colors.primary,
              color: colors.white,
              border: 'none',
              borderRadius: 24,
              fontSize: 14,
              fontWeight: 600,
              cursor: 'pointer',
              transition: transitions.standard,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              Plan path
            </button>
            <button
              onClick={() => {
                if (isSaved) {
                  setSavedEvents(savedEvents.filter(ev => ev.title !== e.title))
                } else {
                  setSavedEvents([...savedEvents, e])
                }
              }}
              style={{
                width: 48,
                height: 48,
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 8,
                transition: transitions.standard,
              }}
              aria-label={isSaved ? 'Unsave event' : 'Save event'}
              title={isSaved ? 'Unsave event' : 'Save event'}
            >
              <AppIcon src={isSaved ? iconFilledHeart : iconHeart} alt="" size={20} color={isSaved ? undefined : "gray"} />
            </button>
            {e.sourceUrl && (
              <a
                href={e.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  width: 48,
                  height: 48,
                  background: 'none',
                  border: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  textDecoration: 'none',
                  padding: 0,
                  borderRadius: 8,
                  transition: transitions.standard,
                }}
                aria-label="Open event link"
                title="Open event link"
              >
                <AppIcon src={iconLink} alt="" size={20} color="gray" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Event Map View ───────────────────────────────────────────────
function EventMapView({ events, onEventSelect }) {
  const [selectedEvent, setSelectedEvent] = useState(null)

  // Slightly randomized pin positions (computed once per open) kept within map bounds
  const pinPositions = useMemo(
    () => events.map(() => ({
      left: `${10 + Math.random() * 78}%`,
      top: `${12 + Math.random() * 66}%`,
    })),
    [events.length]
  )

  return (
    <div style={{ position: 'relative', borderRadius: 16, overflow: 'hidden', background: C.bg, border: `1px solid ${C.border}` }}>
      <div style={{ position: 'relative', width: '100%', height: 400 }}>
        <img
          src={defaultEventMapImg}
          alt="Map of nearby events"
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />

        {/* Event pins overlaid on the map */}
        {events.map((event, i) => {
          const pos = pinPositions[i] || { left: '50%', top: '50%' }
          return (
            <button
              key={`event-pin-${i}`}
              onClick={() => setSelectedEvent(i)}
              title={event.title}
              style={{
                position: 'absolute',
                left: pos.left,
                top: pos.top,
                transform: 'translate(-50%, -50%)',
                width: 34,
                height: 34,
                borderRadius: '50%',
                background: C.card,
                border: `${selectedEvent === i ? 3 : 2}px solid ${event.color}`,
                boxShadow: '0 2px 6px rgba(0,0,0,0.18)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 16,
                lineHeight: 1,
                cursor: 'pointer',
                padding: 0,
              }}
            >
              {event.emoji}
            </button>
          )
        })}
      </div>

      {/* Event preview on pin select */}
      {selectedEvent !== null && events[selectedEvent] && (
        <div style={{
          position: 'absolute',
          bottom: 16,
          left: 16,
          right: 16,
          background: C.card,
          border: `1px solid ${C.border}`,
          borderRadius: 14,
          padding: 14,
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          zIndex: 10,
        }}>
          <div style={{ display: 'flex', gap: spacing.md, alignItems: 'flex-start' }}>
            <div style={{
              width: 40,
              height: 40,
              borderRadius: 10,
              flexShrink: 0,
              background: `${events[selectedEvent].color}18`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 20,
            }}>
              {events[selectedEvent].emoji}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{
                fontSize: 13,
                fontWeight: 800,
                color: C.text,
                marginBottom: 4,
              }}>
                {events[selectedEvent].title}
              </div>
              <div style={{ fontSize: 11, color: C.muted, marginBottom: 2, display: 'flex', alignItems: 'center', gap: 4 }}>
                📅 {events[selectedEvent].date} ·
                <AppIcon src={iconTime} alt="" size={12} />
                {events[selectedEvent].time}
              </div>
              <div style={{ fontSize: 11, color: C.muted, marginBottom: 10 }}>
                📍 {events[selectedEvent].location}
              </div>
              <button
                onClick={() => {
                  onEventSelect?.(events[selectedEvent].location)
                  setSelectedEvent(null)
                }}
                style={{
                  width: '100%',
                  background: colors.primary,
                  color: colors.white,
                  border: 'none',
                  borderRadius: 24,
                  padding: `${spacing.sm}px ${spacing.lg}px`,
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: transitions.standard,
                }}
              >
                Plan path
              </button>
            </div>
            <button
              onClick={() => setSelectedEvent(null)}
              style={{
                background: 'none',
                border: 'none',
                fontSize: 18,
                cursor: 'pointer',
                color: C.muted,
                flexShrink: 0,
              }}
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// ── Events View ──────────────────────────────────────────────────
function EventsView({ onPlanEvent, savedEvents, setSavedEvents }) {
  const [timeFilter, setTimeFilter] = useState('All')
  const [priceFilter, setPriceFilter] = useState('Free')
  const [mapViewOpen, setMapViewOpen] = useState(false)

  const timeFilters = ['All', 'Today', 'Tonight', 'Tomorrow', 'This Week', 'This Weekend']

  const featured = events.find((e) => e.featured)
  const rest = events.filter((e) => !e.featured)
  let filteredEvents = filterEventsByTime(events, timeFilter)
  if (priceFilter === 'Free') {
    filteredEvents = filteredEvents.filter((e) => e.price === 'Free')
  } else if (priceFilter === 'Paid') {
    filteredEvents = filteredEvents.filter((e) => e.price !== 'Free')
  }

  return (
    <div style={{ padding: `${spacing.lg}px ${spacing.lg}px`, display: 'flex', flexDirection: 'column', gap: spacing.md, overflow: 'auto', position: 'relative' }}>
      {/* Section header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div style={{ ...typography.heading, color: C.text }}>
            Downtown SJ events
          </div>
          <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>
            July 2026 · sourced live
          </div>
        </div>
        <button
          onClick={() => setMapViewOpen(!mapViewOpen)}
          style={{
            background: C.card,
            border: `1px solid ${C.border}`,
            borderRadius: 20,
            padding: '6px 12px',
            fontSize: 11,
            fontWeight: 700,
            color: C.text,
            cursor: 'pointer',
          }}
        >
          Map view
        </button>
      </div>

      {/* Floating Time Filters */}
      <div style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        background: C.bg,
        paddingTop: 12,
        paddingBottom: 12,
        marginBottom: spacing.md,
        display: 'flex',
        gap: 8,
        flexWrap: 'wrap',
        justifyContent: 'flex-start',
      }}>
        {timeFilters.map((f) => (
          <button
            key={f}
            onClick={() => setTimeFilter(f)}
            style={{
              borderRadius: 20,
              padding: '8px 16px',
              fontSize: 12,
              fontWeight: 700,
              cursor: 'pointer',
              background: timeFilter === f ? 'transparent' : C.card,
              color: timeFilter === f ? colors.primary : C.muted,
              border: `${timeFilter === f ? '2' : '1'}px solid ${timeFilter === f ? colors.primary : C.border}`,
              whiteSpace: 'nowrap',
              transition: 'all 0.2s',
            }}
          >
            {f}
          </button>
        ))}
        <button
          onClick={() => setPriceFilter(priceFilter === 'Free' ? 'Paid' : 'Free')}
          style={{
            borderRadius: 20,
            padding: '8px 16px',
            fontSize: 12,
            fontWeight: 700,
            cursor: 'pointer',
            background: 'transparent',
            color: priceFilter === 'Free' ? '${colors.primary}' : '${colors.primary}',
            border: `2px solid ${priceFilter === 'Free' ? '${colors.primary}' : '${colors.primary}'}`,
            whiteSpace: 'nowrap',
            transition: 'all 0.2s',
          }}
        >
          {priceFilter === 'Free' ? 'Free' : 'Paid'}
        </button>
      </div>

      {/* Event Rows */}
      {filteredEvents.map((e, i) => (
        <EnhancedEventRow key={i} e={e} onPlanEvent={onPlanEvent} savedEvents={savedEvents} setSavedEvents={setSavedEvents} />
      ))}

      <div style={{ height: 8 }} />

      {/* Map view modal */}
      {mapViewOpen && (
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'rgba(0,0,0,0.5)',
          zIndex: 200,
          display: 'flex',
          alignItems: 'flex-end',
        }}>
          <div style={{
            width: '100%',
            maxHeight: '80vh',
            background: C.bg,
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            padding: 16,
            overflow: 'auto',
          }}>
            <button
              onClick={() => setMapViewOpen(false)}
              style={{
                float: 'right',
                background: 'none',
                border: 'none',
                fontSize: 24,
                cursor: 'pointer',
                color: C.text,
              }}
            >
              ✕
            </button>
            <h2 style={{ fontSize: 18, fontWeight: 800, color: C.text, marginBottom: spacing.md }}>
              Events {timeFilter !== 'All' && `· ${timeFilter}`}
            </h2>
            <EventMapView events={filteredEvents} onEventSelect={onPlanEvent} />
            <div style={{ fontSize: 12, color: C.muted, marginTop: 12, textAlign: 'center' }}>
              {filteredEvents.length} events · Tap pins for details
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function FeaturedEvent({ e }) {
  const [rsvp, setRsvp] = useState(false)

  return (
    <div style={{
      background: `linear-gradient(145deg, ${e.color}22 0%, #FFD4E8 100%)`,
      borderRadius: 20,
      padding: '18px 18px',
      border: `1.5px solid ${e.color}44`,
      boxShadow: '0 4px 20px rgba(0,0,0,0.10)',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Featured badge */}
      <div style={{
        position: 'absolute',
        top: 14,
        right: 14,
        background: e.color,
        color: 'white',
        borderRadius: 10,
        padding: '3px 9px',
        fontSize: 9,
        fontWeight: 800,
        letterSpacing: 0.5,
      }}>
        ⭐ FEATURED
      </div>

      <div style={{ fontSize: 32, marginBottom: 8 }}>
        {e.emoji}
      </div>
      <div style={{
        fontSize: 18,
        fontWeight: 800,
        color: C.text,
        lineHeight: 1.2,
        marginBottom: 4,
      }}>
        {e.title}
      </div>
      <div style={{ fontSize: 12, color: C.muted, lineHeight: 1.4, marginBottom: spacing.md }}>
        {e.desc}
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
        {[`📅 ${e.date}`, `⏰ ${e.time}`, `📍 ${e.location}`, `🎟️ ${e.price}`].map((m, i) => (
          <span
            key={i}
            style={{
              background: 'rgba(255,255,255,0.8)',
              borderRadius: 20,
              padding: '4px 10px',
              fontSize: 10,
              fontWeight: 600,
              color: C.text,
            }}
          >
            {m}
          </span>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <button
          onClick={() => setRsvp(!rsvp)}
          style={{
            flex: 1,
            ...primaryButtonStyle,
            padding: '11px 0',
            fontSize: 13,
            background: primaryButtonStyle.background,
            opacity: rsvp ? 0.8 : 1,
          }}
        >
          {rsvp ? "✓ Going!" : 'I\'m going'}
        </button>
        <div style={{ fontSize: 11, color: C.muted }}>
          {e.attendees + (rsvp ? 1 : 0)} going
        </div>
      </div>
    </div>
  )
}

function EventRow({ e }) {
  const [saved, setSaved] = useState(false)

  return (
    <div style={{
      background: C.card,
      borderRadius: 14,
      padding: '13px 14px',
      border: `1px solid ${C.border}`,
      display: 'flex',
      gap: spacing.md,
      alignItems: 'flex-start',
    }}>
      <div style={{
        width: 46,
        height: 46,
        borderRadius: 13,
        flexShrink: 0,
        background: `${e.color}18`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 20,
      }}>
        {e.emoji}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: 13,
          fontWeight: 800,
          color: C.text,
          marginBottom: 2,
        }}>
          {e.title}
        </div>
        <div style={{ fontSize: 10, color: C.muted, marginBottom: 6 }}>
          {e.date} · {e.time} · {e.location}
        </div>
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
          <span style={{
            background: `${e.color}18`,
            borderRadius: 6,
            padding: '2px 7px',
            fontSize: 9,
            fontWeight: 700,
            color: e.color,
          }}>
            {e.price}
          </span>
          {e.tags.slice(0, 2).map((t) => (
            <span
              key={t}
              style={{
                background: C.bg,
                borderRadius: 6,
                padding: '2px 7px',
                fontSize: 9,
                fontWeight: 600,
                color: C.muted,
              }}
            >
              {t}
            </span>
          ))}
        </div>
      </div>
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
        alignItems: 'center',
        flexShrink: 0,
      }}>
        <button
          onClick={() => setSaved(!saved)}
          style={{
            background: saved ? C.accentPale : 'none',
            border: `1px solid ${saved ? C.accent : C.border}`,
            borderRadius: 10,
            width: 32,
            height: 32,
            fontSize: 14,
            cursor: 'pointer',
            color: saved ? C.accent : C.muted,
          }}
        >
          {saved ? '♥' : '♡'}
        </button>
        <div style={{ fontSize: 9, color: C.muted, textAlign: 'center' }}>
          {e.attendees}
        </div>
      </div>
    </div>
  )
}

// ── Profile View ───────────────────────────────────────────────────
function ProfileView({ savedRoutes, savedEvents, savedPlans = [], favoritedPlans = [], onPlanEvent }) {
  return (
    <div style={{ padding: `${spacing.lg}px ${spacing.lg}px`, display: 'flex', flexDirection: 'column', gap: spacing.md, overflow: 'auto' }}>
      <div style={{ fontSize: 20, fontWeight: 800, color: C.text }}>
        Your Profile
      </div>

      {/* Stats Section */}
      <div style={{
        background: 'linear-gradient(135deg, #FFD4E8 0%, #E8F4FF 100%)',
        borderRadius: 16,
        padding: 16,
        border: `1px solid ${C.border}`,
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
      }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: C.text, marginBottom: spacing.md }}>
          Your Stats
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: spacing.md, marginBottom: spacing.md }}>
          <div>
            <div style={{ fontSize: 24, fontWeight: 800, color: colors.primary }}>12</div>
            <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>Walks completed</div>
          </div>
          <div>
            <div style={{ fontSize: 24, fontWeight: 800, color: '${colors.primary}' }}>45</div>
            <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>km walked</div>
          </div>
        </div>
        <div>
          <div style={{ fontSize: 16, fontWeight: 700, color: colors.primary }}>7 day streak! 🔥</div>
          <div style={{ fontSize: 11, color: C.muted, marginTop: 4 }}>Keep walking to maintain your streak</div>
        </div>
      </div>

      {/* Rewards & Coupons Section */}
      <div style={{
        background: C.card,
        borderRadius: 16,
        padding: 16,
        border: `1px solid ${C.border}`,
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
      }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: C.text, marginBottom: spacing.md }}>
          Rewards
        </div>

        {/* Free Coffee Reward */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: C.text }}>Free Coffee at Joe's Coffee</span>
          </div>
          <div style={{
            width: '100%',
            height: 8,
            background: C.bg,
            borderRadius: 10,
            overflow: 'hidden',
            marginBottom: 6,
          }}>
            <div style={{
              width: '20%',
              height: '100%',
              background: primaryGradient,
              transition: 'width 0.3s',
            }} />
          </div>
          <div style={{ fontSize: 11, color: C.muted }}>
            Collected <span style={{ fontWeight: 700 }}>20 out of 100</span> points toward a free coffee
          </div>
        </div>
      </div>

      {/* Saved Events Section */}
      <div style={{
        background: C.card,
        borderRadius: 16,
        padding: 16,
        border: `1px solid ${C.border}`,
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
      }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: C.text, marginBottom: spacing.md }}>
          Saved Events ({savedEvents?.length || 0})
        </div>
        {savedEvents && savedEvents.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {savedEvents.map((event, i) => (
              <div
                key={i}
                style={{
                  background: C.bg,
                  borderRadius: 12,
                  padding: `${spacing.lg}px`,
                  border: `1px solid ${C.border}`,
                  display: 'flex',
                  gap: 10,
                  alignItems: 'flex-start',
                }}
              >
                <div style={{ fontSize: 18, flexShrink: 0 }}>
                  {event.emoji}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: C.text }}>
                    {event.title}
                  </div>
                  <div style={{ fontSize: 10, color: C.muted, marginTop: 2 }}>
                    📅 {event.date} · ⏰ {event.time}
                  </div>
                  <div style={{ fontSize: 10, color: C.muted, marginTop: 1 }}>
                    📍 {event.location}
                  </div>
                </div>
                <button
                  onClick={() => onPlanEvent?.(event.location)}
                  style={{
                    background: primaryGradient,
                    color: 'white',
                    border: 'none',
                    borderRadius: 8,
                    padding: '6px 10px',
                    fontSize: 10,
                    fontWeight: 700,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                  }}
                >
                  Plan
                </button>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={iconEvents}
            title="No saved events yet"
            subtitle="Tap the heart on any event to save it here."
          />
        )}
      </div>

      {/* Saved Plans Section */}
      <div style={{
        background: C.card,
        borderRadius: 16,
        padding: 16,
        border: `1px solid ${C.border}`,
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
      }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: C.text, marginBottom: spacing.md }}>
          Saved Plans ({favoritedPlans?.length || 0})
        </div>
        {favoritedPlans && favoritedPlans.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {favoritedPlans.map((planId) => {
              const plan = savedPlans.find(p => p.id === planId)
              if (!plan) return null
              return (
                <div
                  key={plan.id}
                  style={{
                    background: C.bg,
                    borderRadius: 12,
                    padding: `${spacing.lg}px`,
                    border: `1px solid ${C.border}`,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                  }}
                >
                  <div style={{ fontSize: 12, fontWeight: 700, color: C.text }}>
                    {plan.startLocation} → {plan.endLocation}
                  </div>
                  <div style={{ fontSize: 11, color: C.muted }}>
                    📅 {formatDate(plan.selectedDate)} · ⏰ {plan.selectedTime}
                  </div>
                  <div style={{ fontSize: 10, color: C.muted }}>
                    {plan.isPublic ? '👥 Public' : '🔒 Private'}
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <EmptyState
            icon={iconHeart}
            title="No saved plans yet"
            subtitle="Heart a plan to keep it here for later."
          />
        )}
      </div>

      {/* Saved Walks Section */}
      <div style={{
        background: C.card,
        borderRadius: 16,
        padding: 16,
        border: `1px solid ${C.border}`,
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
      }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: C.text, marginBottom: spacing.md }}>
          Saved Routes ({savedRoutes?.length || 0})
        </div>
        {savedRoutes && savedRoutes.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {savedRoutes.map((route, i) => (
              <div
                key={i}
                style={{
                  background: C.bg,
                  borderRadius: 12,
                  padding: `${spacing.lg}px`,
                  border: `1px solid ${C.border}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: C.text }}>
                    {route.name}
                  </div>
                  <div style={{ fontSize: 10, color: C.muted, marginTop: 2 }}>
                    {route.distance} · {route.duration}
                  </div>
                  <div style={{ fontSize: 9, color: C.muted, marginTop: 1 }}>
                    🛡️ {route.safetyScore}% · 👥 {route.peopleWalking}
                  </div>
                </div>
                <button style={{
                  background: route.color,
                  color: 'white',
                  border: 'none',
                  borderRadius: 8,
                  padding: '6px 12px',
                  fontSize: 10,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}>
                  Walk
                </button>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={destinationIcon}
            title="No saved routes yet"
            subtitle="Create and save a route to see it here."
          />
        )}
      </div>

      <div style={{ height: 8 }} />
    </div>
  )
}

// ── Onboarding Flow ──────────────────────────────────────────────
// First-run 3-slide intro. Shown once (persisted in localStorage),
// with skip, swipeable dots, and a Next / Get started button.
const onboardingSlides = [
  {
    icon: iconHomeActive,
    title: 'Welcome to Happy Path',
    body: 'Discover safe, friendly walks around your neighborhood — every day.',
  },
  {
    icon: iconNeighborsActive,
    title: 'Walk with neighbors',
    body: 'Join group walks and meet people nearby who love to explore on foot.',
  },
  {
    icon: iconMapActive,
    title: 'Plan with confidence',
    body: 'Choose routes by safety, distance, and who’s walking right now.',
  },
]

function Onboarding({ onComplete }) {
  const [slide, setSlide] = useState(0)
  const isLast = slide === onboardingSlides.length - 1
  const current = onboardingSlides[slide]

  return (
    <div style={{
      position: 'absolute',
      inset: 0,
      zIndex: 2000,
      display: 'flex',
      flexDirection: 'column',
      background: 'linear-gradient(180deg, #FFF5FA 0%, #FFE3F1 100%)',
      padding: '24px 24px 28px',
      fontFamily: 'Plus Jakarta Sans, -apple-system, BlinkMacSystemFont, sans-serif',
    }}>
      {/* Skip */}
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button
          onClick={onComplete}
          style={{
            background: 'transparent',
            border: 'none',
            color: colors.lightText,
            fontSize: 14,
            fontWeight: 600,
            cursor: 'pointer',
            padding: 4,
          }}
        >
          Skip
        </button>
      </div>

      {/* Slide content */}
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        gap: 18,
      }}>
        <div style={{
          width: 108,
          height: 108,
          borderRadius: '50%',
          background: 'rgba(255, 77, 158, 0.10)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          <img src={current.icon} alt="" aria-hidden="true" style={{ width: 52, height: 52 }} />
        </div>
        <div style={{ fontSize: 24, fontWeight: 800, color: colors.darkText, maxWidth: 280 }}>
          {current.title}
        </div>
        <div style={{ fontSize: 15, color: colors.mediumText, lineHeight: 1.5, maxWidth: 300 }}>
          {current.body}
        </div>
      </div>

      {/* Dots */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 20 }}>
        {onboardingSlides.map((_, i) => (
          <button
            key={i}
            onClick={() => setSlide(i)}
            aria-label={`Go to slide ${i + 1}`}
            aria-current={slide === i}
            style={{
              width: slide === i ? 24 : 8,
              height: 8,
              borderRadius: 4,
              border: 'none',
              padding: 0,
              background: slide === i ? colors.primary : 'rgba(255, 77, 158, 0.25)',
              cursor: 'pointer',
              transition: 'all 0.25s ease',
            }}
          />
        ))}
      </div>

      {/* Primary action */}
      <button
        onClick={() => (isLast ? onComplete() : setSlide(slide + 1))}
        style={{
          width: '100%',
          background: colors.primary,
          color: '#fff',
          border: 'none',
          borderRadius: 24,
          padding: '15px',
          fontSize: 16,
          fontWeight: 700,
          cursor: 'pointer',
        }}
      >
        {isLast ? 'Get started' : 'Next'}
      </button>
    </div>
  )
}

// ── Main App Component ───────────────────────────────────────────
export default function App() {
  const [activeTab, setActiveTab] = useState('home')
  const [mapOpen, setMapOpen] = useState(false)
  const [customPath, setCustomPath] = useState(null)
  const [routeOptions, setRouteOptions] = useState(null) // For 3 route options
  const [selectedRoute, setSelectedRoute] = useState(null) // Selected route type
  const [savedRoutes, setSavedRoutes] = useState([]) // Saved routes for profile
  const [savedEvents, setSavedEvents] = useState([]) // Saved events for profile
  const [pathStartLocation, setPathStartLocation] = useState(null)
  const [pathEndLocation, setPathEndLocation] = useState(null)
  const [planningFromEvent, setPlanningFromEvent] = useState(false) // Track if planning from an event
  const [savedSafeWalk, setSavedSafeWalk] = useState(null) // Safe walk added to home page
  const [pendingWalkFromJoin, setPendingWalkFromJoin] = useState(null) // Walk being joined from Neighbors
  const [savedPlans, setSavedPlans] = useState([]) // Plans saved from joining walks or creating plans
  const [favoritedPlans, setFavoritedPlans] = useState([]) // Plans marked as favorite
  const [favoritedEvents, setFavoritedEvents] = useState([]) // Events marked as favorite
  const [planTabToOpen, setPlanTabToOpen] = useState('create') // Which Plan tab to show ('create' or 'myplans')
  const [joinWalkModalOpen, setJoinWalkModalOpen] = useState(false) // For modal on Neighbors page
  const [joinWalkIsPublicModal, setJoinWalkIsPublicModal] = useState(false) // Track private/public selection
  const [showOnboarding, setShowOnboarding] = useState(() => {
    try { return !localStorage.getItem('hp_onboarded') } catch { return true }
  })

  const completeOnboarding = () => {
    try { localStorage.setItem('hp_onboarded', 'true') } catch {}
    setShowOnboarding(false)
  }

  // Helper function to convert walk data to plan data
  const convertWalkToPlan = (walk, isPublic = false) => {
    // Parse walk time (e.g., "Sat 7:30am", "Sun 11am", "Fri 6:30pm") to extract time and date
    const timeMatch = walk.time.match(/(\w+)\s+(\d{1,2})(?::(\d{2}))?(am|pm)/i)
    let selectedTime = ''
    let selectedDate = ''

    if (timeMatch) {
      const [, dayName, hour, min, ampm] = timeMatch
      const hourNum = parseInt(hour)
      const minutes = min || '00' // Default to 00 if no minutes provided
      // Format: "7:30 AM" (match times array format)
      selectedTime = `${hourNum}:${minutes} ${ampm.toUpperCase()}`

      // Calculate date based on day of week
      const today = new Date(2026, 3, 30) // April 30, 2026 (Wednesday)
      const dayMap = { 'Sun': 0, 'Mon': 1, 'Tue': 2, 'Wed': 3, 'Thu': 4, 'Fri': 5, 'Sat': 6 }
      const targetDay = dayMap[dayName] || 0
      const todayDay = today.getDay()
      let daysAhead = targetDay - todayDay
      if (daysAhead <= 0) daysAhead += 7
      const walkDate = new Date(today)
      walkDate.setDate(walkDate.getDate() + daysAhead)
      selectedDate = walkDate.toISOString().split('T')[0]
    }

    return {
      id: Date.now() + Math.random(),
      startLocation: '', // Empty, user will choose
      endLocation: walk.title, // Use walk title as destination
      selectedTime,
      selectedDate,
      isPublic,
      createdAt: new Date(),
      source: 'joined_walk',
      walkHost: walk.host,
    }
  }

  // Handle joining a walk from Neighbors section
  const handleJoinWalk = (walk) => {
    setPendingWalkFromJoin(walk)
    setJoinWalkModalOpen(true) // Show modal on Neighbors page
  }

  const confirmJoinWalkFromModal = () => {
    if (pendingWalkFromJoin) {
      const plan = convertWalkToPlan(pendingWalkFromJoin, joinWalkIsPublicModal)
      setSavedPlans([...savedPlans, plan])
      setPendingWalkFromJoin(null)
      setJoinWalkModalOpen(false)
      setActiveTab('plan')
      setPlanTabToOpen('myplans')
    }
  }

  // Generate 3 different route types
  const generateRouteOptions = (startLocation, endLocation) => {
    if (!startLocation || !endLocation) return null

    const findLocation = (name) => {
      return sanJoseLandmarks.find(l => l.name.toLowerCase().includes(name.toLowerCase())) ||
             sanJoseLandmarks[Math.floor(Math.random() * sanJoseLandmarks.length)]
    }

    const start = findLocation(startLocation)
    const end = findLocation(endLocation)

    if (!start || !end) return null

    const distance = calculateDistance(start.coords[0], start.coords[1], end.coords[0], end.coords[1])
    const safety = calculateSafetyScore(distance)

    // Generate base waypoints
    const baseWaypoints = generateWaypointsBetween(start.coords, end.coords, 6)
    const poi = generatePOIAlongPath(baseWaypoints, 5)

    // Safest route - shorter, safer area
    const safestRoute = {
      name: `${startLocation} to ${endLocation} (Safest)`,
      type: 'safest',
      color: '#987AE3',
      distance: `${(distance * 0.85).toFixed(1)} km`,
      duration: `${Math.round((distance * 0.85 / 1.4) * 60)} min`,
      points: baseWaypoints,
      safetyScore: Math.min(95, safety.score + 10),
      safeLevel: 'Very Safe',
      poi: poi,
      peopleWalking: 12,
      description: 'Well-lit, populated routes with good visibility',
    }

    // Lively route - medium, social
    const livelyRoute = {
      name: `${startLocation} to ${endLocation} (Lively)`,
      type: 'lively',
      color: colors.primary,
      distance: `${distance.toFixed(1)} km`,
      duration: `${Math.round((distance / 1.4) * 60)} min`,
      points: baseWaypoints,
      safetyScore: safety.score,
      safeLevel: safety.level,
      poi: poi,
      peopleWalking: 24,
      description: 'Popular routes with shops, cafes, and social spaces',
    }

    // Scenic route - longer, scenic
    const scenicRoute = {
      name: `${startLocation} to ${endLocation} (Scenic)`,
      type: 'scenic',
      color: '${colors.primary}',
      distance: `${(distance * 1.2).toFixed(1)} km`,
      duration: `${Math.round((distance * 1.2 / 1.4) * 60)} min`,
      points: baseWaypoints,
      safetyScore: Math.max(75, safety.score - 5),
      safeLevel: safety.level,
      poi: poi,
      peopleWalking: 8,
      description: 'Parks, nature trails, and scenic viewpoints',
    }

    return [safestRoute, livelyRoute, scenicRoute]
  }


  const tabs = [
    { id: 'home', label: 'Home', icon: iconHome, activeIcon: iconHomeActive, view: TodayView },
    { id: 'map', label: 'Map', icon: iconMap, activeIcon: iconMapActive, view: SafeMapView },
    { id: 'plan', label: 'Plan', icon: iconPlan, activeIcon: iconPlanActive, view: TomorrowView },
    { id: 'events', label: 'Events', icon: iconEvents, activeIcon: iconEventsActive, view: EventsView },
    { id: 'neighbors', label: 'Neighbors', icon: iconNeighbors, activeIcon: iconNeighborsActive, view: NeighborsView },
  ]

  const currentTab = tabs.find((t) => t.id === activeTab)
  const CurrentView = currentTab?.view

  return (
    <div style={{
      width: '100%',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      position: 'relative',
      background: C.bg,
      color: C.text,
      fontFamily: 'Plus Jakarta Sans, -apple-system, BlinkMacSystemFont, sans-serif',
    }}>
      {showOnboarding && document.querySelector('.phone-screen') &&
        createPortal(
          <Onboarding onComplete={completeOnboarding} />,
          document.querySelector('.phone-screen')
        )}

      {/* Header */}
      <div style={{
        padding: '14px 18px',
        background: C.bg,
        borderBottom: `1px solid ${C.border}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexShrink: 0,
      }}>
        <img src={logo} alt="Happy Path" style={{ width: 67, height: 38, objectFit: 'contain' }} />
        <button
          onClick={() => setActiveTab('profile')}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: '4px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '50%',
          }}
        >
          <img src={profilePictureIcon} alt="Profile" style={{ width: 32, height: 32, borderRadius: '50%', objectFit: 'cover' }} />
        </button>
      </div>


      {/* Main Content */}
      <div style={{
        flex: 1,
        display: 'flex',
        overflow: 'hidden',
        position: 'relative',
        flexDirection: 'column',
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
          {/* Tab Content Views */}
          {activeTab === 'profile' ? (
            <ProfileView
              savedRoutes={savedRoutes}
              savedEvents={savedEvents}
              savedPlans={savedPlans}
              favoritedPlans={favoritedPlans}
              onPlanEvent={(location) => {
                setActiveTab('plan')
                setPathEndLocation(location)
              }}
            />
          ) : activeTab === 'events' ? (
            <EventsView
              onPlanEvent={(location) => {
                setActiveTab('plan')
                setPathStartLocation('My current location')
                setPathEndLocation(location)
                setPlanningFromEvent(true)
              }}
              savedEvents={savedEvents}
              setSavedEvents={setSavedEvents}
            />
          ) : activeTab === 'map' ? (
            <SafeMapView
              customPath={customPath}
              onSaveRoute={(route) => {
                setSavedRoutes([...savedRoutes, route])
              }}
            />
          ) : activeTab === 'plan' ? (
            <TomorrowView
              endLocationProp={pathEndLocation}
              onNavigateToMap={() => setActiveTab('map')}
              savedSafeWalk={savedSafeWalk}
              onSaveToHome={(walk) => setSavedSafeWalk(walk)}
              savedPlans={savedPlans}
              setSavedPlans={setSavedPlans}
              favoritedPlans={favoritedPlans}
              setFavoritedPlans={setFavoritedPlans}
              initialTab={planTabToOpen}
              onInitialTabUsed={() => setPlanTabToOpen('create')}
              planningFromEvent={planningFromEvent}
              setPlanningFromEvent={setPlanningFromEvent}
              pendingWalkProp={pendingWalkFromJoin}
              onClearPendingWalk={() => setPendingWalkFromJoin(null)}
              convertWalkToPlan={convertWalkToPlan}
            />
          ) : activeTab === 'neighbors' ? (
            <>
              <NeighborsView onJoinWalk={handleJoinWalk} onPlanWalk={() => setActiveTab('plan')} />
              {joinWalkModalOpen && pendingWalkFromJoin && (
                <div style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  background: 'rgba(0, 0, 0, 0.5)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  zIndex: 1000,
                }}>
                  <div style={{
                    background: C.card,
                    borderRadius: 16,
                    padding: 24,
                    maxWidth: 320,
                  }}>
                    <div style={{ fontSize: 16, fontWeight: 800, color: C.text, marginBottom: 16 }}>
                      Make this walk public or private?
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: spacing.md, marginBottom: spacing.xl }}>
                      <PrivatePublicToggle isPublic={joinWalkIsPublicModal} onChange={setJoinWalkIsPublicModal} />
                      <div style={{ fontSize: 13, color: C.muted, textAlign: 'left' }}>
                        {joinWalkIsPublicModal ? 'Neighbors can see this planned walk.' : 'Only you will see this walk.'}
                      </div>
                    </div>
                    <button
                      onClick={confirmJoinWalkFromModal}
                      style={{
                        width: '100%',
                        padding: '12px',
                        background: primaryGradient,
                        color: 'white',
                        border: 'none',
                        borderRadius: 20,
                        fontSize: 14,
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      Confirm
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : activeTab === 'home' ? (
            <ExploreView
              onCustomPathCreate={(path) => { setCustomPath(path); setActiveTab('map') }}
              onNavigateToMap={() => setActiveTab('map')}
              onNavigateToPlan={() => setActiveTab('plan')}
              savedSafeWalk={savedSafeWalk}
            />
          ) : null}
        </div>

        {/* Route Selection Modal */}
        {routeOptions && (
          <div style={{
            position: 'absolute',
            inset: 0,
            zIndex: 100,
            background: C.bg,
            display: 'flex',
            flexDirection: 'column',
          }}>
            <div style={{
              padding: '12px 16px',
              background: C.card,
              borderBottom: `1px solid ${C.border}`,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
            }}>
              <button
                onClick={() => { setRouteOptions(null); setSelectedRoute(null) }}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: 20,
                  color: C.text,
                }}
              >
                ←
              </button>
              <div style={{
                fontSize: 15,
                fontWeight: 800,
                color: C.text,
              }}>
                Choose Your Route
              </div>
            </div>

            <div style={{ flex: 1, padding: 16, overflow: 'auto', display: 'flex', flexDirection: 'column', gap: spacing.md }}>
              {routeOptions.map((route) => (
                <div
                  key={route.type}
                  onClick={() => setSelectedRoute(route)}
                  style={{
                    background: C.card,
                    borderRadius: 12,
                    border: `2px solid ${selectedRoute?.type === route.type ? route.color : C.border}`,
                    padding: '14px',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <div
                      style={{
                        width: 16,
                        height: 16,
                        borderRadius: '50%',
                        background: route.color,
                        flexShrink: 0,
                      }}
                    />
                    <div style={{ fontSize: 14, fontWeight: 700, color: C.text }}>
                      {route.type.charAt(0).toUpperCase() + route.type.slice(1)}
                    </div>
                  </div>
                  <div style={{ fontSize: 11, color: C.muted, marginBottom: 6 }}>
                    {route.description}
                  </div>
                  <div style={{ display: 'flex', gap: spacing.md, fontSize: 11, color: C.text, marginBottom: 6 }}>
                    <div>⏱️ {route.duration}</div>
                    <div>📍 {route.distance}</div>
                    <div>👥 {route.peopleWalking}</div>
                  </div>
                  <div style={{ fontSize: 12, fontWeight: 700 }}>
                    🛡️ Safety: {route.safetyScore}%
                  </div>
                </div>
              ))}
            </div>

            <div style={{ padding: '0 16px 16px', display: 'flex', gap: 8, flexDirection: 'column' }}>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  onClick={() => { setRouteOptions(null); setSelectedRoute(null) }}
                  style={{
                    flex: 1,
                    padding: '12px',
                    background: C.card,
                    color: C.muted,
                    border: `1px solid ${C.border}`,
                    borderRadius: 12,
                    fontSize: 14,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    if (selectedRoute) {
                      setCustomPath(selectedRoute)
                      setActiveTab('map')
                      setActiveSecondary('main')
                      setRouteOptions(null)
                      setSelectedRoute(null)
                    }
                  }}
                  disabled={!selectedRoute}
                  style={{
                    width: 277,
                    height: 32,
                    backgroundColor: selectedRoute ? '#FF4D9E' : '#F0F0F0',
                    backgroundImage: 'none',
                    color: selectedRoute ? 'white' : '#888888',
                    border: 'none',
                    borderRadius: 24,
                    fontSize: 14,
                    fontWeight: 600,
                    cursor: selectedRoute ? 'pointer' : 'not-allowed',
                    opacity: selectedRoute ? 1 : 0.5,
                    transition: 'all 0.2s',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: 'none',
                  }}
                >
                  Start Route
                </button>
              </div>
              <button
                onClick={() => {
                  if (selectedRoute) {
                    setSavedRoutes([...savedRoutes, selectedRoute])
                    setRouteOptions(null)
                    setSelectedRoute(null)
                  }
                }}
                disabled={!selectedRoute}
                style={{
                  width: '100%',
                  padding: '12px',
                  background: selectedRoute ? C.card : C.bg,
                  color: selectedRoute ? C.accent : C.muted,
                  border: `1.5px solid ${selectedRoute ? C.accent : C.border}`,
                  borderRadius: 12,
                  fontSize: 14,
                  fontWeight: 700,
                  cursor: selectedRoute ? 'pointer' : 'not-allowed',
                  opacity: selectedRoute ? 1 : 0.5,
                }}
              >
                ♡ Save Route
              </button>
            </div>
          </div>
        )}

        {/* Map Modal */}
        {mapOpen && (
          <div style={{
            position: 'absolute',
            inset: 0,
            zIndex: 100,
            background: C.bg,
            display: 'flex',
            flexDirection: 'column',
          }}>
            <div style={{
              padding: '12px 16px',
              background: C.card,
              borderBottom: `1px solid ${C.border}`,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
            }}>
              <button
                onClick={() => setMapOpen(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: 20,
                  color: C.text,
                }}
              >
                ←
              </button>
              <div style={{
                fontSize: 15,
                fontWeight: 800,
                color: C.text,
              }}>
                Map Path
              </div>
              <div style={{ marginLeft: 'auto', fontSize: 11, color: C.muted }}>
                3 routes found
              </div>
            </div>

            <div style={{ flex: 1, padding: 16, overflow: 'auto' }}>
              <MapView style={{ borderRadius: 16, height: 400 }} />
              <div style={{
                marginTop: 14,
                fontSize: 12,
                color: C.muted,
                textAlign: 'center',
              }}>
                Tap any pin for venue info · Routes update daily
              </div>
            </div>

            <div style={{ padding: '0 16px 16px', display: 'flex', gap: 8 }}>
              {['Teal · 12 min', 'Orange · 18 min', 'Purple · 25 min'].map((r, i) => (
                <button
                  key={i}
                  style={{
                    flex: 1,
                    background: [C.teal, C.orange, C.purple][i],
                    color: 'white',
                    border: 'none',
                    borderRadius: 12,
                    padding: '9px 4px',
                    fontSize: 10,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Tab Navigation - Rendered into .bottom-nav via Portal */}
      {createPortal(
        <div style={{
          display: 'flex',
          gap: 0,
          background: '#FFFFFF',
          borderTop: 'none',
          boxShadow: '0 -4px 16px rgba(0,0,0,0.06)',
          padding: '8px 0 0 0',
          zIndex: 999,
          borderRadius: '0',
          width: '100%',
          height: '100%',
        }}>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              aria-label={`${tab.label}${activeTab === tab.id ? ', currently active' : ''}`}
              aria-pressed={activeTab === tab.id}
              style={{
                flex: 1,
                padding: '8px 8px',
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: '56px',
                gap: '4px',
                borderRadius: '12px',
                margin: '0 4px',
                position: 'relative',
              }}
              onMouseDown={(e) => {
                if (navigator.vibrate) navigator.vibrate(10)
              }}
            >
              {activeTab === tab.id && (
                <div style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  width: '44px',
                  height: '44px',
                  background: 'rgba(255, 77, 158, 0.12)',
                  borderRadius: '12px',
                  zIndex: -1,
                  transition: 'all 0.2s ease',
                }} />
              )}
              <img
                src={activeTab === tab.id ? tab.activeIcon : tab.icon}
                alt={tab.label}
                style={{
                  width: '24px',
                  height: '24px',
                  filter: activeTab === tab.id ? 'none' : `opacity(0.5)`,
                  transition: 'filter 0.2s ease',
                }}
              />
              <span style={{
                fontSize: '10px',
                fontWeight: activeTab === tab.id ? 500 : 400,
                color: activeTab === tab.id ? colors.primary : 'rgba(29, 29, 29, 0.6)',
                transition: 'all 0.2s ease',
                whiteSpace: 'nowrap',
              }}>
                {tab.label}
              </span>
            </button>
          ))}
        </div>,
        document.querySelector('.bottom-nav')
      )}
    </div>
  )
}
