import App from './App'
import './PhoneMockup.css'

export default function PhoneMockup() {
  return (
    <div className="mockup-wrapper">
      <div className="mockup-container iphone-15-pro-max">
        <div className="phone-frame">
          {/* Dynamic Island */}
          <div className="phone-dynamic-island"></div>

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
