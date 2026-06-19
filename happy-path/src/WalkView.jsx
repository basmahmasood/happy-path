import { useState, useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const C = {
  bg: '#FAF8FF',
  card: '#FFFFFF',
  accent: '#FF7EC8',
  accentPale: '#FFD4E8',
  text: '#1D1D1D',
  muted: '#777777',
  border: '#EDD7F0',
  green: '#6CC24A',
}

// Generate waypoints along a path for navigation
function generateWaypoints(pathPoints) {
  return pathPoints.map((point, idx) => ({
    lat: point[0],
    lng: point[1],
    order: idx + 1,
    total: pathPoints.length,
  }))
}

export default function WalkView({ path, onClose }) {
  const mapRef = useRef(null)
  const mapInstanceRef = useRef(null)
  const routeLineRef = useRef(null)
  const userMarkerRef = useRef(null)
  const [walkStarted, setWalkStarted] = useState(false)
  const [currentWaypoint, setCurrentWaypoint] = useState(0)
  const [userLocation, setUserLocation] = useState(null)
  const [waypoints, setWaypoints] = useState([])

  // Initialize map
  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return

    const map = L.map(mapRef.current).setView([path.points[0][0], path.points[0][1]], 15)
    mapInstanceRef.current = map

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
    }).addTo(map)

    // Draw the full path
    routeLineRef.current = L.polyline(path.points, {
      color: path.color,
      weight: 10,
      opacity: 0.95,
      dashArray: '10, 6',
    }).addTo(map)

    // Add start marker
    L.marker([path.points[0][0], path.points[0][1]], {
      icon: L.icon({
        iconUrl: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMiIgaGVpZ2h0PSI0MCIgdmlld0JveD0iMCAwIDMyIDQwIj48Y2lyY2xlIGN4PSIxNiIgY3k9IjE2IiByPSIxMiIgZmlsbD0iIzZDQzI0QSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLXdpZHRoPSIyIi8+PHBvbHlnb24gcG9pbnRzPSIxNiwwIDE2LDQwIiBmaWxsPSIjNkNDMjRBIiBvcGFjaXR5PSIwLjMiLz48L3N2Zz4=',
        iconSize: [32, 40],
        iconAnchor: [16, 40],
      }),
    })
      .bindPopup('🚀 Start')
      .addTo(map)

    // Add end marker
    L.marker([path.points[path.points.length - 1][0], path.points[path.points.length - 1][1]], {
      icon: L.icon({
        iconUrl: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMiIgaGVpZ2h0PSI0MCIgdmlld0JveD0iMCAwIDMyIDQwIj48Y2lyY2xlIGN4PSIxNiIgY3k9IjE2IiByPSIxMiIgZmlsbD0iIzFFQThFNiIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLXdpZHRoPSIyIi8+PHBvbHlnb24gcG9pbnRzPSIxNiwwIDE2LDQwIiBmaWxsPSIjMUVBOEU2IiBvcGFjaXR5PSIwLjMiLz48L3N2Zz4=',
        iconSize: [32, 40],
        iconAnchor: [16, 40],
      }),
    })
      .bindPopup('🎉 Finish')
      .addTo(map)

    const wp = generateWaypoints(path.points)
    setWaypoints(wp)

    // Set initial user location at start
    setUserLocation(path.points[0])

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
        mapInstanceRef.current = null
      }
    }
  }, [path])

  // Simulate walk progress
  useEffect(() => {
    if (!walkStarted || !waypoints.length) return

    const interval = setInterval(() => {
      setCurrentWaypoint((prev) => {
        if (prev < waypoints.length - 1) {
          const nextPoint = path.points[prev + 1]
          setUserLocation(nextPoint)

          // Update user marker
          if (userMarkerRef.current && mapInstanceRef.current) {
            userMarkerRef.current.setLatLng([nextPoint[0], nextPoint[1]])
            mapInstanceRef.current.panTo([nextPoint[0], nextPoint[1]])
          }

          return prev + 1
        }
        return prev
      })
    }, 2000)

    return () => clearInterval(interval)
  }, [walkStarted, waypoints, path.points])

  const handleBeginWalk = () => {
    setWalkStarted(true)

    // Add user location marker
    if (mapInstanceRef.current) {
      userMarkerRef.current = L.marker([path.points[0][0], path.points[0][1]], {
        icon: L.icon({
          iconUrl: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNiIgaGVpZ2h0PSIyNiIgdmlld0JveD0iMCAwIDI2IDI2IiBmaWxsPSJub25lIj48Y2lyY2xlIGN4PSIxMyIgY3k9IjEzIiByPSIxMiIgZmlsbD0iIzVCOTVGRSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLXdpZHRoPSIyIi8+PC9zdmc+',
          iconSize: [26, 26],
          iconAnchor: [13, 13],
        }),
      }).addTo(mapInstanceRef.current)
    }
  }

  const handleEndWalk = () => {
    setWalkStarted(false)
    setCurrentWaypoint(0)
    if (userMarkerRef.current && mapInstanceRef.current) {
      mapInstanceRef.current.removeLayer(userMarkerRef.current)
      userMarkerRef.current = null
    }
  }

  const walkProgress = waypoints.length > 0 ? (currentWaypoint / (waypoints.length - 1)) * 100 : 0
  const nextWaypoint = waypoints[currentWaypoint + 1] || waypoints[waypoints.length - 1]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', width: '100%', background: C.bg, position: 'relative' }}>
      {/* Map */}
      <div
        ref={mapRef}
        style={{
          flex: 1,
          width: '100%',
          minHeight: 300,
          position: 'relative',
        }}
      />

      {/* Walk Info Panel */}
      <div
        style={{
          background: C.card,
          borderTop: `1px solid ${C.border}`,
          padding: '16px',
          maxHeight: walkStarted ? 280 : 240,
          overflow: 'auto',
        }}
      >
        {!walkStarted ? (
          <div>
            <button
              onClick={() => onClose()}
              style={{
                background: 'none',
                border: 'none',
                fontSize: 18,
                color: C.muted,
                cursor: 'pointer',
                marginBottom: 12,
              }}
            >
              ← Back
            </button>

            <div style={{ fontSize: 16, fontWeight: 700, color: C.text, marginBottom: 8 }}>
              {path.name}
            </div>

            <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
              <div
                style={{
                  background: C.accentPale,
                  borderRadius: 8,
                  padding: '8px 12px',
                  fontSize: 12,
                  color: C.text,
                  fontWeight: 600,
                }}
              >
                ⏱️ {path.duration}
              </div>
              <div
                style={{
                  background: C.accentPale,
                  borderRadius: 8,
                  padding: '8px 12px',
                  fontSize: 12,
                  color: C.text,
                  fontWeight: 600,
                }}
              >
                📍 {path.distance}
              </div>
            </div>

            <button
              onClick={handleBeginWalk}
              style={{
                width: '100%',
                padding: '12px',
                background: `linear-gradient(135deg, ${path.color} 0%, rgba(${parseInt(path.color.slice(1, 3), 16)}, ${parseInt(path.color.slice(3, 5), 16)}, ${parseInt(path.color.slice(5, 7), 16)}, 0.8) 100%)`,
                color: 'white',
                border: 'none',
                borderRadius: 12,
                fontSize: 14,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              🚀 Begin Walk
            </button>
          </div>
        ) : (
          <div>
            {/* Progress Bar */}
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: C.muted, marginBottom: 8 }}>
                ROUTE PROGRESS
              </div>
              <div style={{
                background: C.bg,
                borderRadius: 12,
                height: 8,
                overflow: 'hidden',
              }}>
                <div
                  style={{
                    background: path.color,
                    height: '100%',
                    width: `${walkProgress}%`,
                    transition: 'width 0.3s ease',
                  }}
                />
              </div>
              <div style={{ fontSize: 11, color: C.muted, marginTop: 6, textAlign: 'right' }}>
                {Math.round(walkProgress)}% complete
              </div>
            </div>

            {/* Navigation Info */}
            <div style={{
              background: C.accentPale,
              borderRadius: 12,
              padding: '12px',
              marginBottom: 16,
              border: `1px solid ${C.accent}`,
            }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: C.text, marginBottom: 4 }}>
                🧭 Continuing on path
              </div>
              <div style={{ fontSize: 12, color: C.muted }}>
                {waypoints.length - currentWaypoint - 1} waypoint{waypoints.length - currentWaypoint - 1 !== 1 ? 's' : ''} remaining
              </div>
            </div>

            {/* Status */}
            <div style={{
              background: C.bg,
              borderRadius: 12,
              padding: '12px',
              marginBottom: 12,
              border: `1px solid ${C.border}`,
            }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: C.text, marginBottom: 8 }}>
                📍 Current Location
              </div>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontSize: 11,
                color: C.muted,
              }}>
                <div style={{
                  width: 12,
                  height: 12,
                  borderRadius: '50%',
                  background: '#5B95FE',
                  boxShadow: '0 0 8px rgba(91, 149, 254, 0.5)',
                }}
                />
                <span>Moving along your happy path</span>
              </div>
            </div>

            {/* End Button */}
            <button
              onClick={handleEndWalk}
              style={{
                width: '100%',
                padding: '12px',
                background: C.bg,
                color: C.accent,
                border: `1.5px solid ${C.accent}`,
                borderRadius: 12,
                fontSize: 13,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Stop Walk
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
