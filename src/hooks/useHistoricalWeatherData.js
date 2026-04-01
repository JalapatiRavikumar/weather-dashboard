import { useEffect, useMemo, useState } from 'react'
import {
  fetchHistoricalAirQuality,
  fetchHistoricalWeather,
} from '../services/openMeteoService'

function aggregateAirQualityPerDay(hourlyPayload) {
  const time = hourlyPayload.time || []
  const pm10 = hourlyPayload.pm10 || []
  const pm2_5 = hourlyPayload.pm2_5 || []

  const grouped = new Map()

  for (let index = 0; index < time.length; index += 1) {
    const day = time[index]?.slice(0, 10)
    if (!day) continue
    const entry = grouped.get(day) || {
      day,
      pm10Total: 0,
      pm2_5Total: 0,
      count: 0,
    }

    if (Number.isFinite(pm10[index])) entry.pm10Total += pm10[index]
    if (Number.isFinite(pm2_5[index])) entry.pm2_5Total += pm2_5[index]
    entry.count += 1
    grouped.set(day, entry)
  }

  return Array.from(grouped.values()).map((entry) => ({
    day: entry.day,
    pm10: entry.count ? entry.pm10Total / entry.count : null,
    pm2_5: entry.count ? entry.pm2_5Total / entry.count : null,
  }))
}

export function useHistoricalWeatherData({ coords, startDate, endDate }) {
  const [payload, setPayload] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    let isMounted = true

    async function loadHistoricalData() {
      if (!coords?.latitude || !coords?.longitude || !startDate || !endDate) return

      setLoading(true)
      setError('')

      try {
        const [weather, air] = await Promise.all([
          fetchHistoricalWeather({
            latitude: coords.latitude,
            longitude: coords.longitude,
            startDate,
            endDate,
          }),
          fetchHistoricalAirQuality({
            latitude: coords.latitude,
            longitude: coords.longitude,
            startDate,
            endDate,
          }),
        ])

        if (!isMounted) return
        setPayload({ weather, air })
      } catch (apiError) {
        if (!isMounted) return
        setError(apiError?.message || 'Unable to load historical weather data.')
      } finally {
        if (isMounted) setLoading(false)
      }
    }

    loadHistoricalData()

    return () => {
      isMounted = false
    }
  }, [coords?.latitude, coords?.longitude, startDate, endDate, refreshKey])

  const normalized = useMemo(() => {
    if (!payload) return null

    const weatherDaily = payload.weather.daily || {}
    const days = weatherDaily.time || []
    const airTrend = aggregateAirQualityPerDay(payload.air.hourly || {})

    const airByDay = new Map(airTrend.map((row) => [row.day, row]))

    const rows = days.map((day, index) => ({
      day,
      temperatureMean: weatherDaily.temperature_2m_mean?.[index],
      temperatureMin: weatherDaily.temperature_2m_min?.[index],
      temperatureMax: weatherDaily.temperature_2m_max?.[index],
      sunrise: weatherDaily.sunrise?.[index],
      sunset: weatherDaily.sunset?.[index],
      precipitationTotal: weatherDaily.precipitation_sum?.[index],
      maxWindSpeed: weatherDaily.wind_speed_10m_max?.[index],
      dominantWindDirection: weatherDaily.wind_direction_10m_dominant?.[index],
      pm10: airByDay.get(day)?.pm10 ?? null,
      pm2_5: airByDay.get(day)?.pm2_5 ?? null,
    }))

    return {
      rows,
      summary: {
        meanTemperature:
          rows.reduce((acc, row) => acc + (row.temperatureMean || 0), 0) /
          Math.max(rows.length, 1),
        minTemperature: Math.min(...rows.map((row) => row.temperatureMin ?? Infinity)),
        maxTemperature: Math.max(...rows.map((row) => row.temperatureMax ?? -Infinity)),
        totalPrecipitation: rows.reduce(
          (acc, row) => acc + (row.precipitationTotal || 0),
          0,
        ),
      },
    }
  }, [payload])

  const refetch = () => setRefreshKey((value) => value + 1)

  return { data: normalized, loading, error, refetch }
}
