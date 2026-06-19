import React from 'react';

export default function PrivatePublicToggle({ isPublic, onChange, size = 'normal' }) {
  const privateColor = 'rgb(92, 149, 254)';    // blue
  const publicColor = 'rgb(255, 185, 51)';     // yellow/orange
  const currentColor = isPublic ? publicColor : privateColor;

  // Size presets
  const sizes = {
    normal: {
      containerGap: 12,
      labelFontSize: 11,
      labelMinWidth: 50,
      toggleWidth: 60,
      toggleHeight: 28,
      thumbWidth: 24,
      thumbHeight: 24,
      thumbTranslateX: 32,
    },
    small: {
      containerGap: 10,
      labelFontSize: 10,
      labelMinWidth: 40,
      toggleWidth: 50,
      toggleHeight: 24,
      thumbWidth: 20,
      thumbHeight: 20,
      thumbTranslateX: 26,
    },
  };

  const s = sizes[size] || sizes.normal;

  const containerStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: `${s.containerGap}px`,
    justifyContent: 'flex-start',
    width: '100%',
  };

  const labelStyle = {
    fontSize: `${s.labelFontSize}px`,
    fontWeight: 700,
    letterSpacing: '0.05em',
    textTransform: 'uppercase',
    color: '#999999',
    fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
    width: `${s.labelMinWidth}px`,
    textAlign: 'center',
  };

  const toggleStyle = {
    position: 'relative',
    width: `${s.toggleWidth}px`,
    height: `${s.toggleHeight}px`,
    borderRadius: '14px',
    background: currentColor,
    border: 'none',
    cursor: 'pointer',
    padding: 0,
    transition: 'background 0.3s ease',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.12)',
    flexShrink: 0,
    outline: 'none',
    appearance: 'none',
  };

  const thumbStyle = {
    position: 'absolute',
    width: `${s.thumbWidth}px`,
    height: `${s.thumbHeight}px`,
    borderRadius: '50%',
    background: 'white',
    transition: 'transform 0.3s ease',
    transform: isPublic ? `translateX(${s.thumbTranslateX}px)` : 'translateX(2px)',
    boxShadow: '0 2px 6px rgba(0, 0, 0, 0.16)',
    top: '50%',
    left: 0,
    marginTop: `${-s.thumbHeight / 2}px`,
  };

  return (
    <div style={containerStyle}>
      <span style={labelStyle}>Private</span>
      <button
        style={toggleStyle}
        onClick={() => onChange(!isPublic)}
        aria-label={`Toggle privacy: ${isPublic ? 'Public' : 'Private'}`}
      >
        <div style={thumbStyle} />
      </button>
      <span style={labelStyle}>Public</span>
    </div>
  );
}
