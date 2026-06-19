import React, { useState, useRef, useEffect } from 'react';

export default function LocationPicker({ icon, value, onChange, options, placeholder = 'Select location' }) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  const C = {
    text: '#1D1D1D',
    muted: '#777777',
    border: '#EDD7F0',
    card: '#FFFFFF',
    bg: '#FAF8FF',
    accent: '#FF7EC8',
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (option) => {
    onChange(option);
    setIsOpen(false);
  };

  const containerStyle = {
    position: 'relative',
    marginBottom: 16,
    ref: containerRef,
  };

  const displayStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '12px 14px',
    borderRadius: 12,
    border: `1.5px solid ${isOpen ? C.accent : C.border}`,
    background: C.card,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
  };

  const iconStyle = {
    fontSize: 20,
    fontWeight: 700,
    color: C.text,
    minWidth: 20,
  };

  const textStyle = {
    flex: 1,
    fontSize: 14,
    color: value ? C.text : C.muted,
    fontWeight: value ? 600 : 500,
  };

  const dropdownStyle = {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    marginTop: 8,
    background: C.card,
    border: `1px solid ${C.border}`,
    borderRadius: 12,
    boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
    maxHeight: 280,
    overflowY: 'auto',
    zIndex: 100,
    display: isOpen ? 'block' : 'none',
  };

  const optionStyle = (isSelected) => ({
    padding: '12px 14px',
    fontSize: 13,
    color: isSelected ? C.accent : C.text,
    background: isSelected ? 'rgba(255, 126, 200, 0.08)' : 'transparent',
    borderBottom: `1px solid ${C.border}`,
    cursor: 'pointer',
    transition: 'all 0.15s ease',
    fontWeight: isSelected ? 600 : 500,
    fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
    '&:last-child': {
      borderBottom: 'none',
    },
  });

  return (
    <div style={containerStyle} ref={containerRef}>
      <div style={displayStyle} onClick={() => setIsOpen(!isOpen)}>
        <span style={iconStyle}>{icon}</span>
        <span style={textStyle}>{value || placeholder}</span>
      </div>

      <div style={dropdownStyle}>
        {options.map((option, idx) => (
          <div
            key={idx}
            style={optionStyle(value === option)}
            onClick={() => handleSelect(option)}
          >
            {option}
          </div>
        ))}
      </div>
    </div>
  );
}
