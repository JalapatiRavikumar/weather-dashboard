import { useEffect, useMemo, useState } from 'react'
import {
  fetchCurrentAirQuality,
  fetchCurrentForecast,
} from '../services/openMeteoService'
import { formatHourLabel } from '../utils/dateTime'
import { toFahrenheit } from '../utils/formatters'

function selectClosestHourIndex(hourlyTimes) {
  const currentHour = new Date().getHours()
  const exact = hourlyTimes.findIndex((time) => new Date(time).getHours() === currentHour)
  return exact >= 0 ? exact : 0
}

export function useCurrentWeatherData({ coords, date, temperatureUnit }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    let isMounted = true

    async function loadData() {
      if (!coords?.latitude || !coords?.longitude || !date) {
        return
      }

      setLoading(true)
      setError('')

      try {
        const [forecastPayload, airPayload] = await Promise.all([
          fetchCurrentForecast({
            latitude: coords.latitude,
            longitude: coords.longitude,
            date,
          }),
          fetchCurrentAirQuality({
            latitude: coords.latitude,
            longitude: coords.longitude,
            date,
          }),
        ])

        if (!isMounted) return
        setData({ forecastPayload, airPayload })
      } catch (apiError) {
        if (!isMounted) return
        setError(apiError?.message || 'Unable to load weather data.')
      } finally {
        if (isMounted) setLoading(false)
      }
    }

    loadData()

    return () => {
      isMounted = false
    }
  }, [coords?.latitude, coords?.longitude, date, refreshKey])

  const normalized = useMemo(() => {
    if (!data) return null
    const { forecastPayload, airPayload } = data
    const daily = forecastPayload.daily || {}
    const hourly = forecastPayload.hourly || {}
    const airHourly = airPayload.hourly || {}

    const hourlyTimes = hourly.time || []
    const hourIndex = selectClosestHourIndex(hourlyTimes)

    const chartData = hourlyTimes.map((time, index) => ({
      time,
      label: formatHourLabel(time),
      temperature:
        temperatureUnit === 'fahrenheit'
          ? toFahrenheit(hourly.temperature_2m?.[index])
          : hourly.temperature_2m?.[index],
      relativeHumidity: hourly.relative_humidity_2m?.[index],
      precipitation: hourly.precipitation?.[index],
      visibilityKm: Number.isFinite(hourly.visibility?.[index])
        ? hourly.visibility[index] / 1000
        : null,
      windSpeed: hourly.wind_speed_10m?.[index],
      pm10: airHourly.pm10?.[index],
      pm2_5: airHourly.pm2_5?.[index],
    }))

    return {
      metrics: {
        currentTemperature:
          hourly.temperature_2m?.[hourIndex] ??
          forecastPayload.current?.temperature_2m ??
          forecastPayload.current_weather?.temperature,
        minimumTemperature: daily.temperature_2m_min?.[0],
        maximumTemperature: daily.temperature_2m_max?.[0],
        precipitation: hourly.precipitation?.[hourIndex],
        humidity: hourly.relative_humidity_2m?.[hourIndex],
        uvIndex: forecastPayload.current?.uv_index,
        sunrise: daily.sunrise?.[0],
        sunset: daily.sunset?.[0],
        maxWindSpeed: daily.wind_speed_10m_max?.[0],
        precipitationProbabilityMax: daily.precipitation_probability_max?.[0],
        aqi: airHourly.us_aqi?.[hourIndex],
        pm10: airHourly.pm10?.[hourIndex],
        pm2_5: airHourly.pm2_5?.[hourIndex],
        carbonMonoxide: airHourly.carbon_monoxide?.[hourIndex],
        carbonDioxide: airHourly.carbon_dioxide?.[hourIndex],
        nitrogenDioxide: airHourly.nitrogen_dioxide?.[hourIndex],
        sulphurDioxide: airHourly.sulphur_dioxide?.[hourIndex],
      },
      chartData,
    }
  }, [data, temperatureUnit])

  const refetch = () => setRefreshKey((value) => value + 1)

  return { data: normalized, loading, error, refetch }
}
