import { useState, useRef } from 'react'
import { colors, spacing, typography } from './styles/designTokens'

// Import icon assets for onboarding screens
import homeIcon from '../hp_assets/icons/home.svg'
import neighborIcon from '../hp_assets/icons/neighbors.svg'
import mapIcon from '../hp_assets/icons/map.svg'
import locationIcon from '../hp_assets/icons/destination.svg'
import bellIcon from '../hp_assets/icons/Link.svg'

// Import background images
import farmersMarketBg from '../hp_assets/Sunrise Famers market loop.jpg'
import eventsBg from '../hp_assets/events.jpg'
import downtownLightsBg from '../hp_assets/Downtown Lights Evening Stroll.jpg'
import muralHuntBg from '../hp_assets/Mural Hunt .jpg'

// Import transition GIF
import transitionGif from '../hp_assets/gif.gif'

// Import avatar images
import avatar2 from '../hp_assets/profiles/profile picture 2.svg'
import avatar3 from '../hp_assets/profiles/profile picture 3.svg'
import avatar4 from '../hp_assets/profiles/profile picture 4.svg'
import avatar5 from '../hp_assets/profiles/profile picture 5.svg'
import avatar7 from '../hp_assets/profiles/profile picture 7.svg'
import avatar8 from '../hp_assets/profiles/profile picture 8.svg'
import avatar9 from '../hp_assets/profiles/profile picture 9.svg'
import avatar11 from '../hp_assets/profiles/profile picture 11.svg'
import avatar12 from '../hp_assets/profiles/profile picture 12.svg'

const C = {
  bg: colors.lightGray,
  card: colors.white,
  accent: colors.primary,
  text: colors.darkText,
  muted: colors.lightText,
  border: colors.border,
}

const avatars = [
  { id: 2, src: avatar2, name: 'Avatar 2' },
  { id: 3, src: avatar3, name: 'Avatar 3' },
  { id: 4, src: avatar4, name: 'Avatar 4' },
  { id: 5, src: avatar5, name: 'Avatar 5' },
  { id: 7, src: avatar7, name: 'Avatar 7' },
  { id: 8, src: avatar8, name: 'Avatar 8' },
  { id: 9, src: avatar9, name: 'Avatar 9' },
  { id: 11, src: avatar11, name: 'Avatar 11' },
  { id: 12, src: avatar12, name: 'Avatar 12' },
]

// Screen progress indicator
function WalkingPathIndicator({ currentScreen, totalScreens }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, marginTop: 24 }}>
      {/* Screen indicator dots */}
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
        {Array.from({ length: totalScreens }).map((_, i) => (
          <div
            key={i}
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: i === currentScreen ? C.accent : C.border,
              transition: 'background 0.3s ease',
            }}
          />
        ))}
      </div>
    </div>
  )
}

// Welcome Screen
function WelcomeScreen({ onNext }) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', height: '100%', padding: `${spacing.xl}px ${spacing.lg}px ${spacing.lg}px ${spacing.lg}px`, gap: spacing.xl,
      backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url('${farmersMarketBg}')`,
      backgroundSize: 'cover', backgroundPosition: 'center', backgroundAttachment: 'scroll', backgroundClip: 'border-box'
    }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: spacing.xl }}>
        <div style={{ textAlign: 'center' }}>
          <h1 style={{ fontSize: 28, fontWeight: 800, color: 'white', marginBottom: spacing.md }}>
            Walk with Confidence
          </h1>
          <p style={{ fontSize: 14, color: 'rgba(255, 255, 255, 0.9)', lineHeight: 1.6, maxWidth: 320, margin: '0 auto' }}>
            Discover safe, personalized walking routes for every mood and pace.
          </p>
        </div>
      </div>

      <button
        onClick={onNext}
        style={{
          width: '100%',
          padding: `${spacing.lg}px`,
          background: C.accent,
          color: 'white',
          border: 'none',
          borderRadius: 20,
          fontSize: 16,
          fontWeight: 700,
          cursor: 'pointer',
          transition: 'all 0.2s',
          marginTop: 'auto',
        }}
        onMouseEnter={(e) => e.currentTarget.style.opacity = '0.9'}
        onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}
      >
        Continue
      </button>
    </div>
  )
}

// Discover Screen
function DiscoverScreen({ onNext }) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', height: '100%', padding: `${spacing.xl}px ${spacing.lg}px ${spacing.lg}px ${spacing.lg}px`, gap: spacing.xl,
      backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url('${eventsBg}')`,
      backgroundSize: 'cover', backgroundPosition: 'center', backgroundAttachment: 'scroll'
    }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: spacing.xl }}>
        <div style={{ textAlign: 'center' }}>
          <h1 style={{ fontSize: 28, fontWeight: 800, color: 'white', marginBottom: spacing.md }}>
            Discover Along the Way
          </h1>
          <p style={{ fontSize: 14, color: 'rgba(255, 255, 255, 0.9)', lineHeight: 1.6, maxWidth: 320, margin: '0 auto' }}>
            Find local cafés, events and hidden gems.
          </p>
        </div>
      </div>

      <button
        onClick={onNext}
        style={{
          width: '100%',
          padding: `${spacing.lg}px`,
          background: C.accent,
          color: 'white',
          border: 'none',
          borderRadius: 20,
          fontSize: 16,
          fontWeight: 700,
          cursor: 'pointer',
          transition: 'all 0.2s',
          marginTop: 'auto',
        }}
        onMouseEnter={(e) => e.currentTarget.style.opacity = '0.9'}
        onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}
      >
        Continue
      </button>
    </div>
  )
}

// Community & Safety Screen
function CommunityScreen({ onNext }) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', height: '100%', padding: `${spacing.xl}px ${spacing.lg}px ${spacing.lg}px ${spacing.lg}px`, gap: spacing.xl,
      backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url('${downtownLightsBg}')`,
      backgroundSize: 'cover', backgroundPosition: 'center', backgroundAttachment: 'scroll'
    }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: spacing.xl }}>
        <div style={{ textAlign: 'center' }}>
          <h1 style={{ fontSize: 28, fontWeight: 800, color: 'white', marginBottom: spacing.md }}>
            Feel Comfortable Walking
          </h1>
          <p style={{ fontSize: 14, color: 'rgba(255, 255, 255, 0.9)', lineHeight: 1.6, maxWidth: 320, margin: '0 auto' }}>
            Join community walks and get personalized safety features.
          </p>
        </div>
      </div>

      <button
        onClick={onNext}
        style={{
          width: '100%',
          padding: `${spacing.lg}px`,
          background: C.accent,
          color: 'white',
          border: 'none',
          borderRadius: 20,
          fontSize: 16,
          fontWeight: 700,
          cursor: 'pointer',
          transition: 'all 0.2s',
          marginTop: 'auto',
        }}
        onMouseEnter={(e) => e.currentTarget.style.opacity = '0.9'}
        onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}
      >
        Continue
      </button>
    </div>
  )
}

// Avatar & Name Screen
function AvatarScreen({ onNext, onAvatarSelect, onNameChange, selectedAvatar, userName }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: `80px ${spacing.lg}px ${spacing.xl}px`, gap: spacing.lg, overflow: 'auto', background: C.bg }}>
      <div>
        <h1 style={{ fontSize: 28, fontWeight: 800, color: C.text, marginBottom: spacing.md, textAlign: 'center' }}>
          Let's Get to Know You
        </h1>
        <p style={{ fontSize: 13, color: C.muted, textAlign: 'center', lineHeight: 1.5 }}>
          Pick an avatar and choose your name.
        </p>
      </div>

      {/* Avatar Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: spacing.md,
        marginBottom: spacing.lg,
      }}>
        {avatars.map((avatar) => (
          <button
            key={avatar.id}
            onClick={() => onAvatarSelect(avatar)}
            style={{
              width: '100%',
              aspectRatio: '1',
              borderRadius: 16,
              border: `3px solid ${selectedAvatar?.id === avatar.id ? C.accent : C.border}`,
              background: C.card,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 0,
              transition: 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
              boxShadow: selectedAvatar?.id === avatar.id ? `0 8px 24px ${C.accent}50` : '0 2px 8px rgba(0,0,0,0.08)',
              transform: 'scale(1)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'scale(1.08)'
              if (selectedAvatar?.id !== avatar.id) {
                e.currentTarget.style.borderColor = C.muted
                e.currentTarget.style.boxShadow = '0 6px 16px rgba(0,0,0,0.12)'
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'scale(1)'
              if (selectedAvatar?.id !== avatar.id) {
                e.currentTarget.style.borderColor = C.border
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.08)'
              }
            }}
            onMouseDown={(e) => {
              e.currentTarget.style.transform = 'scale(0.95)'
            }}
            onMouseUp={(e) => {
              e.currentTarget.style.transform = 'scale(1.08)'
            }}
          >
            <img src={avatar.src} alt={avatar.name} style={{ width: '80%', height: '80%', objectFit: 'contain', transition: 'transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)' }} />
          </button>
        ))}
      </div>

      {/* Name Input */}
      <div>
        <label style={{ fontSize: 12, fontWeight: 700, color: C.text, display: 'block', marginBottom: spacing.sm }}>
          Your Name
        </label>
        <input
          type="text"
          placeholder="What should we call you?"
          value={userName}
          onChange={(e) => onNameChange(e.target.value)}
          style={{
            width: '100%',
            padding: `${spacing.lg}px`,
            borderRadius: 12,
            border: `1px solid ${C.border}`,
            background: C.card,
            fontSize: 14,
            color: C.text,
            boxSizing: 'border-box',
            fontFamily: 'Plus Jakarta Sans, -apple-system, BlinkMacSystemFont, sans-serif',
            transition: 'border-color 0.2s',
          }}
          onFocus={(e) => e.currentTarget.style.borderColor = C.accent}
          onBlur={(e) => e.currentTarget.style.borderColor = C.border}
        />
        <p style={{ fontSize: 12, color: C.muted, marginTop: spacing.sm }}>
          This is how you'll appear during community walks.
        </p>
      </div>

      <button
        onClick={onNext}
        disabled={!selectedAvatar || !userName.trim()}
        style={{
          width: '100%',
          padding: `${spacing.lg}px`,
          background: selectedAvatar && userName.trim() ? C.accent : C.muted,
          color: 'white',
          border: 'none',
          borderRadius: 20,
          fontSize: 16,
          fontWeight: 700,
          cursor: selectedAvatar && userName.trim() ? 'pointer' : 'not-allowed',
          opacity: selectedAvatar && userName.trim() ? 1 : 0.5,
          transition: 'all 0.2s',
          marginTop: 'auto',
        }}
        onMouseEnter={(e) => {
          if (selectedAvatar && userName.trim()) {
            e.currentTarget.style.opacity = '0.9'
          }
        }}
        onMouseLeave={(e) => {
          if (selectedAvatar && userName.trim()) {
            e.currentTarget.style.opacity = '1'
          }
        }}
      >
        Continue
      </button>
    </div>
  )
}

// Location Permission Screen
function LocationScreen({ onNext, onSkip }) {
  const handleAllow = () => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        () => {
          localStorage.setItem('locationPermissionGranted', 'true')
          onNext()
        },
        () => {
          onNext()
        }
      )
    } else {
      onNext()
    }
  }

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', height: '100%', padding: `${spacing.xl}px ${spacing.lg}px ${spacing.lg}px ${spacing.lg}px`, gap: spacing.xl,
      backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url('${muralHuntBg}')`,
      backgroundSize: 'cover', backgroundPosition: 'center', backgroundAttachment: 'scroll'
    }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: spacing.xl }}>
        <div style={{ textAlign: 'center' }}>
          <h1 style={{ fontSize: 28, fontWeight: 800, color: 'white', marginBottom: spacing.md }}>
            Enable Location
          </h1>
          <p style={{ fontSize: 14, color: 'rgba(255, 255, 255, 0.9)', lineHeight: 1.6, maxWidth: 320, margin: '0 auto' }}>
            We'll use your location to find nearby safe routes for you.
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: spacing.md }}>
        <button
          onClick={handleAllow}
          style={{
            width: '100%',
            padding: `${spacing.lg}px`,
            background: C.accent,
            color: 'white',
            border: 'none',
            borderRadius: 20,
            fontSize: 16,
            fontWeight: 700,
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
          onMouseEnter={(e) => e.currentTarget.style.opacity = '0.9'}
          onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}
        >
          Allow Location
        </button>
        <button
          onClick={onSkip}
          style={{
            width: '100%',
            padding: `${spacing.lg}px`,
            background: 'transparent',
            color: 'white',
            border: `2px solid rgba(255, 255, 255, 0.5)`,
            borderRadius: 20,
            fontSize: 16,
            fontWeight: 700,
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
          onMouseEnter={(e) => e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.8)'}
          onMouseLeave={(e) => e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.5)'}
        >
          Maybe Later
        </button>
      </div>
    </div>
  )
}

// Notifications Screen
function NotificationsScreen({ onNext }) {
  const handleEnable = () => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().finally(() => onNext())
    } else {
      onNext()
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: `${spacing.xl}px ${spacing.lg}px ${spacing.lg}px ${spacing.lg}px`, gap: spacing.xl, backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url('${eventsBg}')`, backgroundSize: 'cover', backgroundPosition: 'center', backgroundAttachment: 'scroll' }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: spacing.xl }}>
        <div style={{ textAlign: 'center' }}>
          <h1 style={{ fontSize: 28, fontWeight: 800, color: 'white', marginBottom: spacing.md }}>
            Stay in the Loop
          </h1>
          <p style={{ fontSize: 14, color: 'rgba(255, 255, 255, 0.9)', lineHeight: 1.6 }}>
            Get reminders about community walks and local events.
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: spacing.md }}>
        <button
          onClick={handleEnable}
          style={{
            width: '100%',
            padding: `${spacing.lg}px`,
            background: C.accent,
            color: 'white',
            border: 'none',
            borderRadius: 20,
            fontSize: 16,
            fontWeight: 700,
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
          onMouseEnter={(e) => e.currentTarget.style.opacity = '0.9'}
          onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}
        >
          Enable Notifications
        </button>
        <button
          onClick={onNext}
          style={{
            width: '100%',
            padding: `${spacing.lg}px`,
            background: 'transparent',
            color: 'white',
            border: `2px solid rgba(255, 255, 255, 0.5)`,
            borderRadius: 20,
            fontSize: 16,
            fontWeight: 700,
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
          onMouseEnter={(e) => e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.8)'}
          onMouseLeave={(e) => e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.5)'}
        >
          Skip
        </button>
      </div>
    </div>
  )
}

// Transition Screen with GIF
function TransitionScreen({ onComplete }) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      padding: 0,
      gap: 0,
      background: 'white',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
      overflow: 'hidden'
    }}>
      <style>{`
        @keyframes nudge {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
        .nudge-button {
          animation: nudge 2s ease-in-out infinite;
        }
      `}</style>

      <img src={transitionGif} alt="Welcome" style={{ width: '100%', height: '100%', objectFit: 'cover', position: 'absolute', top: 0, left: 0 }} />

      <div style={{
        position: 'absolute',
        bottom: 120,
        left: spacing.lg,
        right: spacing.lg,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        gap: spacing.md,
        zIndex: 11,
        pointerEvents: 'none'
      }}>
        <div style={{ textAlign: 'center', maxWidth: 280 }}>
          <h1 style={{ fontSize: 28, fontWeight: 800, color: C.text, marginBottom: spacing.sm }}>
            Welcome to Stroll
          </h1>
          <p style={{ fontSize: 14, color: C.text, lineHeight: 1.6, margin: 0 }}>
            You're all set! Let's start exploring safe, personalized walks.
          </p>
        </div>
      </div>

      <button
        onClick={onComplete}
        className="nudge-button"
        style={{
          position: 'absolute',
          bottom: spacing.lg,
          left: spacing.lg,
          right: spacing.lg,
          padding: `${spacing.lg}px`,
          background: C.accent,
          color: 'white',
          border: 'none',
          borderRadius: 20,
          fontSize: 16,
          fontWeight: 700,
          cursor: 'pointer',
          transition: 'all 0.2s',
          zIndex: 10,
          pointerEvents: 'all'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.opacity = '0.9'
          e.currentTarget.classList.remove('nudge-button')
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.opacity = '1'
          e.currentTarget.classList.add('nudge-button')
        }}
      >
        Let's Go
      </button>
    </div>
  )
}

// Main Onboarding Component
export default function Onboarding({ onComplete }) {
  const [currentScreen, setCurrentScreen] = useState(0)
  const [selectedAvatar, setSelectedAvatar] = useState(null)
  const [userName, setUserName] = useState('')
  const containerRef = useRef(null)
  const [touchStart, setTouchStart] = useState(0)

  const screens = [
    { component: WelcomeScreen },
    { component: DiscoverScreen },
    { component: CommunityScreen },
    { component: AvatarScreen },
    { component: LocationScreen },
    { component: NotificationsScreen },
    { component: TransitionScreen },
  ]

  const handleNext = () => {
    if (currentScreen < screens.length - 1) {
      setCurrentScreen(currentScreen + 1)
    } else {
      completeOnboarding()
    }
  }

  const handleSkip = () => {
    setCurrentScreen(currentScreen + 1)
  }

  const completeOnboarding = () => {
    if (selectedAvatar) {
      localStorage.setItem('userAvatar', JSON.stringify(selectedAvatar))
      localStorage.setItem('userName', userName)
    }
    localStorage.setItem('hp_onboarded', 'true')
    onComplete()
  }

  const handleTouchStart = (e) => {
    setTouchStart(e.touches[0].clientX)
  }

  const handleTouchEnd = (e) => {
    const touchEnd = e.changedTouches[0].clientX
    if (touchStart - touchEnd > 50 && currentScreen < screens.length - 1) {
      setCurrentScreen(currentScreen + 1)
    } else if (touchEnd - touchStart > 50 && currentScreen > 0) {
      setCurrentScreen(currentScreen - 1)
    }
  }

  const CurrentComponent = screens[currentScreen].component

  return (
    <div
      ref={containerRef}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: 'transparent',
        overflow: 'hidden',
        zIndex: 1000,
        margin: 0,
        padding: 0,
      }}
    >
      {/* Content Area - Full Screen */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', position: 'relative' }}>
        <CurrentComponent
          onNext={handleNext}
          onSkip={handleSkip}
          onComplete={completeOnboarding}
          onAvatarSelect={setSelectedAvatar}
          onNameChange={setUserName}
          selectedAvatar={selectedAvatar}
          userName={userName}
        />

        {/* Progress Indicator - Absolute positioned on top */}
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, padding: `${spacing.md}px ${spacing.lg}px`, background: 'transparent', zIndex: 10 }}>
          <WalkingPathIndicator currentScreen={currentScreen} totalScreens={screens.length} />
        </div>
      </div>
    </div>
  )
}
