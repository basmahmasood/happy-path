// src/styles/designTokens.js

export const colors = {
  // Primary
  primary: '#FF4D9E',        // Pink - CTAs, backgrounds, borders, icon fills (non-text; 3:1 min)
  primaryDark: '#E63685',    // Darker pink - pressed state
  textPink: '#B0298A',       // Darker pink for TEXT on light backgrounds - 5.9:1, passes WCAG AA (4.5:1 min)

  // Text
  darkText: '#1A1A1A',       // Headings, primary text; also used as text on `primary` fills (5.6:1)
  mediumText: '#666666',     // Body text
  lightText: '#6B6B6B',      // Secondary text, labels, placeholders - 5.3:1, passes WCAG AA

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
    background: colors.primary,
    color: colors.white,         // NOTE: white on primary pink is ~3.1:1, below WCAG AA's 4.5:1 for text.
                                  // Reverted to white per explicit design request; flagging the tradeoff.
    border: 'none',
  },
  secondary: {
    background: 'transparent',
    color: colors.textPink,
    border: `1.5px solid ${colors.primary}`,
  },
  tertiary: {
    background: 'transparent',
    color: colors.textPink,
    border: 'none',
  },
  disabled: {
    background: '#FBD3E7',       // pale pink, unambiguously "off"
    color: colors.lightText,
    border: 'none',
  },
};

export const transitions = {
  fast: '100ms ease-in-out',
  standard: '200ms ease-in-out',
  slow: '300ms ease-in-out',
};
