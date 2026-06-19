import App from './App'
import './PhoneMockup.css'

export default function PhoneMockup() {
  return (
    <div className="mockup-wrapper">
      <div className="mockup-container">
        <div className="phone-frame">
          {/* Notch */}
          <div className="phone-notch"></div>

          {/* Screen content */}
          <div className="phone-screen">
            <App />
          </div>

          {/* Home indicator */}
          <div className="home-indicator"></div>
        </div>
      </div>
    </div>
  )
}
