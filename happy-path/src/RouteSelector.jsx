import React, { useState, useRef, useEffect } from 'react';
import whereIcon from '../hp_assets/icons/where.svg';
import destinationIcon from '../hp_assets/icons/destination.svg';

export default function RouteSelector({
  startLocation,
  onStartChange,
  startOptions,
  endLocation,
  onEndChange,
  endOptions,
}) {
  const [openField, setOpenField] = useState(null);
  const containerRef = useRef(null);

  const C = {
    text: '#1D1D1D',
    muted: '#777777',
    border: '#EDD7F0',
    card: '#FFFFFF',
    bg: '#FAF8FF',
    accent: 'rgb(255, 77, 158)',
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpenField(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectStart = (option) => {
    onStartChange(option);
    setOpenField(null);
  };

  const handleSelectEnd = (option) => {
    onEndChange(option);
    setOpenField(null);
  };

  const cardStyle = {
    position: 'relative',
    padding: '16px 14px',
    borderRadius: 12,
    border: `1.5px solid ${C.border}`,
    background: C.card,
    fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
    marginBottom: 16,
  };

  const rowStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    cursor: 'pointer',
    padding: '8px 0',
    transition: 'all 0.2s ease',
  };

  const iconStyle = {
    fontSize: 20,
    fontWeight: 700,
    color: C.text,
    minWidth: 20,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '24px',
  };

  const textStyle = (value) => ({
    flex: 1,
    fontSize: 14,
    color: value ? C.text : C.muted,
    fontWeight: value ? 600 : 400,
  });

  const dividerStyle = {
    height: '1px',
    background: C.border,
    margin: '8px 0',
  };

  const dropdownStyle = (isOpen) => ({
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
  });

  const optionStyle = (isSelected) => ({
    padding: '12px 14px',
    fontSize: 13,
    color: isSelected ? C.accent : C.text,
    background: isSelected ? 'rgba(255, 126, 200, 0.08)' : 'transparent',
    borderBottom: `1px solid ${C.border}`,
    cursor: 'pointer',
    transition: 'all 0.15s ease',
    fontWeight: isSelected ? 600 : 500,
  });

  const StartingPointPinIcon = () => (
    <img src={whereIcon} alt="Where" width="20" height="24" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', filter: `brightness(0) saturate(100%) invert(35%) sepia(59%) saturate(1149%) hue-rotate(306deg) brightness(103%) contrast(101%)` }} />
  );

  const DestinationPinIcon = () => (
    <img src={destinationIcon} alt="Destination" width="20" height="24" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', filter: `brightness(0) saturate(100%) invert(35%) sepia(59%) saturate(1149%) hue-rotate(306deg) brightness(103%) contrast(101%)` }} />
  );

  return (
    <div style={cardStyle} ref={containerRef}>
      {/* Starting Point */}
      <div
        style={rowStyle}
        onClick={() => setOpenField(openField === 'start' ? null : 'start')}
        role="button"
        tabIndex={0}
        aria-label={`Starting location: ${startLocation || 'Not selected'}`}
        aria-expanded={openField === 'start'}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setOpenField(openField === 'start' ? null : 'start');
          }
        }}
      >
        <div style={iconStyle}><StartingPointPinIcon /></div>
        <span style={textStyle(startLocation)}>{startLocation || 'Where?'}</span>
      </div>

      {/* Divider */}
      <div style={dividerStyle} />

      {/* End Location */}
      <div
        style={rowStyle}
        onClick={() => setOpenField(openField === 'end' ? null : 'end')}
        role="button"
        tabIndex={0}
        aria-label={`Destination: ${endLocation || 'Not selected'}`}
        aria-expanded={openField === 'end'}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setOpenField(openField === 'end' ? null : 'end');
          }
        }}
      >
        <div style={iconStyle}><DestinationPinIcon /></div>
        <span style={textStyle(endLocation)}>{endLocation || 'Destination'}</span>
      </div>

      {/* Dropdown for Starting Point */}
      <div style={dropdownStyle(openField === 'start')}>
        {startOptions.map((option, idx) => (
          <div
            key={idx}
            style={optionStyle(startLocation === option)}
            onClick={() => handleSelectStart(option)}
          >
            {option}
          </div>
        ))}
      </div>

      {/* Dropdown for End Location */}
      <div style={dropdownStyle(openField === 'end')}>
        {endOptions.map((option, idx) => (
          <div
            key={idx}
            style={optionStyle(endLocation === option)}
            onClick={() => handleSelectEnd(option)}
          >
            {option}
          </div>
        ))}
      </div>
    </div>
  );
}
