Live url:- https://weather-dashboard-mocha-alpha.vercel.app/

# Weather Dashboard (React + Open-Meteo)

Production-style weather dashboard built with React functional components and hooks.

## Features

- Browser geolocation on load with manual latitude/longitude fallback.
- Page 1: Current weather + hourly charts for:
  - Temperature (toggle C/F)
  - Relative humidity
  - Precipitation
  - Visibility
  - Wind speed (10m)
  - PM10 + PM2.5
- Page 1 metric cards:
  - Current/min/max temperature
  - Precipitation, humidity, UV index
  - Sunrise/sunset
  - Maximum wind speed and precipitation probability max
  - AQI, PM10, PM2.5, CO, CO2, NO2, SO2
- Page 2: Historical weather (up to 2 years) with date range picker:
  - Temperature mean/min/max
  - Sunrise/sunset (IST)
  - Total precipitation
  - Maximum wind speed and dominant wind direction
  - PM10 and PM2.5 trends
- Charts are responsive and include tooltip + brush zoom + horizontal scroll.
- API service layer includes in-memory caching to reduce repeated calls.

## Stack

- React + Vite
- Axios
- Recharts
- Responsive CSS

## Folder Structure

```
src/
  components/
  hooks/
  pages/
  services/
  utils/
```

## Setup

1. Install dependencies:
   - `npm install`
2. Run in development:
   - `npm run dev`
3. Build for production:
   - `npm run build`
4. Preview production build:
   - `npm run preview`

## APIs Used

- Forecast: `https://api.open-meteo.com/v1/forecast`
- Air quality: `https://air-quality-api.open-meteo.com/v1/air-quality`
- Historical archive: `https://archive-api.open-meteo.com/v1/archive`

## Notes on Performance

- Forecast + air quality requests are executed in parallel.
- Responses are cached in-memory (5-minute TTL) to minimize duplicate calls.
- UI computation is memoized to avoid unnecessary rerenders.

# weather-dashboard
