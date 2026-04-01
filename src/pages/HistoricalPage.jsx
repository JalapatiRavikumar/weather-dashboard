import { useMemo, useState } from 'react'
import DataChart from '../components/DataChart'
import ErrorState from '../components/ErrorState'
import LoadingState from '../components/LoadingState'
import MetricCard from '../components/MetricCard'
import { useHistoricalWeatherData } from '../hooks/useHistoricalWeatherData'
import { daysBetween, formatISTTime, getPastIsoDate, getTodayIsoDate } from '../utils/dateTime'
import { formatValue } from '../utils/formatters'

const MAX_RANGE_DAYS = 730

function HistoricalPage({ coords }) {
  const [startDate, setStartDate] = useState(getPastIsoDate(14))
  const [endDate, setEndDate] = useState(getTodayIsoDate())
  const [rangeError, setRangeError] = useState('')

  const { data, loading, error, refetch } = useHistoricalWeatherData({
    coords,
    startDate,
    endDate,
  })

  const rows = data?.rows || []
  const summary = data?.summary

  const latestDay = rows[rows.length - 1]

  const cards = useMemo(() => {
    if (!summary) return []
    return [
      { label: 'Mean Temperature', value: formatValue(summary.meanTemperature, ' deg C') },
      { label: 'Minimum Temperature', value: formatValue(summary.minTemperature, ' deg C') },
      { label: 'Maximum Temperature', value: formatValue(summary.maxTemperature, ' deg C') },
      { label: 'Sunrise (IST)', value: formatISTTime(latestDay?.sunrise) },
      { label: 'Sunset (IST)', value: formatISTTime(latestDay?.sunset) },
      {
        label: 'Total Precipitation',
        value: formatValue(summary.totalPrecipitation, ' mm'),
      },
      { label: 'Maximum Wind Speed', value: formatValue(latestDay?.maxWindSpeed, ' km/h') },
      {
        label: 'Dominant Wind Direction',
        value: formatValue(latestDay?.dominantWindDirection, ' deg'),
      },
      { label: 'PM10 (latest day)', value: formatValue(latestDay?.pm10, ' ug/m3') },
      { label: 'PM2.5 (latest day)', value: formatValue(latestDay?.pm2_5, ' ug/m3') },
    ]
  }, [summary, latestDay])

  const onDateChange = (kind, value) => {
    if (kind === 'start') setStartDate(value)
    if (kind === 'end') setEndDate(value)

    const nextStart = kind === 'start' ? value : startDate
    const nextEnd = kind === 'end' ? value : endDate

    const diff = daysBetween(nextStart, nextEnd)
    if (diff < 0) {
      setRangeError('End date must be after start date.')
      return
    }
    if (diff > MAX_RANGE_DAYS) {
      setRangeError('Date range cannot exceed 2 years.')
      return
    }
    setRangeError('')
  }

  return (
    <section className="page-content">
      <header className="panel-header">
        <h2>Historical Weather Dashboard</h2>
        <div className="inline-controls">
          <label>
            Start Date
            <input
              type="date"
              value={startDate}
              onChange={(event) => onDateChange('start', event.target.value)}
            />
          </label>
          <label>
            End Date
            <input
              type="date"
              value={endDate}
              onChange={(event) => onDateChange('end', event.target.value)}
            />
          </label>
        </div>
      </header>

      {rangeError && <p className="status-message error">{rangeError}</p>}
      {loading && !rangeError && <LoadingState message="Loading historical weather data..." />}
      {!loading && error && !rangeError && (
        <ErrorState
          message={error}
          onRetry={refetch}
          retryLabel="Retry Historical Data"
        />
      )}

      {!rangeError && summary && (
        <>
          <div className="metrics-grid">
            {cards.map((card) => (
              <MetricCard key={card.label} label={card.label} value={card.value} />
            ))}
          </div>

          <div className="charts-grid">
            <DataChart
              title="Temperature Trends"
              data={rows.map((row) => ({ ...row, label: row.day.slice(5) }))}
              lines={[
                { key: 'temperatureMean', name: 'Mean', color: '#0284c7' },
                { key: 'temperatureMin', name: 'Min', color: '#0ea5e9' },
                { key: 'temperatureMax', name: 'Max', color: '#0369a1' },
              ]}
            />
            <DataChart
              title="Precipitation Total"
              data={rows.map((row) => ({ ...row, label: row.day.slice(5) }))}
              barKey={{
                key: 'precipitationTotal',
                name: 'Precipitation (mm)',
                color: '#14b8a6',
              }}
            />
            <DataChart
              title="Wind Metrics"
              data={rows.map((row) => ({ ...row, label: row.day.slice(5) }))}
              lines={[
                { key: 'maxWindSpeed', name: 'Max Wind Speed', color: '#7c3aed' },
                {
                  key: 'dominantWindDirection',
                  name: 'Dominant Direction',
                  color: '#f59e0b',
                },
              ]}
            />
            <DataChart
              title="PM10 & PM2.5 Trends"
              data={rows.map((row) => ({ ...row, label: row.day.slice(5) }))}
              lines={[
                { key: 'pm10', name: 'PM10', color: '#dc2626' },
                { key: 'pm2_5', name: 'PM2.5', color: '#f97316' },
              ]}
            />
          </div>
        </>
      )}
    </section>
  )
}

export default HistoricalPage
