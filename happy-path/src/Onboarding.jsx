import { useState, useRef, useEffect } from 'react'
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

// Import transition GIF
import transitionGif from '../hp_assets/gif.gif'

import { AVATARS } from './data/avatars'

const C = {
  bg: colors.lightGray,
  card: colors.white,
  accent: colors.primary,
  text: colors.darkText,
  muted: colors.lightText,
  border: colors.border,
}

const avatars = AVATARS // same characters as the rest of the app, white boxes removed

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

// Splash: the Stroll logo (four of the characters) hops in, then the wordmark, then the intro fades in.
// Tap to skip. Reduced motion shows it still, briefly.
const LOGO_CREW = [9, 2, 3, 4] // pink square, purple ghost, blue triangle, yellow circle, as in the logo
function Splash({ onDone }) {
  const [leaving, setLeaving] = useState(false)
  useEffect(() => {
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const t1 = setTimeout(() => setLeaving(true), still ? 900 : 2300)
    const t2 = setTimeout(onDone, still ? 1100 : 2750)
    return () => { clearTimeout(t1); clearTimeout(t2) }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const crew = LOGO_CREW.map((id) => AVATARS.find((a) => a.id === id)).filter(Boolean)
  return (
    <div onClick={onDone} role="img" aria-label="Stroll"
      style={{ position: 'absolute', inset: 0, zIndex: 20, background: 'var(--bg)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: leaving ? 0 : 1, transition: 'opacity .45s ease', cursor: 'pointer' }}>
      <style>{`
        @keyframes hpCrewIn { 0% { opacity: 0; transform: translateY(26px) scale(.6) } 60% { opacity: 1; transform: translateY(-8px) scale(1.06) } 100% { opacity: 1; transform: none } }
        @keyframes hpCrewBob { 0%, 100% { transform: none } 50% { transform: translateY(-4px) } }
        @keyframes hpWordIn { from { opacity: 0; transform: translateY(10px) } to { opacity: 1; transform: none } }
        @media (prefers-reduced-motion: reduce) { .hp-crew, .hp-crew img, .hp-word { animation: none !important; opacity: 1 !important } }
      `}</style>
      <div style={{ display: 'flex', alignItems: 'flex-end' }}>
        {crew.map((a, i) => (
          <span key={a.id} className="hp-crew" style={{ display: 'block', marginLeft: i ? -14 : 0, opacity: 0, animation: `hpCrewIn .55s cubic-bezier(.2,.9,.25,1.2) ${0.12 + i * 0.13}s forwards` }}>
            <img src={a.src} alt="" style={{ display: 'block', height: 76 - i * 4, width: 'auto', animation: `hpCrewBob 1.4s ease-in-out ${1 + i * 0.15}s infinite` }} />
          </span>
        ))}
      </div>
      <div className="hp-word" style={{ marginTop: 18, fontSize: 44, fontWeight: 800, letterSpacing: -1.2, color: 'var(--label)', opacity: 0, animation: 'hpWordIn .5s ease-out .8s forwards' }}>Stroll</div>
      <div className="hp-word" style={{ marginTop: 4, fontSize: 17, color: 'var(--label-2)', opacity: 0, animation: 'hpWordIn .5s ease-out 1.05s forwards' }}>Walk your city, together.</div>
    </div>
  )
}

// Intro: the three welcome photos in one screen. Continue steps through them; Skip goes straight to set-up.
const SLIDES = [
  { bg: farmersMarketBg, title: 'Walk with confidence', text: 'Routes for every mood and pace, with safety tools one tap away.' },
  { bg: eventsBg, title: 'Discover along the way', text: 'Cafés, markets and events near you, with tokens for every stop.' },
  { bg: downtownLightsBg, title: 'Walk together', text: 'Join neighbors on a walk, or share yours with someone you trust.' },
]
function IntroScreen({ onNext }) {
  const [i, setI] = useState(0)
  const last = i === SLIDES.length - 1
  const startX = useRef(0)
  return (
    <div onTouchStart={(e) => { e.stopPropagation(); startX.current = e.touches[0].clientX }}
      onTouchEnd={(e) => {
        e.stopPropagation()
        const dx = e.changedTouches[0].clientX - startX.current
        if (dx < -50) (last ? onNext() : setI(i + 1))
        else if (dx > 50 && i > 0) setI(i - 1)
      }}
      style={{ position: 'relative', display: 'flex', flexDirection: 'column', height: '100%', padding: `${spacing.xl}px ${spacing.lg}px ${spacing.lg}px`, overflow: 'hidden', background: 'var(--label)' }}>
      {SLIDES.map((sl, k) => (
        <div key={k} aria-hidden="true" style={{ position: 'absolute', inset: 0, backgroundImage: `linear-gradient(rgba(0,0,0,0.25), rgba(0,0,0,0.65)), url('${sl.bg}')`, backgroundSize: 'cover', backgroundPosition: 'center', opacity: k === i ? 1 : 0, transition: 'opacity .5s ease' }} />
      ))}
      <button onClick={onNext} style={{ position: 'relative', zIndex: 2, alignSelf: 'flex-end', marginTop: 28, minHeight: 44, padding: '0 8px', border: 'none', background: 'none', color: '#fff', fontSize: 17, fontWeight: 500, cursor: 'pointer' }}>Skip</button>
      <div style={{ position: 'relative', zIndex: 1, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', paddingBottom: 24 }} aria-live="polite">
        <h1 style={{ fontSize: 34, fontWeight: 700, letterSpacing: -0.4, color: '#fff', marginBottom: 10 }}>{SLIDES[i].title}</h1>
        <p style={{ fontSize: 17, color: 'rgba(255,255,255,0.92)', lineHeight: 1.45, maxWidth: 340 }}>{SLIDES[i].text}</p>
        <div style={{ display: 'flex', gap: 8, marginTop: 20 }}>
          {SLIDES.map((_, k) => (
            <button key={k} onClick={() => setI(k)} aria-label={`Slide ${k + 1} of ${SLIDES.length}`} aria-current={k === i}
              style={{ width: k === i ? 22 : 8, height: 8, borderRadius: 4, border: 'none', padding: 0, background: k === i ? '#fff' : 'rgba(255,255,255,0.45)', transition: 'all .3s ease', cursor: 'pointer' }} />
          ))}
        </div>
      </div>
      <button onClick={() => (last ? onNext() : setI(i + 1))}
        style={{ position: 'relative', zIndex: 1, width: '100%', minHeight: 52, background: C.accent, color: 'white', border: 'none', borderRadius: 999, fontSize: 17, fontWeight: 600, cursor: 'pointer' }}>
        {last ? 'Get started' : 'Continue'}
      </button>
    </div>
  )
}

// Avatar & Name Screen
function AvatarScreen({ onNext, onAvatarSelect, onNameChange, selectedAvatar, userName }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: `80px ${spacing.lg}px ${spacing.xl}px`, gap: spacing.lg, overflow: 'auto', background: C.bg }}>
      <div>
        <h1 style={{ fontSize: 28, fontWeight: 700, letterSpacing: -0.3, color: C.text, marginBottom: spacing.sm, textAlign: 'center' }}>
          Pick your walking buddy
        </h1>
        <p style={{ fontSize: 15, color: C.muted, textAlign: 'center', lineHeight: 1.4 }}>
          They’ll walk with you on the map.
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
          Call me
        </label>
        <input
          type="search"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          data-1p-ignore
          data-lpignore="true"
          name="hp-call-me"
          aria-label="What should we call you?"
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
            fontFamily: '-apple-system, "SF Pro Text", "SF Pro Display", system-ui, "Helvetica Neue", sans-serif',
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

// Transition Screen with GIF
function TransitionScreen({ onComplete }) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      padding: 0,
      gap: 0,
      background: 'var(--card)',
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

      <img src={transitionGif} alt="Welcome" style={{ width: '100%', height: '100%', objectFit: 'contain', position: 'absolute', top: 0, left: 0 }} />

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
  const [splash, setSplash] = useState(true)
  const [selectedAvatar, setSelectedAvatar] = useState(null)
  const [userName, setUserName] = useState('')
  const containerRef = useRef(null)
  const [touchStart, setTouchStart] = useState(0)

  // 3 steps: intro photos, your character + name, then the map. Location is asked when you tap
  // "Use my location" on the map; notifications aren't asked for because the app doesn't send any.
  const screens = [
    { component: IntroScreen },
    { component: AvatarScreen },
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
      localStorage.setItem('userAvatar', JSON.stringify({ id: selectedAvatar.id }))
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
      {splash && <Splash onDone={() => setSplash(false)} />}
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
          {currentScreen > 0 && <WalkingPathIndicator currentScreen={currentScreen} totalScreens={screens.length} />}
        </div>
      </div>
    </div>
  )
}
