export function formatValue(value, suffix = '', digits = 1) {
  if (!Number.isFinite(value)) return 'N/A'
  return `${value.toFixed(digits)}${suffix}`
}

export function toFahrenheit(celsius) {
  if (!Number.isFinite(celsius)) return null
  return (celsius * 9) / 5 + 32
}
