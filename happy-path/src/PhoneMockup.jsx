import { useState } from 'react'
import App from './App'
import './PhoneMockup.css'

const DEVICES = {
  'iphone-se': { name: 'iPhone SE', width: 375, height: 667, hasNotch: false },
  'iphone-13-mini': { name: 'iPhone 13 Mini', width: 375, height: 812, hasNotch: true },
  'iphone-12': { name: 'iPhone 12', width: 390, height: 844, hasNotch: true },
  'iphone-14': { name: 'iPhone 14', width: 390, height: 844, hasNotch: true },
  'iphone-15-pro': { name: 'iPhone 15 Pro', width: 393, height: 852, hasNotch: true },
  'iphone-15-pro-max': { name: 'iPhone 15 Pro Max', width: 430, height: 932, hasNotch: true },
  'samsung-s24': { name: 'Samsung S24', width: 360, height: 800, hasNotch: true },
  'ipad-mini': { name: 'iPad Mini', width: 768, height: 1024, hasNotch: false },
}

export default function PhoneMockup() {
  const [selectedDevice, setSelectedDevice] = useState('iphone-15-pro-max')
  const device = DEVICES[selectedDevice]

  return (
    <div className="mockup-wrapper">
      <div className="mockup-controls">
        <div className="device-selector">
          <label>Device: </label>
          <select
            value={selectedDevice}
            onChange={(e) => setSelectedDevice(e.target.value)}
            className="device-select"
          >
            {Object.entries(DEVICES).map(([key, value]) => (
              <option key={key} value={key}>
                {value.name} ({value.width}×{value.height})
              </option>
            ))}
          </select>
        </div>
        <div className="device-info">
          {device.name} • {device.width}×{device.height}px
        </div>
      </div>

      <div className="mockup-container" style={{ '--device-width': `${device.width}px`, '--device-height': `${device.height}px` }}>
        <div className="mockup-phone-frame" style={{ width: `${device.width}px`, height: `${device.height}px` }}>
          {/* Dynamic Island / Notch */}
          {device.hasNotch && <div className="mockup-dynamic-island"></div>}

          {/* Screen content */}
          <div className="mockup-phone-screen">
            <App />
          </div>

          {/* Home indicator */}
          <div className="home-indicator"></div>
        </div>
      </div>
    </div>
  )
}
