import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import PhoneMockup from './PhoneMockup.jsx'
import 'leaflet/dist/leaflet.css'
import './App.css'

const params = new URLSearchParams(window.location.search)
const showMockup = params.get('mockup') === 'true'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {showMockup ? <PhoneMockup /> : <App />}
  </React.StrictMode>
)
