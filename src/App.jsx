import { useMemo, useState } from 'react'
import CurrentWeatherPage from './pages/CurrentWeatherPage'
import HistoricalPage from './pages/HistoricalPage'
import { useGeolocation } from './hooks/useGeolocation'

const DEFAULT_COORDS = { latitude: 52.52, longitude: 13.41 }

function App() {
  const [activePage, setActivePage] = useState('current')
  const [manualCoords, setManualCoords] = useState(DEFAULT_COORDS)
  const [latitudeInput, setLatitudeInput] = useState('')
  const [longitudeInput, setLongitudeInput] = useState('')
  const { coords, loading, error, locationUpdatedAt, requestLocation } = useGeolocation()

  const resolvedCoords = useMemo(() => coords || manualCoords, [coords, manualCoords])
  const usingFallback = !coords

  const latitudeFieldValue =
    latitudeInput === '' ? coords?.latitude ?? manualCoords.latitude : latitudeInput
  const longitudeFieldValue =
    longitudeInput === '' ? coords?.longitude ?? manualCoords.longitude : longitudeInput

  const onManualSubmit = (event) => {
    event.preventDefault()
    const latitude = Number(latitudeFieldValue)
    const longitude = Number(longitudeFieldValue)

    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      return
    }

    setManualCoords({ latitude, longitude })
  }

  return (
    <main className="app-shell">
      <header className="app-header">
        <div>
          <h1>Weather Dashboard</h1>
          <p>
            {usingFallback
              ? 'Using fallback/manual coordinates'
              : 'Using device geolocation'}
          </p>
          <p className="location-note">
            {coords
              ? `Location: ${Number(coords.latitude).toFixed(4)}, ${Number(coords.longitude).toFixed(4)}`
              : `Location: ${Number(manualCoords.latitude).toFixed(4)}, ${Number(manualCoords.longitude).toFixed(4)} (manual/fallback)`}
            {locationUpdatedAt ? ` at ${new Date(locationUpdatedAt).toLocaleTimeString('en-IN')}` : ''}
          </p>
        </div>

        <div className="header-actions">
          <button type="button" className="btn-secondary" onClick={requestLocation}>
            {loading ? 'Detecting...' : 'Detect My Location'}
          </button>
        </div>
      </header>

      {coords && !loading && (
        <section className="success-banner">
          <strong>Detected coordinates:</strong>
          {' '}
          Latitude
          {' '}
          {Number(coords.latitude).toFixed(6)}
          , Longitude
          {' '}
          {Number(coords.longitude).toFixed(6)}
          {locationUpdatedAt ? ` (updated at ${new Date(locationUpdatedAt).toLocaleTimeString('en-IN')})` : ''}
        </section>
      )}

      {(loading || error || usingFallback) && (
        <section className="info-banner">
          {loading && <p>Detecting your location...</p>}
          {error && <p>{error}</p>}
          {usingFallback && (
            <form className="coords-form" onSubmit={onManualSubmit}>
              <label>
                Latitude
                <input
                  name="latitude"
                  type="number"
                  step="0.0001"
                  value={latitudeFieldValue}
                  onChange={(event) => setLatitudeInput(event.target.value)}
                  required
                />
              </label>
              <label>
                Longitude
                <input
                  name="longitude"
                  type="number"
                  step="0.0001"
                  value={longitudeFieldValue}
                  onChange={(event) => setLongitudeInput(event.target.value)}
                  required
                />
              </label>
              <div className="coords-actions">
                <button type="submit" className="btn-primary">
                  Use Coordinates
                </button>
                <button type="button" className="btn-secondary" onClick={requestLocation}>
                  {loading ? 'Retrying...' : 'Retry GPS'}
                </button>
              </div>
            </form>
          )}
        </section>
      )}

      <nav className="page-tabs" aria-label="Dashboard pages">
        <button
          className={activePage === 'current' ? 'tab active' : 'tab'}
          onClick={() => setActivePage('current')}
          type="button"
        >
          Current & Hourly
        </button>
        <button
          className={activePage === 'historical' ? 'tab active' : 'tab'}
          onClick={() => setActivePage('historical')}
          type="button"
        >
          Historical Data
        </button>
      </nav>

      {activePage === 'current' ? (
        <CurrentWeatherPage coords={resolvedCoords} />
      ) : (
        <HistoricalPage coords={resolvedCoords} />
      )}
    </main>
  )
}

export default App
