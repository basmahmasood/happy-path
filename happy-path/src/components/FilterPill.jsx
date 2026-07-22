import { colors, spacing, transitions, buttons } from '../styles/designTokens'

export function FilterPill({
  isActive = false,
  label,
  onClick,
  disabled = false,
}) {
  const style = {
    padding: `${spacing.sm}px ${spacing.md}px`,
    minHeight: 44,           // WCAG 2.1 touch target minimum
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 24,
    border: isActive ? 'none' : `1px solid ${colors.border}`,
    background: disabled ? buttons.disabled.background : isActive ? colors.primary : colors.white,
    color: disabled ? buttons.disabled.color : colors.darkText,
    fontSize: 14,
    fontWeight: isActive ? 600 : 500,
    transition: transitions.standard,
    cursor: disabled ? 'default' : 'pointer',
    whiteSpace: 'nowrap',
  }

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={style}
      aria-pressed={isActive}
    >
      {label}
    </button>
  )
}
