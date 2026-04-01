import axios from 'axios'

const forecastClient = axios.create({
  baseURL: 'https://api.open-meteo.com',
  timeout: 4000,
})

const archiveClient = axios.create({
  baseURL: 'https://archive-api.open-meteo.com',
  timeout: 4000,
})

const airQualityClient = axios.create({
  baseURL: 'https://air-quality-api.open-meteo.com',
  timeout: 4000,
})

const responseCache = new Map()
const CACHE_TTL_MS = 5 * 60 * 1000

const getCacheKey = (url, params) => `${url}::${JSON.stringify(params)}`

async function getWithCache(client, url, params) {
  const cacheKey = getCacheKey(url, params)
  const cached = responseCache.get(cacheKey)
  const now = Date.now()

  if (cached && now - cached.createdAt < CACHE_TTL_MS) {
    return cached.value
  }

  const response = await client.get(url, { params })
  responseCache.set(cacheKey, {
    createdAt: now,
    value: response.data,
  })

  return response.data
}

function assertValidPayload(payload, keys) {
  if (!payload || typeof payload !== 'object') {
    throw new Error('Invalid API response: payload is missing.')
  }

  keys.forEach((key) => {
    if (!(key in payload)) {
      throw new Error(`Invalid API response: missing "${key}".`)
    }
  })
}

export async function fetchCurrentForecast({ latitude, longitude, date }) {
  const params = {
    latitude,
    longitude,
    timezone: 'auto',
    start_date: date,
    end_date: date,
    current_weather: true,
    current: [
      'temperature_2m',
      'relative_humidity_2m',
      'precipitation',
      'uv_index',
      'wind_speed_10m',
    ].join(','),
    daily: [
      'sunrise',
      'sunset',
      'temperature_2m_max',
      'temperature_2m_min',
      'wind_speed_10m_max',
      'precipitation_probability_max',
    ].join(','),
    hourly: [
      'temperature_2m',
      'visibility',
      'precipitation',
      'relative_humidity_2m',
      'wind_speed_10m',
      'precipitation_probability',
    ].join(','),
  }

  const payload = await getWithCache(forecastClient, '/v1/forecast', params)
  assertValidPayload(payload, ['hourly', 'daily'])
  return payload
}

export async function fetchCurrentAirQuality({ latitude, longitude, date }) {
  const params = {
    latitude,
    longitude,
    timezone: 'auto',
    start_date: date,
    end_date: date,
    hourly: [
      'us_aqi',
      'pm10',
      'pm2_5',
      'carbon_monoxide',
      'carbon_dioxide',
      'nitrogen_dioxide',
      'sulphur_dioxide',
    ].join(','),
  }

  const payload = await getWithCache(airQualityClient, '/v1/air-quality', params)
  assertValidPayload(payload, ['hourly'])
  return payload
}

export async function fetchHistoricalWeather({
  latitude,
  longitude,
  startDate,
  endDate,
}) {
  const params = {
    latitude,
    longitude,
    timezone: 'Asia/Kolkata',
    start_date: startDate,
    end_date: endDate,
    daily: [
      'temperature_2m_mean',
      'temperature_2m_min',
      'temperature_2m_max',
      'sunrise',
      'sunset',
      'precipitation_sum',
      'wind_speed_10m_max',
      'wind_direction_10m_dominant',
    ].join(','),
  }

  const payload = await getWithCache(archiveClient, '/v1/archive', params)
  assertValidPayload(payload, ['daily'])
  return payload
}

export async function fetchHistoricalAirQuality({
  latitude,
  longitude,
  startDate,
  endDate,
}) {
  const params = {
    latitude,
    longitude,
    timezone: 'Asia/Kolkata',
    start_date: startDate,
    end_date: endDate,
    hourly: ['pm10', 'pm2_5'].join(','),
  }

  const payload = await getWithCache(airQualityClient, '/v1/air-quality', params)
  assertValidPayload(payload, ['hourly'])
  return payload
}
