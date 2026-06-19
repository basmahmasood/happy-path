// Popular San Jose Downtown locations
export const sanJoseLandmarks = [
  { name: 'San Jose State University', coords: [37.3352, -121.8811], type: 'university' },
  { name: 'Tech Museum of Innovation', coords: [37.3348, -121.8863], type: 'museum' },
  { name: 'San Jose Museum of Art', coords: [37.3305, -121.8868], type: 'museum' },
  { name: 'History Park', coords: [37.3312, -121.8904], type: 'park' },
  { name: 'Kelley Park', coords: [37.3410, -121.8920], type: 'park' },
  { name: 'Plaza de Cesar Chavez', coords: [37.3370, -121.8873], type: 'park' },
  { name: 'Japantown', coords: [37.3322, -121.8951], type: 'neighborhood' },
  { name: 'San Pedro Square Market', coords: [37.3398, -121.8880], type: 'market' },
  { name: 'Paseo de San Antonio', coords: [37.3382, -121.8840], type: 'walkway' },
  { name: 'Municipal Rose Garden', coords: [37.3450, -121.8750], type: 'garden' },
  { name: 'San Jose City Hall', coords: [37.3382, -121.8863], type: 'landmark' },
  { name: 'Adobe Creek Trail', coords: [37.3300, -121.9100], type: 'trail' },
  { name: 'Riverside Park', coords: [37.3400, -121.8950], type: 'park' },
]

// Points of Interest (shops, cafes, etc.)
export const pointsOfInterest = [
  // Coffee shops
  { icon: '☕', name: 'Local Coffee Co', type: 'coffee' },
  { icon: '☕', name: 'Brew Haven', type: 'coffee' },
  { icon: '☕', name: 'The Daily Grind', type: 'coffee' },
  { icon: '☕', name: 'Silicon Valley Roasters', type: 'coffee' },

  // Boba tea
  { icon: '🧋', name: 'Bubble Tea Paradise', type: 'boba' },
  { icon: '🧋', name: 'Tea House SJ', type: 'boba' },
  { icon: '🧋', name: 'Milk Cloud Boba', type: 'boba' },

  // Bakeries
  { icon: '🥐', name: 'Morning Bakery', type: 'bakery' },
  { icon: '🥐', name: 'Sweet Crust', type: 'bakery' },
  { icon: '🥐', name: 'Artisan Bread House', type: 'bakery' },

  // Ice cream
  { icon: '🍦', name: 'Cream Dream', type: 'ice-cream' },
  { icon: '🍦', name: 'Frozen Bliss', type: 'ice-cream' },
  { icon: '🍦', name: 'Sweet Scoops', type: 'ice-cream' },

  // Murals
  { icon: '🎨', name: 'Market Street Mural', type: 'mural' },
  { icon: '🎨', name: 'Downtown Art Wall', type: 'mural' },
  { icon: '🎨', name: 'Community Canvas', type: 'mural' },

  // Museums
  { icon: '🏛️', name: 'Local History Museum', type: 'museum' },
  { icon: '🏛️', name: 'Art Gallery SJ', type: 'museum' },

  // Parks & gardens
  { icon: '🌳', name: 'Peaceful Garden Spot', type: 'garden' },
  { icon: '🌳', name: 'Tree Lined Path', type: 'garden' },
]

// Generate random POI along a path
export function generatePOIAlongPath(pathPoints, count = 4) {
  const shuffled = [...pointsOfInterest].sort(() => Math.random() - 0.5)
  const selectedPOI = shuffled.slice(0, count)

  return selectedPOI.map((poi, idx) => {
    const pathIndex = Math.floor((idx + 1) * (pathPoints.length / (count + 1)))
    const point = pathPoints[pathIndex]
    // Add slight randomness to coordinates
    const lat = point[0] + (Math.random() - 0.5) * 0.005
    const lng = point[1] + (Math.random() - 0.5) * 0.005
    return { ...poi, coords: [lat, lng], order: idx + 1 }
  })
}

// Safety score calculation
export function calculateSafetyScore(distance) {
  // Based on distance, assign safety characteristics
  if (distance < 2) return { score: 95, level: 'Very Safe' }
  if (distance < 3) return { score: 90, level: 'Very Safe' }
  if (distance < 4) return { score: 85, level: 'Safe' }
  if (distance < 5) return { score: 80, level: 'Safe' }
  return { score: 75, level: 'Moderate' }
}

// Color rotation for happy paths
export const happyPathColors = ['#FF7EC8', '#D8A3FF', '#5B95FE']

export function getPathColor(index) {
  return happyPathColors[index % happyPathColors.length]
}

// Calculate distance between two points
export function calculateDistance(lat1, lng1, lat2, lng2) {
  const R = 6371 // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLng = ((lng2 - lng1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

// Generate waypoints between two points
export function generateWaypointsBetween(startCoords, endCoords, count = 6) {
  const waypoints = [startCoords]
  for (let i = 1; i < count; i++) {
    const ratio = i / count
    const lat = startCoords[0] + (endCoords[0] - startCoords[0]) * ratio
    const lng = startCoords[1] + (endCoords[1] - startCoords[1]) * ratio
    // Add slight randomness for natural path
    const randomLat = lat + (Math.random() - 0.5) * 0.003
    const randomLng = lng + (Math.random() - 0.5) * 0.003
    waypoints.push([randomLat, randomLng])
  }
  waypoints.push(endCoords)
  return waypoints
}
