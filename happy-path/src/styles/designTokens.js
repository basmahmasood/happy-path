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
  border: '#DDDDDD',         // Borders, dividers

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

export const transitions = {
  fast: '100ms ease-in-out',
  standard: '200ms ease-in-out',
  slow: '300ms ease-in-out',
};
