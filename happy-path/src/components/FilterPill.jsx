import { colors, spacing, transitions } from '../styles/designTokens'

export function FilterPill({
  isActive = false,
  label,
  onClick,
  disabled = false,
}) {
  const style = {
    padding: `${spacing.sm}px ${spacing.md}px`,
    borderRadius: 24,
    border: isActive ? 'none' : `1px solid ${colors.border}`,
    background: isActive ? colors.primary : colors.white,
    color: isActive ? colors.white : colors.darkText,
    fontSize: 14,
    fontWeight: isActive ? 600 : 500,
    transition: transitions.standard,
    cursor: disabled ? 'default' : 'pointer',
    opacity: disabled ? 0.5 : 1,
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
