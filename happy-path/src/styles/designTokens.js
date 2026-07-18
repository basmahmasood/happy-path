// src/styles/designTokens.js

export const colors = {
  // Primary
  primary: '#FF4D9E',        // Pink - CTAs only
  primaryDark: '#E63685',    // Darker pink - pressed state
  textPink: '#D946A6',       // Darker pink for text - passes WCAG AA contrast

  // Text
  darkText: '#1A1A1A',       // Headings, primary text
  mediumText: '#666666',     // Body text
  lightText: '#888888',      // Secondary text, labels, placeholders

  // Backgrounds & Borders
  white: '#FFFFFF',
  lightGray: '#F9F9F9',      // Page background
  gray: '#F0F0F0',           // Card backgrounds, inactive elements
  border: '#EDD7F0',         // Borders, dividers (light pink, per CLAUDE.md)

  // Accents
  accent: '#6B1BA3',         // Purple - section accents only
  accentLight: '#E8D5FF',    // Light purple for backgrounds
  tagTeal: '#00BCD4',        // Teal - free/community tags

  // States
  error: '#D32F2F',
  success: '#4CAF50',
};

export const spacing = {
  xs: 4,                     // Micro gaps
  sm: 8,                     // Small gaps
  md: 12,                    // Medium gaps
  lg: 16,                    // Standard padding
  xl: 24,                    // Large gaps
  xxl: 32,                   // XL gaps between sections
};

export const typography = {
  display: {
    fontSize: 32,
    fontWeight: 700,
    lineHeight: 1.2,
    letterSpacing: -0.5,
  },
  heading: {
    fontSize: 20,
    fontWeight: 700,
    lineHeight: 1.3,
  },
  subheading: {
    fontSize: 16,
    fontWeight: 600,
    lineHeight: 1.4,
  },
  body: {
    fontSize: 14,
    fontWeight: 400,
    lineHeight: 1.5,
  },
  label: {
    fontSize: 12,
    fontWeight: 500,
    lineHeight: 1.4,
  },
  caption: {
    fontSize: 11,
    fontWeight: 400,
    lineHeight: 1.4,
  },
};

export const shadows = {
  sm: '0 1px 2px rgba(0, 0, 0, 0.05)',
  md: '0 4px 6px rgba(0, 0, 0, 0.1)',
  lg: '0 10px 25px rgba(0, 0, 0, 0.15)',
};

// ── Card System ─────────────────────────────────────────────────
// Three consistent card tiers to replace ad-hoc backgrounds/opacities.
//   primary   – solid white, for main actions and primary content
//   secondary – translucent white, for supporting/list content
//   tertiary  – very subtle fill, for background/metadata blocks
export const cards = {
  primary: {
    background: '#FFFFFF',
    borderRadius: 12,
    border: '1px solid #EDD7F0',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
  },
  secondary: {
    background: 'rgba(255, 255, 255, 0.85)',
    borderRadius: 12,
    border: '1px solid rgba(255, 255, 255, 0.5)',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
  },
  tertiary: {
    background: 'rgba(255, 255, 255, 0.55)',
    borderRadius: 12,
    border: '1px solid rgba(255, 255, 255, 0.4)',
    boxShadow: 'none',
  },
};

// ── Button Hierarchy ────────────────────────────────────────────
// One primary action per screen (solid pink); everything else steps
// down to outline (secondary) or text-only (tertiary).
export const buttons = {
  primary: {
    background: '#FF4D9E',
    color: '#FFFFFF',
    border: 'none',
  },
  secondary: {
    background: 'transparent',
    color: '#D946A6',            // textPink – passes contrast on light bg
    border: '1.5px solid #FF4D9E',
  },
  tertiary: {
    background: 'transparent',
    color: '#D946A6',
    border: 'none',
  },
};

export const transitions = {
  fast: '100ms ease-in-out',
  standard: '200ms ease-in-out',
  slow: '300ms ease-in-out',
};
