import { useState, useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Design tokens matching the Happy Path theme
const C = {
  bg: '#FAF8FF',
  card: '#FFFFFF',
  accent: '#FF7EC8',
  accentPale: '#FFD4E8',
  text: '#1D1D1D',
  muted: '#777777',
  border: '#EDD7F0',
  teal: '#5B95FE',
}

// San Jose coordinates (default center)
const SAN_JOSE = { lat: 37.3382, lng: -121.8863 }

// LocationInput component with Nominatim geocoding (free OpenStreetMap API)
function LocationInput({ placeholder, onLocationSelected, label }) {
  const [inputValue, setInputValue] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const inputRef = useRef(null)
  const timeoutRef = useRef(null)

  // Search using Nominatim (free OpenStreetMap geocoding service)
  const handleSearch = async (query) => {
    setInputValue(query)

    if (query.length < 3) {
      setSuggestions([])
      return
    }

    try {
      // Call Nominatim API (free, no key required)
      // Restricted to San Jose area for better results
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=5&viewbox=-121.95,37.4,-121.75,37.2&bounded=1`
      )
      const data = await response.json()
      setSuggestions(data || [])
      setShowSuggestions(true)
    } catch (error) {
      console.warn('Geocoding error:', error)
      setSuggestions([])
    }
  }

  // Debounce search to avoid excessive API calls
  const handleInputChange = (e) => {
    const value = e.target.value
    setInputValue(value)

    clearTimeout(timeoutRef.current)
    timeoutRef.current = setTimeout(() => {
      handleSearch(value)
    }, 300)
  }

  // Handle suggestion selection
  const handleSelectSuggestion = (suggestion) => {
    setInputValue(suggestion.display_name)
    onLocationSelected({
      name: suggestion.display_name,
      lat: parseFloat(suggestion.lat),
      lng: parseFloat(suggestion.lon),
    })
    setSuggestions([])
    setShowSuggestions(false)
  }

  return (
    <div style={{ marginBottom: 12, position: 'relative' }}>
      <label style={{ fontSize: 12, fontWeight: 700, color: C.text, marginBottom: 6, display: 'block' }}>
        {label}
      </label>
      <input
        ref={inputRef}
        type="text"
        placeholder={placeholder}
        value={inputValue}
        onChange={handleInputChange}
        onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
        style={{
          width: '100%',
          padding: '10px 12px',
          borderRadius: 12,
          border: `1px solid ${C.border}`,
          background: C.card,
          fontSize: 13,
          color: C.text,
          boxSizing: 'border-box',
          fontFamily: 'Plus Jakarta Sans, -apple-system, BlinkMacSystemFont, sans-serif',
        }}
      />

      {/* Dropdown suggestions */}
      {showSuggestions && suggestions.length > 0 && (
        <div style={{
          position: 'absolute',
          top: '100%',
          left: 0,
          right: 0,
          background: C.card,
          border: `1px solid ${C.border}`,
          borderTop: 'none',
          borderRadius: '0 0 12px 12px',
          maxHeight: 200,
          overflowY: 'auto',
          zIndex: 1000,
        }}>
          {suggestions.map((suggestion, idx) => (
            <div
              key={idx}
              onClick={() => handleSelectSuggestion(suggestion)}
              style={{
                padding: '10px 12px',
                borderBottom: idx < suggestions.length - 1 ? `1px solid ${C.border}` : 'none',
                cursor: 'pointer',
                fontSize: 12,
                color: C.text,
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = C.bg}
              onMouseLeave={(e) => e.currentTarget.style.background = C.card}
            >
              📍 {suggestion.display_name.split(',')[0]}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// Main Leaflet map component
export default function LeafletMapView() {
  const mapRef = useRef(null)
  const mapInstanceRef = useRef(null)
  const markerGroupRef = useRef(null)
  const lineRef = useRef(null)

  const [startLocation, setStartLocation] = useState(null)
  const [endLocation, setEndLocation] = useState(null)
  const [routeInfo, setRouteInfo] = useState(null)

  // Initialize map on mount
  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return

    try {
      // Check if Leaflet has already initialized this container
      if (mapRef.current._leaflet_id) {
        mapInstanceRef.current = L.DomUtil.get(mapRef.current)
        return
      }

      // Create map centered on San Jose
      const map = L.map(mapRef.current).setView(
        [SAN_JOSE.lat, SAN_JOSE.lng],
        13
      )
      mapInstanceRef.current = map

      // Add OpenStreetMap tiles (free, no API key required)
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map)

      // Create layer group for markers
      markerGroupRef.current = L.layerGroup().addTo(map)
    } catch (error) {
      console.error('Map initialization failed:', error)
    }

    return () => {
      if (mapInstanceRef.current && mapRef.current?._leaflet_id) {
        mapInstanceRef.current.remove()
        mapInstanceRef.current = null
      }
    }
  }, [])

  // Update map when locations change
  useEffect(() => {
    if (!mapInstanceRef.current || !markerGroupRef.current) return

    // Clear existing markers and line
    markerGroupRef.current.clearLayers()
    if (lineRef.current) {
      mapInstanceRef.current.removeLayer(lineRef.current)
      lineRef.current = null
    }

    // Add start marker
    if (startLocation) {
      L.marker([startLocation.lat, startLocation.lng], {
        icon: L.icon({
          iconUrl: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMiIgaGVpZ2h0PSI0MCIgdmlld0JveD0iMCAwIDMyIDQwIj48Y2lyY2xlIGN4PSIxNiIgY3k9IjE2IiByPSIxMiIgZmlsbD0iI2Q1ODQwMCIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLXdpZHRoPSIyIi8+PHBvbHlnb24gcG9pbnRzPSIxNiwwIDE2LDQwIiBmaWxsPSIjZDU4NDAwIiBvcGFjaXR5PSIwLjMiLz48L3N2Zz4=',
          iconSize: [32, 40],
          iconAnchor: [16, 40],
        }),
      })
        .bindPopup('📍 Start: ' + startLocation.name)
        .addTo(markerGroupRef.current)
    }

    // Add end marker
    if (endLocation) {
      L.marker([endLocation.lat, endLocation.lng], {
        icon: L.icon({
          iconUrl: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMiIgaGVpZ2h0PSI0MCIgdmlld0JveD0iMCAwIDMyIDQwIj48Y2lyY2xlIGN4PSIxNiIgY3k9IjE2IiByPSIxMiIgZmlsbD0iIzE0QjhBNiIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLXdpZHRoPSIyIi8+PHBvbHlnb24gcG9pbnRzPSIxNiwwIDE2LDQwIiBmaWxsPSIjMTRCOEE2IiBvcGFjaXR5PSIwLjMiLz48L3N2Zz4=',
          iconSize: [32, 40],
          iconAnchor: [16, 40],
        }),
      })
        .bindPopup('🎯 End: ' + endLocation.name)
        .addTo(markerGroupRef.current)
    }

    // Draw line between markers
    if (startLocation && endLocation) {
      lineRef.current = L.polyline(
        [
          [startLocation.lat, startLocation.lng],
          [endLocation.lat, endLocation.lng],
        ],
        {
          color: C.accent,
          weight: 5,
          opacity: 0.9,
          dashArray: '5, 10',
        }
      ).addTo(mapInstanceRef.current)

      // Fit map to show both markers
      const group = L.featureGroup([
        L.marker([startLocation.lat, startLocation.lng]),
        L.marker([endLocation.lat, endLocation.lng]),
      ])
      mapInstanceRef.current.fitBounds(group.getBounds(), { padding: [50, 50] })

      // Calculate and display distance (using Haversine formula for rough estimate)
      const distance = calculateDistance(
        startLocation.lat,
        startLocation.lng,
        endLocation.lat,
        endLocation.lng
      )

      // Estimate walking time (average walking speed: 3 mph or ~1.4 m/s)
      const walkingMinutes = Math.round((distance / 1.4) / 60)

      setRouteInfo({
        distance: `${distance.toFixed(1)} km`,
        duration: `${walkingMinutes} min`,
        startAddress: startLocation.name,
        endAddress: endLocation.name,
      })
    }
  }, [startLocation, endLocation])

  // Calculate distance between two coordinates (Haversine formula)
  const calculateDistance = (lat1, lng1, lat2, lng2) => {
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

  const handleFindPath = () => {
    if (startLocation && endLocation) {
      console.log('Finding happy path from', startLocation.name, 'to', endLocation.name)
      // This would trigger path planning logic
    }
  }

  return (
    <div style={{ padding: '14px', display: 'flex', flexDirection: 'column', gap: 12, height: '100%', overflow: 'auto' }}>
      {/* Helper Text */}
      <div style={{
        background: C.accentPale,
        borderRadius: 12,
        padding: '12px',
        border: `1px solid ${C.accent}22`,
        fontSize: 12,
        color: C.text,
        lineHeight: 1.5,
      }}>
        💡 Choose where you're starting and where you want to go. Happy Path will help you find a route that feels easier, safer, and more welcoming.
      </div>

      {/* Location Inputs */}
      <div style={{ background: C.card, borderRadius: 12, padding: '14px', border: `1px solid ${C.border}` }}>
        <LocationInput
          label="Starting Point"
          placeholder="Search for a location..."
          onLocationSelected={setStartLocation}
        />
        <LocationInput
          label="Destination"
          placeholder="Where do you want to go?"
          onLocationSelected={setEndLocation}
        />
      </div>

      {/* Map Container */}
      <div
        ref={mapRef}
        style={{
          width: '100%',
          height: 300,
          borderRadius: 16,
          border: `1px solid ${C.border}`,
          overflow: 'hidden',
        }}
      />

      {/* Route Information */}
      {routeInfo && (
        <div style={{
          background: C.card,
          borderRadius: 12,
          padding: '12px',
          border: `1px solid ${C.border}`,
          fontSize: 13,
          color: C.text,
        }}>
          <div style={{ fontWeight: 700, marginBottom: 8 }}>
            📍 Your Happy Path
          </div>
          <div style={{ fontSize: 12, color: C.muted, marginBottom: 4 }}>
            Distance: <span style={{ fontWeight: 700, color: C.text }}>{routeInfo.distance}</span>
          </div>
          <div style={{ fontSize: 12, color: C.muted }}>
            Walking time: <span style={{ fontWeight: 700, color: C.text }}>{routeInfo.duration}</span>
          </div>
        </div>
      )}

      {/* Find My Happy Path Button */}
      <button
        onClick={handleFindPath}
        disabled={!startLocation || !endLocation}
        style={{
          width: '100%',
          padding: '12px',
          borderRadius: 12,
          background: startLocation && endLocation ? 'linear-gradient(135deg, #FF7EC8 0%, #5B95FE 100%)' : C.muted,
          color: 'white',
          border: 'none',
          fontSize: 14,
          fontWeight: 700,
          cursor: startLocation && endLocation ? 'pointer' : 'not-allowed',
          opacity: startLocation && endLocation ? 1 : 0.5,
          transition: 'all 0.2s',
        }}
      >
        🌈 Find my happy path
      </button>

      <div style={{ height: 8 }} />
    </div>
  )
}
