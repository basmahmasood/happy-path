import { useState, useEffect } from 'react'
import WalkView from './WalkView'
import RouteSelector from './RouteSelector'
import { colors } from './styles/designTokens'
import whereIcon from '../hp_assets/icons/where.svg'
import destinationIcon from '../hp_assets/icons/destination.svg'
import libraryLittleItalyShortestImg from '../hp_assets/map/library - little Italy - shortest - blue.png'
import libraryLittleItalyLivelyImg from '../hp_assets/map/library - little Italy - lively - yellow.png'
import libraryLittleItalyScenicImg from '../hp_assets/map/library - little Italy - scenic - purple.png.png'
import sjsuTechShortestImg from '../hp_assets/map/sjsu - tech musem - shortest - blue.png'
import sjsuTechLivelyImg from '../hp_assets/map/sjsu - tech musem - lively - yellow.png'
import sjsuTechScenicImg from '../hp_assets/map/sjsu - tech musem - scenic - purple.png'
import southMarketYoungHoffShortestImg from '../hp_assets/map/south market street -  Young Hoff  - shortest - blue.png'
import southMarketYoungHoffLivelyImg from '../hp_assets/map/south market street -  Young Hoff - lively-yellow.png'
import southMarketYoungHoffScenicImg from '../hp_assets/map/south market street -  Young Hoff - scenic-purple.png'
import defaultMapImg from '../hp_assets/map/default map view.png'
// Home page destination routes (Farmers Market, Comedy Night, Art Workshop)
import farmersMarketShortestImg from '../hp_assets/map/To Farmers Market - Shortest - Blue.png'
import farmersMarketLivelyImg from '../hp_assets/map/To Farmers Market - Lively - Yellow.png'
import farmersMarketScenicImg from '../hp_assets/map/To Farmers Market - Scenic - Purple.png'
import comedyNightShortestImg from '../hp_assets/map/To Comedy Night - Shortest - Blue.png'
import comedyNightLivelyImg from '../hp_assets/map/To Comedy Night - Lively - Yellow.png'
import comedyNightScenicImg from '../hp_assets/map/To Comedy Night - Scenic - Purple.png'
import artWorkshopShortestImg from '../hp_assets/map/To Art Workshop - Shortest - Blue.png'
import artWorkshopLivelyImg from '../hp_assets/map/To Art Workshop - Lively - Yellow.png'
import artWorkshopScenicImg from '../hp_assets/map/To Art Workshop - Scenic - Purple.png'
// Usual walk (single image, not route-specific)
import usualWalkImg from '../hp_assets/map/Your usual Walk - Plaza de Cesar Chavez - 12 mins.png'
import confettiSvg from '../hp_assets/welcome/confetti.svg'

const C = {
  bg: '#FAF8FF',
  card: '#FFFFFF',
  accent: 'rgb(255, 77, 158)',
  accentPale: '#FFD4E8',
  text: '#1D1D1D',
  muted: '#777777',
  border: '#EDD7F0',
  teal: '#D8A3FF',
  green: '#987AE3',
  orange: '#FF9F5A',
}

// SVG Pin Icons
const StartingPointPinIcon = () => (
  <img src={whereIcon} alt="Where" width="16" height="20" style={{ verticalAlign: 'middle', filter: `brightness(0) saturate(100%) invert(35%) sepia(59%) saturate(1149%) hue-rotate(306deg) brightness(103%) contrast(101%)` }} />
)

const DestinationPinIcon = () => (
  <img src={destinationIcon} alt="Destination" width="16" height="20" style={{ verticalAlign: 'middle', filter: `brightness(0) saturate(100%) invert(35%) sepia(59%) saturate(1149%) hue-rotate(306deg) brightness(103%) contrast(101%)` }} />
)

// Additional SVG Icons
const HelpIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: 'block', flexShrink: 0 }}>
    <text x="12" y="12" textAnchor="middle" dominantBaseline="central" fontSize="16" fontWeight="bold" fill={C.text}>?</text>
  </svg>
)

const ShareIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: 'block', flexShrink: 0 }}>
    <circle cx="18" cy="5" r="2.5" stroke={C.text} strokeWidth="1.5" fill="none" />
    <circle cx="6" cy="12" r="2.5" stroke={C.text} strokeWidth="1.5" fill="none" />
    <circle cx="18" cy="19" r="2.5" stroke={C.text} strokeWidth="1.5" fill="none" />
    <path d="M16.5 6L7.5 11" stroke={C.text} strokeWidth="1.5" strokeLinecap="round" />
    <path d="M16.5 18L7.5 13" stroke={C.text} strokeWidth="1.5" strokeLinecap="round" />
  </svg>
)

const ClockIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: 'block' }}>
    <circle cx="12" cy="12" r="10" stroke={C.text} strokeWidth="1.5" />
    <path d="M12 6V12L16 14" stroke={C.text} strokeWidth="1.5" strokeLinecap="round" />
  </svg>
)

const DistanceIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: 'block' }}>
    <path d="M3 12H21M3 12L6 9M3 12L6 15M21 12L18 9M21 12L18 15" stroke={C.text} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const SafetyIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: 'block' }}>
    <path d="M12 2L4 5V11C4 16.55 12 21 12 21S20 16.55 20 11V5L12 2Z" stroke={C.text} strokeWidth="1.5" fill="none" />
    <path d="M10 12L11.5 13.5L15 10" stroke={C.text} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const PeopleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: 'block', flexShrink: 0, verticalAlign: 'middle' }}>
    {/* Left person */}
    <circle cx="8" cy="6" r="3" fill={C.text} />
    <path d="M4 12C4 10.9 5.8 10 8 10C10.2 10 12 10.9 12 12V18H4V12Z" fill={C.text} />

    {/* Right person */}
    <circle cx="24" cy="6" r="3" fill={C.text} />
    <path d="M20 12C20 10.9 21.8 10 24 10C26.2 10 28 10.9 28 12V18H20V12Z" fill={C.text} />

    {/* Center person (back) */}
    <circle cx="16" cy="4" r="2.5" fill={C.text} opacity="0.8" />
    <path d="M13 10C13 9.2 14.2 8.5 16 8.5C17.8 8.5 19 9.2 19 10V15H13V10Z" fill={C.text} opacity="0.8" />
  </svg>
)

// Preset starting points
const STARTING_POINTS = [
  'South Market Street',
  'San Jose State University',
  'Martin Luther King Jr. Library',
  'Riverside Park',
]

// Preset destinations
const DESTINATIONS = [
  'Community Family Festival',
  'Tech Museum',
  'Little Italy',
  'Downtown Market Street',
  'Botanical Garden',
  'Young-Hoff',
]

// Route stops positioned over existing attraction stamps in the static map image
const routeStops = {
  shortest: [
    { id: "art", label: "Art Stop", emoji: "🎨", x: 30, y: 31, description: "A creative stop along your route.", reward: "Earn 12 tokens if you explore this stop.", hours: "Nearby attraction" },
    { id: "shopping", label: "Local Shop", emoji: "🛍️", x: 53, y: 35, description: "A local shop along your walk.", reward: "Earn 10 tokens if you stop by.", hours: "Open until 7 PM" },
    { id: "boba", label: "Boba Stop", emoji: "🧋", x: 49, y: 42, description: "A nearby boba shop along your route.", reward: "Earn 10 tokens if you check in.", hours: "Open now" },
    { id: "icecream", label: "Ice Cream Spot", emoji: "🍦", x: 61, y: 49, description: "A sweet stop near your route.", reward: "Earn 8 tokens if you visit.", hours: "Open until 9 PM" },
    { id: "drink", label: "Drink Stop", emoji: "🥤", x: 39, y: 67, description: "A refreshment stop along your walk.", reward: "Earn 6 tokens if you check in.", hours: "Open now" },
    { id: "food", label: "Food Stop", emoji: "🥐", x: 59, y: 58, description: "A quick food stop near your route.", reward: "Earn 8 tokens if you stop by.", hours: "Open now" },
  ],
  lively: [
    { id: "cafe", label: "Cafe Stop", emoji: "☕", x: 47, y: 34, description: "A nearby cafe along your route.", reward: "Earn 8 tokens if you check in.", hours: "Open now" },
    { id: "shopping", label: "Local Shop", emoji: "🛍️", x: 55, y: 30, description: "A lively local shop along your walk.", reward: "Earn 10 tokens if you stop by.", hours: "Open until 7 PM" },
    { id: "boba", label: "Boba Stop", emoji: "🧋", x: 51, y: 43, description: "A nearby boba shop along your route.", reward: "Earn 10 tokens if you check in.", hours: "Open now" },
    { id: "art", label: "Art Stop", emoji: "🎨", x: 39, y: 39, description: "A colorful creative stop along your route.", reward: "Earn 12 tokens if you explore this stop.", hours: "Nearby attraction" },
    { id: "icecream", label: "Ice Cream Spot", emoji: "🍦", x: 55, y: 57, description: "A sweet stop near your walk.", reward: "Earn 8 tokens if you visit.", hours: "Open until 9 PM" },
  ],
  scenic: [
    { id: "green-stop-bottom", label: "Green Stop", emoji: "🌳", x: 31, y: 74, description: "A calm green stop along your scenic route.", reward: "Earn 10 tokens if you pause here.", hours: "Open public space" },
    { id: "green-stop-lower-left", label: "Green Stop", emoji: "🌳", x: 25, y: 63, description: "A quiet green stop along your walk.", reward: "Earn 10 tokens if you stop by.", hours: "Open public space" },
    { id: "green-stop-mid-left", label: "Green Stop", emoji: "🌳", x: 40, y: 45, description: "A shaded scenic stop nearby.", reward: "Earn 10 tokens if you pause here.", hours: "Open public space" },
    { id: "green-stop-center", label: "Green Stop", emoji: "🌳", x: 55, y: 59, description: "A peaceful green moment along your route.", reward: "Earn 10 tokens if you visit.", hours: "Open public space" },
    { id: "green-stop-right", label: "Green Stop", emoji: "🌳", x: 84, y: 48, description: "A scenic green stop near your walk.", reward: "Earn 10 tokens if you pause here.", hours: "Open public space" },
    { id: "green-stop-top-right", label: "Green Stop", emoji: "🌳", x: 74, y: 27, description: "A calm outdoor stop near the route.", reward: "Earn 10 tokens if you stop by.", hours: "Open public space" },
    { id: "museum", label: "Museum Stop", emoji: "🏛️", x: 60, y: 34, description: "A cultural landmark near your route.", reward: "Earn 15 tokens if you explore.", hours: "Open 10 AM – 5 PM" },
    { id: "art", label: "Art Stop", emoji: "🎨", x: 48, y: 29, description: "A creative stop along your walk.", reward: "Earn 12 tokens if you explore this stop.", hours: "Nearby attraction" },
  ]
}

// Route configuration: maps (destination) to (image, duration, description)
const getRouteData = (startLocation, destination, routeType) => {
  const start = startLocation?.toLowerCase().trim() || ''
  const end = destination?.toLowerCase().trim() || ''

  // Generic route selection based on destination + route type
  // Little Italy routes
  if (end.includes('italy')) {
    if (routeType === 'shortest') {
      return { img: libraryLittleItalyShortestImg, duration: 9, description: 'Quick route through quiet streets' }
    } else if (routeType === 'lively') {
      return { img: libraryLittleItalyLivelyImg, duration: 15, description: 'Popular route with shops & cafes' }
    } else if (routeType === 'scenic') {
      return { img: libraryLittleItalyScenicImg, duration: 20, description: 'Beautiful scenic route through parks' }
    }
  }

  // Tech Museum routes (default for most starting points)
  if (end.includes('tech museum')) {
    if (routeType === 'shortest') {
      return { img: sjsuTechShortestImg, duration: 9, description: 'Direct route' }
    } else if (routeType === 'lively') {
      return { img: sjsuTechLivelyImg, duration: 15, description: 'Popular route with shops & cafes' }
    } else if (routeType === 'scenic') {
      return { img: sjsuTechScenicImg, duration: 20, description: 'Parks and scenic views' }
    }
  }

  // Young-Hoff routes
  if (end.includes('young')) {
    if (routeType === 'shortest') {
      return { img: southMarketYoungHoffShortestImg, duration: 9, description: 'Quick route through quiet streets' }
    } else if (routeType === 'lively') {
      return { img: southMarketYoungHoffLivelyImg, duration: 15, description: 'Popular route with shops & cafes' }
    } else if (routeType === 'scenic') {
      return { img: southMarketYoungHoffScenicImg, duration: 20, description: 'Beautiful scenic route' }
    }
  }

  // Farmers Market routes (from Home page "Nearby right now")
  if (end.includes('farmers market')) {
    if (routeType === 'shortest') {
      return { img: farmersMarketShortestImg, duration: 9, description: 'Quick route through quiet streets' }
    } else if (routeType === 'lively') {
      return { img: farmersMarketLivelyImg, duration: 15, description: 'Popular route with shops & cafes' }
    } else if (routeType === 'scenic') {
      return { img: farmersMarketScenicImg, duration: 20, description: 'Beautiful scenic route through parks' }
    }
  }

  // Comedy Night routes (from Home page "Nearby right now")
  if (end.includes('comedy night')) {
    if (routeType === 'shortest') {
      return { img: comedyNightShortestImg, duration: 9, description: 'Quick route through quiet streets' }
    } else if (routeType === 'lively') {
      return { img: comedyNightLivelyImg, duration: 15, description: 'Popular route with shops & cafes' }
    } else if (routeType === 'scenic') {
      return { img: comedyNightScenicImg, duration: 20, description: 'Beautiful scenic route through parks' }
    }
  }

  // Art Workshop routes (from Home page "Nearby right now")
  if (end.includes('art workshop')) {
    if (routeType === 'shortest') {
      return { img: artWorkshopShortestImg, duration: 9, description: 'Quick route through quiet streets' }
    } else if (routeType === 'lively') {
      return { img: artWorkshopLivelyImg, duration: 15, description: 'Popular route with shops & cafes' }
    } else if (routeType === 'scenic') {
      return { img: artWorkshopScenicImg, duration: 20, description: 'Beautiful scenic route through parks' }
    }
  }

  // Usual walk to Plaza de Cesar Chavez (single curated image for all route types)
  if (end.includes('plaza') || end.includes('cesar chavez')) {
    return { img: usualWalkImg, duration: 12, description: 'Your usual walk to Plaza de Cesar Chavez' }
  }

  // Default fallback: use Tech Museum shortest route for any other destination
  return { img: sjsuTechShortestImg, duration: 9, description: 'Quick route' }
}

export default function SafeMapView({ customPath, onSaveRoute }) {
  const [startLocation, setStartLocation] = useState(customPath?.startLocation || '')
  const [destination, setDestination] = useState(customPath?.endLocation || '')
  const [selectedRouteType, setSelectedRouteType] = useState('shortest')
  const [isRouting, setIsRouting] = useState(false)
  const [routingProgress, setRoutingProgress] = useState(0)
  const [showCompletion, setShowCompletion] = useState(false)
  const [activeWalk, setActiveWalk] = useState(null)
  const [showHelp, setShowHelp] = useState(false)
  const [showShare, setShowShare] = useState(false)
  const [showLighting, setShowLighting] = useState(false)
  const [showEvents, setShowEvents] = useState(false)
  const [isLocationPickerOpen, setIsLocationPickerOpen] = useState(true)
  const [isModalExpanded, setIsModalExpanded] = useState(true)
  const [selectedMapPin, setSelectedMapPin] = useState(null)
  const [modalHeight, setModalHeight] = useState(420)
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState(0)

  // Auto-expand modal when both locations are selected
  useEffect(() => {
    if (startLocation && destination) {
      setIsModalExpanded(true)
    }
  }, [startLocation, destination])

  // Route styles for different route types
  const routeStyles = {
    shortest: { color: 'rgb(92, 149, 254)', label: 'Shortest' },
    lively: { color: 'rgb(255, 185, 51)', label: 'Lively' },
    scenic: { color: 'rgb(210, 118, 255)', label: 'Scenic' },
  }

  // Route-specific pins - organized by route type and destination combo
  const getRoutePins = () => {
    const key = `${startLocation?.toLowerCase().includes('state') ? 'sjsu' : startLocation?.toLowerCase().includes('market') ? 'market' : 'library'}-${selectedRouteType}`

    const pinsByRoute = {
      'sjsu-shortest': [
        { id: 'boba', label: 'Boba Stop', icon: '🧋', x: 48, y: 55, description: 'A nearby boba shop along your route.', reward: 'Earn 10 tokens if you stop by.', hours: 'Open until 8 PM' },
        { id: 'icecream', label: 'Ice Cream Spot', icon: '🍦', x: 52, y: 63, description: 'A sweet stop near your route.', reward: 'Earn 8 tokens if you visit.', hours: 'Open until 9 PM' },
        { id: 'art', label: 'Art Stop', icon: '🎨', x: 35, y: 33, description: 'A creative stop along your walk.', reward: 'Earn 12 tokens if you explore this stop.', hours: 'Nearby attraction' },
      ],
      'sjsu-lively': [
        { id: 'cafe', label: 'Cafe Stop', icon: '☕', x: 45, y: 60, description: 'A lively cafe near your route.', reward: 'Earn 8 tokens if you check in.', hours: 'Open now' },
        { id: 'music', label: 'Music Spot', icon: '🎵', x: 56, y: 48, description: 'A social stop with music or events nearby.', reward: 'Earn 12 tokens if you visit.', hours: 'Open until 10 PM' },
        { id: 'boba2', label: 'Boba Stop', icon: '🧋', x: 50, y: 70, description: 'A favorite boba shop on the lively route.', reward: 'Earn 10 tokens if you stop by.', hours: 'Open until 8 PM' },
      ],
      'sjsu-scenic': [
        { id: 'museum', label: 'Museum Stop', icon: '🏛️', x: 60, y: 42, description: 'A cultural landmark near your route.', reward: 'Earn 15 tokens if you explore.', hours: 'Open 10 AM - 5 PM' },
        { id: 'park', label: 'Green Stop', icon: '🌳', x: 40, y: 50, description: 'A calmer scenic stop along the way.', reward: 'Earn 10 tokens if you stop by.', hours: 'Always open' },
        { id: 'art2', label: 'Art Gallery', icon: '🎨', x: 48, y: 38, description: 'A creative space to explore.', reward: 'Earn 12 tokens if you visit.', hours: 'Open until 6 PM' },
      ],
      'market-shortest': [
        { id: 'cafe2', label: 'Cafe Stop', icon: '☕', x: 45, y: 55, description: 'A quick coffee stop.', reward: 'Earn 8 tokens if you check in.', hours: 'Open now' },
        { id: 'drink', label: 'Drink Stop', icon: '🥤', x: 52, y: 62, description: 'A refreshment stop near your route.', reward: 'Earn 6 tokens if you check in.', hours: 'Open until 9 PM' },
      ],
      'market-lively': [
        { id: 'shop', label: 'Local Shop', icon: '🛍️', x: 48, y: 58, description: 'An interesting local shop to explore.', reward: 'Earn 10 tokens if you stop by.', hours: 'Open 10 AM - 6 PM' },
        { id: 'music2', label: 'Music Venue', icon: '🎵', x: 54, y: 48, description: 'A venue with live music or events.', reward: 'Earn 12 tokens if you visit.', hours: 'Open until late' },
      ],
      'market-scenic': [
        { id: 'park2', label: 'Parks & Gardens', icon: '🌳', x: 42, y: 52, description: 'Scenic green space along your route.', reward: 'Earn 10 tokens if you stop by.', hours: 'Always open' },
        { id: 'museum2', label: 'Cultural Site', icon: '🏛️', x: 58, y: 40, description: 'A cultural landmark on your scenic route.', reward: 'Earn 15 tokens if you explore.', hours: 'Open 11 AM - 5 PM' },
      ],
      'library-shortest': [
        { id: 'cafe3', label: 'Cafe Stop', icon: '☕', x: 48, y: 60, description: 'A nearby cafe along your route.', reward: 'Earn 8 tokens if you check in.', hours: 'Open now' },
        { id: 'shop2', label: 'Local Shop', icon: '🛍️', x: 52, y: 48, description: 'An interesting shop to explore.', reward: 'Earn 10 tokens if you stop by.', hours: 'Open until 6 PM' },
      ],
      'library-lively': [
        { id: 'music3', label: 'Music Spot', icon: '🎵', x: 50, y: 55, description: 'A lively spot with music or events.', reward: 'Earn 12 tokens if you visit.', hours: 'Open until 10 PM' },
        { id: 'boba3', label: 'Boba Stop', icon: '🧋', x: 45, y: 65, description: 'A popular boba shop on the lively route.', reward: 'Earn 10 tokens if you stop by.', hours: 'Open until 8 PM' },
      ],
      'library-scenic': [
        { id: 'park3', label: 'Scenic Park', icon: '🌳', x: 40, y: 55, description: 'A beautiful park along your scenic route.', reward: 'Earn 10 tokens if you stop by.', hours: 'Always open' },
        { id: 'art3', label: 'Art Installation', icon: '🎨', x: 55, y: 42, description: 'Public art to explore and enjoy.', reward: 'Earn 12 tokens if you explore.', hours: 'Always visible' },
      ],
    }

    return pinsByRoute[key] || pinsByRoute['sjsu-shortest']
  }

  // Auto-progress the route every 1.5 seconds, with click to skip 15%
  useEffect(() => {
    if (!isRouting || routingProgress >= 100) return

    const interval = setInterval(() => {
      setRoutingProgress(prev => {
        const newProgress = Math.min(100, prev + 10)
        if (newProgress === 100) {
          setShowCompletion(true)
        }
        return newProgress
      })
    }, 1500)

    return () => clearInterval(interval)
  }, [isRouting, routingProgress])

  // Handle click to advance route by 15%
  const handleRouteClick = () => {
    if (isRouting && routingProgress < 100) {
      setRoutingProgress(prev => {
        const newProgress = Math.min(100, prev + 15)
        if (newProgress === 100) {
          setShowCompletion(true)
        }
        return newProgress
      })
    }
  }

  // Handle modal dragging
  useEffect(() => {
    if (!isDragging) return

    const handleMouseMove = (e) => {
      const diff = dragStart - e.clientY
      const newHeight = Math.max(300, Math.min(700, 480 + diff))
      setModalHeight(newHeight)
    }

    const handleTouchMove = (e) => {
      const diff = dragStart - e.touches[0].clientY
      const newHeight = Math.max(300, Math.min(700, 480 + diff))
      setModalHeight(newHeight)
    }

    const handleEnd = () => {
      setIsDragging(false)
      if (modalHeight > 600) {
        setIsModalExpanded(true)
      }
    }

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('touchmove', handleTouchMove)
    document.addEventListener('mouseup', handleEnd)
    document.addEventListener('touchend', handleEnd)

    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('touchmove', handleTouchMove)
      document.removeEventListener('mouseup', handleEnd)
      document.removeEventListener('touchend', handleEnd)
    }
  }, [isDragging, dragStart, modalHeight])

  // Get current route data based on selected route type
  const currentRouteData = getRouteData(startLocation, destination, selectedRouteType)
  const currentMapImage = currentRouteData.img

  // Get people count based on route type
  const getPeopleCount = () => {
    if (selectedRouteType === 'shortest') return 12
    if (selectedRouteType === 'lively') return 15
    if (selectedRouteType === 'scenic') return 7
    return 12
  }

  // Route type options
  const routeTypes = [
    { type: 'shortest', name: 'Shortest', color: 'rgb(92,149,254)', description: 'Quick route' },
    { type: 'lively', name: 'Lively', color: '#FFB933', description: 'Popular routes with shops & cafes' },
    { type: 'scenic', name: 'Scenic', color: 'rgb(152,122,227)', description: 'Parks, nature trails, scenic views' },
  ]

  const selectedType = routeTypes.find(t => t.type === selectedRouteType)

  // Show WalkView if active
  if (activeWalk) {
    return (
      <WalkView
        path={activeWalk}
        onClose={() => {
          setActiveWalk(null)
        }}
      />
    )
  }

  // Show congratulations screen if route is completed
  if (isRouting && routingProgress === 100) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%', width: '100%', position: 'relative', overflow: 'hidden', background: '#FAF8FF' }}>
        <img
          src={currentMapImage}
          alt="Route map"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            filter: 'brightness(0.8) contrast(0.9)',
            zIndex: 1,
          }}
        />
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'rgba(0, 0, 0, 0.5)',
          zIndex: 10,
        }} />
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          background: 'white',
          borderRadius: 24,
          padding: '40px 28px',
          textAlign: 'center',
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
          zIndex: 20,
          maxWidth: '340px',
          width: '90%',
        }}>
          <div style={{ fontSize: 56, marginBottom: 20, lineHeight: 1 }}>🎉</div>
          <div style={{ fontSize: 32, fontWeight: 800, color: '#1D1D1D', marginBottom: 8 }}>
            Congratulations!
          </div>
          <div style={{ fontSize: 18, fontWeight: 700, color: 'rgb(255, 77, 158)', marginBottom: 24 }}>
            You earned 5 points
          </div>

          <div style={{ fontSize: 14, fontWeight: 700, color: '#777777', marginBottom: 12, textAlign: 'left' }}>
            Free Coffee at Joe's Coffee
          </div>

          <div style={{
            width: '100%',
            height: 8,
            background: '#EDD7F0',
            borderRadius: 4,
            overflow: 'hidden',
            marginBottom: 12,
          }}>
            <div style={{
              width: '20%',
              height: '100%',
              background: 'rgb(255, 77, 158)',
              transition: 'width 0.3s',
            }} />
          </div>

          <div style={{ fontSize: 12, color: '#777777', marginBottom: 24, lineHeight: 1.5 }}>
            You have collected <strong>20 out of 100 points</strong> toward a free coffee
          </div>

          <button
            onClick={() => {
              setIsRouting(false)
              setRoutingProgress(0)
              setShowCompletion(false)
            }}
            style={{
              width: '100%',
              padding: '14px',
              background: 'rgb(255, 77, 158)',
              border: 'none',
              borderRadius: 24,
              color: 'white',
              fontSize: 16,
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'scale(1.02)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'scale(1)'
            }}
          >
            Collect
          </button>
        </div>
      </div>
    )
  }

  // Show routing screen if in progress
  if (isRouting) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%', width: '100%', position: 'relative', overflow: 'hidden' }}>
        {/* Map with overlay */}
        <div style={{ flex: 1, width: '100%', position: 'relative', overflow: 'hidden', cursor: 'pointer' }} onClick={handleRouteClick}>
          <img
            src={currentMapImage}
            alt="Route map"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              backgroundColor: '#F5F5F5',
              filter: 'brightness(1.1) contrast(1.05)',
              pointerEvents: 'none',
            }}
          />
          {/* Progress overlay */}
          <div style={{
            position: 'absolute',
            top: '20px',
            left: '20px',
            right: '20px',
            background: 'rgba(255, 255, 255, 0.95)',
            borderRadius: 12,
            padding: '14px',
            backdropFilter: 'blur(10px)',
            zIndex: 20,
          }}>
            <div style={{ fontSize: 12, color: C.muted, marginBottom: 6 }}>
              {routingProgress}% along route
            </div>
            <div style={{
              width: '100%',
              height: 6,
              background: C.border,
              borderRadius: 3,
              overflow: 'hidden',
            }}>
              <div style={{
                width: `${routingProgress}%`,
                height: '100%',
                background: selectedType.color,
                transition: 'width 0.3s',
              }} />
            </div>
          </div>

          {/* Confetti on completion */}
          {showCompletion && (
            <div style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              zIndex: 100,
            }}>
              <img src={confettiSvg} style={{ width: 200, height: 200 }} alt="Confetti" />
            </div>
          )}

          {/* Help Dialog */}
          {showHelp && (
            <div style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(0, 0, 0, 0.4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 200,
            }} onClick={() => setShowHelp(false)}>
              <div style={{
                background: C.card,
                borderRadius: 24,
                padding: '32px 24px',
                maxWidth: '320px',
                textAlign: 'center',
                boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
                position: 'relative',
              }} onClick={(e) => e.stopPropagation()}>
                <button
                  onClick={() => setShowHelp(false)}
                  style={{
                    position: 'absolute',
                    top: 16,
                    right: 16,
                    background: 'none',
                    border: 'none',
                    fontSize: 24,
                    color: C.muted,
                    cursor: 'pointer',
                    padding: 0,
                    width: 24,
                    height: 24,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'color 0.2s',
                  }}
                  onMouseEnter={(e) => e.target.style.color = C.text}
                  onMouseLeave={(e) => e.target.style.color = C.muted}
                >
                  ✕
                </button>
                <div style={{ fontSize: 18, fontWeight: 700, color: C.text, marginBottom: 12 }}>
                  Help Me
                </div>
                <div style={{ fontSize: 14, color: C.muted, marginBottom: 24, lineHeight: '1.5' }}>
                  Let nearby neighbors walking along your route know that you may need assistance or would like them to look out for you.
                </div>
                <button
                  onClick={() => setShowHelp(false)}
                  style={{
                    width: '100%',
                    padding: '12px',
                    background: 'rgb(255, 77, 158)',
                    border: 'none',
                    borderRadius: 20,
                    cursor: 'pointer',
                    fontSize: 14,
                    fontWeight: 600,
                    color: 'white',
                  }}
                >
                  Notify neighbors
                </button>
              </div>
            </div>
          )}

          {/* Share Dialog */}
          {showShare && (
            <div style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(0, 0, 0, 0.4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 200,
            }} onClick={() => setShowShare(false)}>
              <div style={{
                background: C.card,
                borderRadius: 24,
                padding: '32px 24px',
                maxWidth: '320px',
                textAlign: 'center',
                boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
                position: 'relative',
              }} onClick={(e) => e.stopPropagation()}>
                <button
                  onClick={() => setShowShare(false)}
                  style={{
                    position: 'absolute',
                    top: 16,
                    right: 16,
                    background: 'none',
                    border: 'none',
                    fontSize: 24,
                    color: C.muted,
                    cursor: 'pointer',
                    padding: 0,
                    width: 24,
                    height: 24,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'color 0.2s',
                  }}
                  onMouseEnter={(e) => e.target.style.color = C.text}
                  onMouseLeave={(e) => e.target.style.color = C.muted}
                >
                  ✕
                </button>
                <div style={{ fontSize: 18, fontWeight: 700, color: C.text, marginBottom: 12 }}>
                  Share Your Location
                </div>
                <div style={{ fontSize: 14, color: C.muted, marginBottom: 24, lineHeight: '1.5' }}>
                  Share your live location with someone in your contact list.
                </div>
                <button
                  onClick={() => setShowShare(false)}
                  style={{
                    width: '100%',
                    padding: '12px',
                    background: 'rgb(255, 77, 158)',
                    border: 'none',
                    borderRadius: 20,
                    cursor: 'pointer',
                    fontSize: 14,
                    fontWeight: 600,
                    color: 'white',
                  }}
                >
                  Share with contact
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Controls */}
        <div style={{
          padding: '12px 16px 120px 16px',
          background: C.card,
          borderTop: `1px solid ${C.border}`,
          display: 'flex',
          gap: 12,
          zIndex: 20,
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <button
            onClick={() => {
              setIsRouting(false)
              setRoutingProgress(0)
              setShowCompletion(false)
            }}
            style={{
              padding: '10px 16px',
              background: C.card,
              border: `1px solid ${C.border}`,
              borderRadius: 20,
              cursor: 'pointer',
              fontSize: 14,
              fontWeight: 600,
              color: colors.error,
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = C.bg
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = C.card
            }}
          >
            End Route
          </button>

          <div style={{ display: 'flex', gap: 12 }}>
            <button
              onClick={() => setShowHelp(true)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                padding: '10px 16px',
                background: C.card,
                border: `1px solid ${C.border}`,
                borderRadius: 20,
                cursor: 'pointer',
                fontSize: 14,
                fontWeight: 600,
                color: C.text,
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = C.bg
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = C.card
              }}
            >
              <HelpIcon />
              Help
            </button>

            <button
              onClick={() => setShowShare(true)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                padding: '10px 16px',
                background: C.card,
                border: `1px solid ${C.border}`,
                borderRadius: 20,
                cursor: 'pointer',
                fontSize: 14,
                fontWeight: 600,
                color: C.text,
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = C.bg
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = C.card
              }}
            >
              <ShareIcon />
              Share
            </button>
          </div>
        </div>
      </div>
    )
  }

  const isLocationsSelected = startLocation && destination

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      width: '100%',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Map Container */}
      <div style={{
        flex: 1,
        width: '100%',
        position: 'relative',
        overflow: 'hidden',
        backgroundColor: '#F5F5F5',
      }}>
        {/* Layer 1: Map Base */}
        <div
          onClick={() => isModalExpanded && setIsModalExpanded(false)}
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 1,
            cursor: 'pointer',
          }}>
          <img
            src={!startLocation || !destination ? defaultMapImg : currentMapImage}
            alt="Route map"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              backgroundColor: '#F5F5F5',
              filter: 'brightness(1.1) contrast(1.05)',
              display: 'block',
            }}
          />
        </div>

        {/* Layer 2: Route Stop Buttons - Positioned over existing attraction stamps */}
        {isLocationsSelected && routeStops[selectedRouteType] && (
          <div
            style={{
              position: 'absolute',
              inset: '0 0 320px 0',
              zIndex: 8,
              pointerEvents: 'none',
              overflow: 'hidden',
            }}>
            {routeStops[selectedRouteType].map((stop) => (
              <button
                key={stop.id}
                onClick={() => {
                  setSelectedMapPin(stop)
                }}
                style={{
                  position: 'absolute',
                  left: `${stop.x}%`,
                  top: `${stop.y}%`,
                  transform: 'translate(-50%, -50%)',
                  pointerEvents: 'auto',
                  background: 'white',
                  border: `3px solid ${routeStyles[selectedRouteType].color}`,
                  borderRadius: '50%',
                  width: '52px',
                  height: '52px',
                  fontSize: '28px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: 0,
                  zIndex: 8,
                  boxShadow: '0 6px 18px rgba(0, 0, 0, 0.14)',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translate(-50%, -50%) scale(1.1)'
                  e.currentTarget.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.2)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translate(-50%, -50%) scale(1)'
                  e.currentTarget.style.boxShadow = '0 6px 18px rgba(0, 0, 0, 0.14)'
                }}
              >
                {stop.emoji}
              </button>
            ))}
          </div>
        )}

        {/* Layer 3: Pin Popup */}
        {selectedMapPin && (
          <div style={{
            position: 'absolute',
            top: '20px',
            left: '16px',
            right: '16px',
            background: C.card,
            borderRadius: 18,
            padding: '18px',
            boxShadow: '0 8px 28px rgba(0,0,0,0.16)',
            zIndex: 40,
            border: `2px solid ${C.border}`,
            animation: 'slideDown 0.3s ease-out',
          }}>
            <style>{`
              @keyframes slideDown {
                from {
                  transform: translateY(-20px);
                  opacity: 0;
                }
                to {
                  transform: translateY(0);
                  opacity: 1;
                }
              }
            `}</style>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
              <div style={{
                fontSize: 32,
                lineHeight: '1',
                minWidth: '32px',
              }}>
                {selectedMapPin.icon}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 16, fontWeight: 700, color: C.text, marginBottom: 6 }}>
                  {selectedMapPin.label}
                </div>
                <div style={{ fontSize: 13, color: C.muted, marginBottom: 8, lineHeight: '1.4' }}>
                  {selectedMapPin.description}
                </div>
                <div style={{ fontSize: 13, color: C.accent, fontWeight: 700, marginBottom: 4 }}>
                  {selectedMapPin.reward}
                </div>
                <div style={{ fontSize: 12, color: C.muted }}>
                  {selectedMapPin.hours}
                </div>
              </div>
              <button
                onClick={() => setSelectedMapPin(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: 24,
                  color: C.muted,
                  padding: '0 4px',
                  marginTop: -2,
                  transition: 'color 0.2s',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                onMouseEnter={(e) => e.target.style.color = C.text}
                onMouseLeave={(e) => e.target.style.color = C.muted}
              >
                ✕
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Sheet Modal - Appears when picker is open or locations are selected */}
      {(isLocationPickerOpen || isLocationsSelected) && (
        <>
          {/* Bottom Sheet */}
          <div
            onClick={() => !isModalExpanded && setIsModalExpanded(true)}
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              background: C.card,
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              padding: '20px 16px 100px 16px',
              boxShadow: '0 -4px 16px rgba(0,0,0,0.12)',
              maxHeight: '90vh',
              overflowY: 'auto',
              overflowX: 'hidden',
              zIndex: 50,
              animation: 'slideUp 0.3s ease-out',
              transition: 'all 0.3s ease',
              cursor: 'default',
            }}
          >
            <style>{`
              @keyframes slideUp {
                from {
                  transform: translateY(100%);
                }
                to {
                  transform: translateY(0);
                }
              }
              @keyframes fadeIn {
                from {
                  opacity: 0;
                }
                to {
                  opacity: 1;
                }
              }
            `}</style>

            {/* Drag Handle */}
            <div
              onMouseDown={(e) => {
                setIsDragging(true)
                setDragStart(e.clientY)
              }}
              onTouchStart={(e) => {
                setIsDragging(true)
                setDragStart(e.touches[0].clientY)
              }}
              style={{
                width: 40,
                height: 4,
                background: C.border,
                borderRadius: 2,
                margin: '0 auto 16px',
                transition: 'margin 0.3s ease',
                cursor: 'grab',
              }} />

            {/* Collapsed Preview */}
            {!isModalExpanded && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                marginTop: '-8px',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <StartingPointPinIcon />
                  <span style={{ fontSize: 14, color: startLocation ? C.text : C.muted }}>
                    {startLocation || 'Where?'}
                  </span>
                </div>
                <div style={{ fontSize: 12, color: C.muted }}>→</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <DestinationPinIcon />
                  <span style={{ fontSize: 14, color: destination ? C.text : C.muted }}>
                    {destination || 'Destination'}
                  </span>
                </div>
              </div>
            )}

            {/* Main Content - Only show when expanded */}
            {isModalExpanded && (
              <>
                {/* Location Picker Section - Show when picker is open and locations not yet selected */}
                {isLocationPickerOpen && (
                  <div style={{ marginBottom: 20 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: C.muted, marginBottom: 12 }}>
                      SELECT YOUR ROUTE
                    </div>
                    <RouteSelector
                      startLocation={startLocation}
                      onStartChange={(loc) => {
                        setStartLocation(loc)
                      }}
                      startOptions={STARTING_POINTS}
                      endLocation={destination}
                      onEndChange={(loc) => {
                        setDestination(loc)
                      }}
                      endOptions={DESTINATIONS}
                    />
                  </div>
                )}


                {/* Route Type Selection */}
                {isLocationsSelected && (
                  <>
                    <div style={{ fontSize: 12, fontWeight: 700, color: C.muted, marginBottom: 10 }}>
                      ROUTE TYPE
                    </div>
                    <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
                      {routeTypes.map((route) => (
                        <button
                          key={route.type}
                          onClick={() => setSelectedRouteType(route.type)}
                          style={{
                            flex: 1,
                            padding: '10px 12px',
                            background: C.card,
                            color: selectedType.type === route.type ? 'rgb(255, 77, 158)' : C.text,
                            border: `2px solid ${selectedType.type === route.type ? 'rgb(255, 77, 158)' : C.border}`,
                            borderRadius: 12,
                            fontSize: 12,
                            fontWeight: 600,
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                          }}
                        >
                          {route.type}
                        </button>
                      ))}
                    </div>

                    {/* Route Details */}
                    <div style={{
                      background: C.bg,
                      borderRadius: 12,
                      padding: '12px',
                      marginBottom: 16,
                      border: `1px solid ${C.border}`,
                    }}>
                      <div style={{ fontSize: 11, color: C.muted, marginBottom: 6 }}>
                        {currentRouteData.description}
                      </div>
                      <div style={{ display: 'flex', gap: 16, fontSize: 11, color: C.text, alignItems: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <ClockIcon />
                          <span>{currentRouteData.duration} min walk</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <DistanceIcon />
                          <span>1.0 km</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          <span>{getPeopleCount()} neighbors on route</span>
                        </div>
                      </div>
                      <div style={{ fontSize: 11, fontWeight: 700, color: 'rgb(29, 29, 29)', marginTop: 8, display: 'flex', alignItems: 'center', gap: 4 }}>
                        <SafetyIcon />
                        Safety: High
                      </div>
                    </div>

                    {/* Start Route Button */}
                    <button
                      onClick={() => {
                        setIsRouting(true)
                        setRoutingProgress(0)
                      }}
                      style={{
                        width: '100%',
                        height: '32px',
                        background: 'rgb(255, 77, 158)',
                        color: 'white',
                        border: 'none',
                        borderRadius: 20,
                        fontSize: 14,
                        fontWeight: 700,
                        cursor: 'pointer',
                        transition: 'opacity 0.2s',
                        marginBottom: 12,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      Start Route
                    </button>
                  </>
                )}
              </>
            )}
          </div>
        </>
      )}
    </div>
  )
}
