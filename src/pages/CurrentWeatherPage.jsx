import { useMemo, useState } from 'react'
import DataChart from '../components/DataChart'
import ErrorState from '../components/ErrorState'
import LoadingState from '../components/LoadingState'
import MetricCard from '../components/MetricCard'
import { useCurrentWeatherData } from '../hooks/useCurrentWeatherData'
import { formatISTTime, getTodayIsoDate } from '../utils/dateTime'
import { formatValue } from '../utils/formatters'

function CurrentWeatherPage({ coords }) {
  const [selectedDate, setSelectedDate] = useState(getTodayIsoDate())
  const [temperatureUnit, setTemperatureUnit] = useState('celsius')

  const { data, loading, error, refetch } = useCurrentWeatherData({
    coords,
    date: selectedDate,
    temperatureUnit,
  })

  const metrics = data?.metrics
  const chartData = data?.chartData || []

  const temperatureUnitLabel = temperatureUnit === 'fahrenheit' ? 'deg F' : 'deg C'

  const cards = useMemo(() => {
    if (!metrics) return []
    return [
      {
        label: 'Current Temperature',
        value: formatValue(metrics.currentTemperature, ` ${temperatureUnitLabel}`),
        emphasize: true,
      },
      { label: 'Minimum Temperature', value: formatValue(metrics.minimumTemperature, ' deg C') },
      { label: 'Maximum Temperature', value: formatValue(metrics.maximumTemperature, ' deg C') },
      { label: 'Precipitation', value: formatValue(metrics.precipitation, ' mm') },
      { label: 'Relative Humidity', value: formatValue(metrics.humidity, ' %') },
      { label: 'UV Index', value: formatValue(metrics.uvIndex, '') },
      { label: 'Sunrise', value: formatISTTime(metrics.sunrise) },
      { label: 'Sunset', value: formatISTTime(metrics.sunset) },
      { label: 'Maximum Wind Speed', value: formatValue(metrics.maxWindSpeed, ' km/h') },
      {
        label: 'Precipitation Probability Max',
        value: formatValue(metrics.precipitationProbabilityMax, ' %'),
      },
      { label: 'Air Quality Index', value: formatValue(metrics.aqi, '') },
      { label: 'PM10', value: formatValue(metrics.pm10, ' ug/m3') },
      { label: 'PM2.5', value: formatValue(metrics.pm2_5, ' ug/m3') },
      { label: 'Carbon Monoxide (CO)', value: formatValue(metrics.carbonMonoxide, ' ug/m3') },
      { label: 'Carbon Dioxide (CO2)', value: formatValue(metrics.carbonDioxide, ' ppm') },
      {
        label: 'Nitrogen Dioxide (NO2)',
        value: formatValue(metrics.nitrogenDioxide, ' ug/m3'),
      },
      {
        label: 'Sulphur Dioxide (SO2)',
        value: formatValue(metrics.sulphurDioxide, ' ug/m3'),
      },
    ]
  }, [metrics, temperatureUnitLabel])

  return (
    <section className="page-content">
      <header className="panel-header">
        <h2>Current Weather & Hourly Forecast</h2>
        <div className="inline-controls">
          <label>
            Date
            <input
              type="date"
              value={selectedDate}
              onChange={(event) => setSelectedDate(event.target.value)}
            />
          </label>
          <label>
            Temperature Unit
            <select
              value={temperatureUnit}
              onChange={(event) => setTemperatureUnit(event.target.value)}
            >
              <option value="celsius">deg C</option>
              <option value="fahrenheit">deg F</option>
            </select>
          </label>
        </div>
      </header>

      {loading && <LoadingState message="Loading current weather data..." />}
      {!loading && error && (
        <ErrorState
          message={error}
          onRetry={refetch}
          retryLabel="Retry Current Weather"
        />
      )}

      {metrics && (
        <>
          <div className="metrics-grid">
            {cards.map((card) => (
              <MetricCard
                key={card.label}
                label={card.label}
                value={card.value}
                emphasize={card.emphasize}
              />
            ))}
          </div>

          <div className="charts-grid">
            <DataChart
              title={`Temperature (${temperatureUnit === 'fahrenheit' ? 'deg F' : 'deg C'})`}
              data={chartData}
              lines={[
                {
                  key: 'temperature',
                  name: 'Temperature',
                  color: '#2563eb',
                },
              ]}
            />
            <DataChart
              title="Relative Humidity"
              data={chartData}
              lines={[
                {
                  key: 'relativeHumidity',
                  name: 'Humidity (%)',
                  color: '#0891b2',
                },
              ]}
            />
            <DataChart
              title="Precipitation"
              data={chartData}
              lines={[
                {
                  key: 'precipitation',
                  name: 'Precipitation (mm)',
                  color: '#0d9488',
                },
              ]}
            />
            <DataChart
              title="Visibility"
              data={chartData}
              lines={[
                {
                  key: 'visibilityKm',
                  name: 'Visibility (km)',
                  color: '#4f46e5',
                },
              ]}
            />
            <DataChart
              title="Wind Speed (10m)"
              data={chartData}
              lines={[
                {
                  key: 'windSpeed',
                  name: 'Wind Speed (km/h)',
                  color: '#7c3aed',
                },
              ]}
            />
            <DataChart
              title="PM10 & PM2.5"
              data={chartData}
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

export default CurrentWeatherPage
