import { useState, useEffect, useRef } from 'react'

// Google Maps API key from environment variable
const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY

// Design tokens matching the Happy Path theme
const C = {
  bg: '#F2ECD8',
  card: '#FFFDF7',
  accent: '#d58400',
  accentPale: '#FFF0CC',
  text: '#2C1810',
  muted: '#7A6A58',
  border: '#E5D9C8',
  teal: '#14B8A6',
}

// Load Google Maps API dynamically
let googleMapsPromise = null

function loadGoogleMapsAPI() {
  if (!GOOGLE_MAPS_API_KEY || GOOGLE_MAPS_API_KEY === 'PASTE_YOUR_GOOGLE_API_KEY_HERE') {
    console.warn('Google Maps API key not configured. Please update .env file.')
    return Promise.reject(new Error('Google Maps API key not configured'))
  }

  if (googleMapsPromise) {
    return googleMapsPromise
  }

  googleMapsPromise = new Promise((resolve, reject) => {
    if (window.google && window.google.maps) {
      resolve(window.google.maps)
      return
    }

    const script = document.createElement('script')
    script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}&libraries=places,directions`
    script.async = true
    script.defer = true
    script.onerror = () => reject(new Error('Failed to load Google Maps API'))
    script.onload = () => {
      if (window.google && window.google.maps) {
        resolve(window.google.maps)
      } else {
        reject(new Error('Google Maps API not available'))
      }
    }
    document.head.appendChild(script)
  })

  return googleMapsPromise
}

// Autocomplete input component for location selection
function LocationInput({ placeholder, onLocationSelected, label }) {
  const inputRef = useRef(null)
  const autocompleteRef = useRef(null)

  useEffect(() => {
    const initAutocomplete = async () => {
      try {
        const maps = await loadGoogleMapsAPI()
        if (inputRef.current && maps) {
          // Create autocomplete instance for this input
          autocompleteRef.current = new maps.places.Autocomplete(inputRef.current, {
            // Restrict results to San Jose area
            bounds: new maps.LatLngBounds(
              new maps.LatLng(37.2, -121.95),
              new maps.LatLng(37.4, -121.75)
            ),
            types: ['geocode'],
          })

          // Listen for place selection
          autocompleteRef.current.addListener('place_changed', () => {
            const place = autocompleteRef.current.getPlace()
            if (place.geometry) {
              onLocationSelected({
                name: place.formatted_address,
                lat: place.geometry.location.lat(),
                lng: place.geometry.location.lng(),
              })
            }
          })
        }
      } catch (error) {
        console.warn('Autocomplete not available:', error.message)
      }
    }

    initAutocomplete()
  }, [onLocationSelected])

  return (
    <div style={{ marginBottom: 12 }}>
      <label style={{ fontSize: 12, fontWeight: 700, color: C.text, marginBottom: 6, display: 'block' }}>
        {label}
      </label>
      <input
        ref={inputRef}
        type="text"
        placeholder={placeholder}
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
    </div>
  )
}

// Main Google Map component
export default function GoogleMapView() {
  const mapRef = useRef(null)
  const mapInstanceRef = useRef(null)
  const directionsServiceRef = useRef(null)
  const directionsRendererRef = useRef(null)

  const [startLocation, setStartLocation] = useState(null)
  const [endLocation, setEndLocation] = useState(null)
  const [apiError, setApiError] = useState(null)
  const [routeInfo, setRouteInfo] = useState(null)

  // Initialize the map when component mounts
  useEffect(() => {
    const initMap = async () => {
      try {
        const maps = await loadGoogleMapsAPI()

        if (mapRef.current) {
          // Create the map centered on San Jose, California
          mapInstanceRef.current = new maps.Map(mapRef.current, {
            center: { lat: 37.3382, lng: -121.8863 },
            zoom: 13,
            mapTypeControl: true,
            zoomControl: true,
            streetViewControl: false,
            styles: [
              {
                featureType: 'poi',
                elementType: 'labels',
                stylers: [{ visibility: 'off' }],
              },
            ],
          })

          // Initialize directions service and renderer
          directionsServiceRef.current = new maps.DirectionsService()
          directionsRendererRef.current = new maps.DirectionsRenderer({
            map: mapInstanceRef.current,
            polylineOptions: {
              strokeColor: C.accent,
              strokeWeight: 5,
              strokeOpacity: 0.9,
            },
            suppressMarkers: false,
          })
        }
      } catch (error) {
        setApiError(error.message)
        console.error('Map initialization error:', error)
      }
    }

    initMap()
  }, [])

  // When both locations are selected, show the route
  useEffect(() => {
    if (startLocation && endLocation && directionsServiceRef.current && directionsRendererRef.current) {
      const request = {
        origin: { lat: startLocation.lat, lng: startLocation.lng },
        destination: { lat: endLocation.lat, lng: endLocation.lng },
        travelMode: 'WALKING', // Use walking mode for the happy path
      }

      directionsServiceRef.current.route(request, (result, status) => {
        if (status === 'OK') {
          directionsRendererRef.current.setDirections(result)

          // Extract route information for display
          const route = result.routes[0]
          const leg = route.legs[0]
          setRouteInfo({
            distance: leg.distance.text,
            duration: leg.duration.text,
            startAddress: leg.start_address,
            endAddress: leg.end_address,
          })
        } else {
          console.error('Directions request failed:', status)
          setRouteInfo(null)
        }
      })
    }
  }, [startLocation, endLocation])

  const handleFindPath = () => {
    if (startLocation && endLocation) {
      // This is where you would trigger the actual path planning
      console.log('Finding happy path from', startLocation.name, 'to', endLocation.name)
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

      {/* Error Message */}
      {apiError && (
        <div style={{
          background: '#fee2e2',
          borderRadius: 12,
          padding: '12px',
          border: '1px solid #fca5a5',
          fontSize: 12,
          color: '#991b1b',
        }}>
          ⚠️ {apiError}
        </div>
      )}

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
            Time: <span style={{ fontWeight: 700, color: C.text }}>{routeInfo.duration}</span>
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
          background: startLocation && endLocation ? C.accent : C.muted,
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
