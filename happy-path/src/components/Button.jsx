import { colors, spacing, typography, transitions, buttons } from '../styles/designTokens'

export function Button({
  variant = 'primary',
  size = 'medium',
  disabled = false,
  children,
  ...props
}) {
  const baseStyles = {
    border: 'none',
    borderRadius: 24,
    fontSize: typography.body.fontSize,
    fontWeight: 600,
    cursor: disabled ? 'default' : 'pointer',
    transition: transitions.standard,
    touchAction: 'manipulation',
  }

  const sizeStyles = {
    small: {
      padding: `${spacing.sm}px ${spacing.md}px`,
      fontSize: 12,
    },
    medium: {
      padding: `${spacing.md}px ${spacing.lg}px`,
      fontSize: 14,
    },
    large: {
      padding: `${spacing.lg}px ${spacing.xl}px`,
      fontSize: 16,
    },
  }

  const variantStyles = {
    primary: disabled
      ? { background: colors.lightGray, color: colors.lightText, border: 'none' }
      : buttons.primary,
    // Outline pink — clear step down from the solid primary action
    secondary: buttons.secondary,
    // Text-only — lowest-emphasis action
    tertiary: buttons.tertiary,
    // Neutral text button (kept for existing usages)
    ghost: {
      background: 'transparent',
      color: colors.darkText,
      border: 'none',
    },
  }

  const finalStyle = {
    ...baseStyles,
    ...sizeStyles[size],
    ...variantStyles[variant],
  }

  return (
    <button
      disabled={disabled}
      style={finalStyle}
      {...props}
    >
      {children}
    </button>
  )
}
