export function formatHourLabel(isoDateTime, locale = 'en-IN') {
  if (!isoDateTime) return '--'
  return new Date(isoDateTime).toLocaleTimeString(locale, {
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatISTTime(isoDateTime) {
  if (!isoDateTime) return '--'
  return new Date(isoDateTime).toLocaleTimeString('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  })
}

export function getTodayIsoDate() {
  return new Date().toISOString().slice(0, 10)
}

export function getPastIsoDate(days) {
  const date = new Date()
  date.setDate(date.getDate() - days)
  return date.toISOString().slice(0, 10)
}

export function daysBetween(startDate, endDate) {
  const start = new Date(startDate)
  const end = new Date(endDate)
  return Math.floor((end.getTime() - start.getTime()) / (24 * 60 * 60 * 1000))
}
