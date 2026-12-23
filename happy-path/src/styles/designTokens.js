// src/styles/designTokens.js
// iOS design system (Apple HIG / Liquid Glass) with Stroll's pink as the tint.
// Key names are kept from the earlier token set so existing screens keep working.

export const fonts = {
  // SF Pro on Apple devices, system UI font elsewhere
  system: '-apple-system, "SF Pro Text", "SF Pro Display", system-ui, "Helvetica Neue", sans-serif',
}

export const colors = {
  // Tint (brand) — one accent per screen
  primary: '#FF4D9E',        // Stroll pink: fills, icons, selected states
  primaryDark: '#E63685',    // pressed state
  textPink: 'var(--tint-text)',       // pink for text on white (4.6:1, passes WCAG AA)

  // Labels (iOS)
  darkText: 'var(--label)',       // label
  mediumText: '#3C3C43',     // label, softer body copy
  lightText: 'var(--label-2)',      // secondaryLabel (opaque equivalent, 4.9:1 on white)
  tertiaryText: '#AEAEB2',   // tertiaryLabel, placeholders

  // Backgrounds & separators (iOS)
  white: 'var(--card)',          // secondarySystemGroupedBackground — rows and cards
  lightGray: 'var(--bg)',      // systemGroupedBackground — page background
  gray: '#E5E5EA',           // systemGray5 — fills, inactive controls
  border: 'var(--fill-strong)',         // hairlines and card outlines
  separator: '#C6C6C8',      // opaque separator

  // Accents
  accent: '#5856D6',         // systemIndigo — section accents only
  accentLight: '#E8E7FA',
  tagTeal: '#30B0C7',        // systemTeal

  // States (iOS system colors)
  error: '#FF3B30',
  success: '#34C759',
  warning: '#FF9500',
};

// 8 pt grid, 16 pt side margins
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const radii = {
  control: 999,              // capsules: buttons, chips, tab bar
  card: 22,                  // cards and inset groups
  row: 12,                   // small tiles, thumbnails
  sheet: 40,                 // sheet top corners
};

// iOS text styles. Older keys (heading, subheading, label) map onto the nearest iOS style.
export const typography = {
  largeTitle:  { fontSize: 34, fontWeight: 700, lineHeight: 1.12, letterSpacing: -0.4 },
  title1:      { fontSize: 28, fontWeight: 700, lineHeight: 1.15, letterSpacing: -0.3 },
  title2:      { fontSize: 22, fontWeight: 700, lineHeight: 1.2,  letterSpacing: -0.2 },
  title3:      { fontSize: 20, fontWeight: 600, lineHeight: 1.25 },
  headline:    { fontSize: 17, fontWeight: 600, lineHeight: 1.3 },
  body:        { fontSize: 17, fontWeight: 400, lineHeight: 1.3 },
  callout:     { fontSize: 16, fontWeight: 400, lineHeight: 1.3 },
  subheadline: { fontSize: 15, fontWeight: 400, lineHeight: 1.33 },
  footnote:    { fontSize: 13, fontWeight: 400, lineHeight: 1.38 },
  caption:     { fontSize: 12, fontWeight: 400, lineHeight: 1.33 },
  caption2:    { fontSize: 11, fontWeight: 400, lineHeight: 1.3 },

  heading:     { fontSize: 20, fontWeight: 600, lineHeight: 1.25 },   // = title3
  subheading:  { fontSize: 17, fontWeight: 600, lineHeight: 1.3 },    // = headline
  label:       { fontSize: 13, fontWeight: 500, lineHeight: 1.38 },   // = footnote, medium
};

export const shadows = {
  sm: '0 1px 2px rgba(0, 0, 0, 0.04)',
  md: '0 2px 10px rgba(0, 0, 0, 0.06)',
  lg: '0 8px 32px rgba(0, 0, 0, 0.12), 0 1px 3px rgba(0, 0, 0, 0.08)',  // floating glass
};

// Content layer is flat: white rows/cards on the grouped background, no heavy borders.
export const cards = {
  primary: {
    background: colors.white,
    borderRadius: radii.card,
    border: 'none',
    boxShadow: shadows.sm,
  },
  secondary: {
    background: colors.white,
    borderRadius: radii.card,
    border: 'none',
    boxShadow: 'none',
  },
  tertiary: {
    background: colors.gray,
    borderRadius: radii.row,
    border: 'none',
    boxShadow: 'none',
  },
};

// One prominent (filled) action per screen; others step down to tinted or plain.
export const buttons = {
  primary: {
    background: colors.primary,
    color: colors.white,
    border: 'none',
  },
  secondary: {
    background: 'rgba(255, 77, 158, 0.12)',   // iOS "tinted" button
    color: colors.textPink,
    border: 'none',
  },
  tertiary: {
    background: 'transparent',
    color: colors.textPink,
    border: 'none',
  },
  disabled: {
    background: colors.gray,
    color: colors.tertiaryText,
    border: 'none',
  },
};

export const transitions = {
  fast: '150ms cubic-bezier(.2, .9, .3, 1)',
  standard: '250ms cubic-bezier(.2, .9, .3, 1)',
  slow: '400ms cubic-bezier(.2, .9, .3, 1.15)',   // springy
};
