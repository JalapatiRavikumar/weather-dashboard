function MetricCard({ label, value, unit = '', emphasize = false }) {
  return (
    <article className={emphasize ? 'metric-card metric-card-emphasis' : 'metric-card'}>
      <p className="metric-label">{label}</p>
      <p className="metric-value">
        {value}
        {unit}
      </p>
    </article>
  )
}

export default MetricCard
