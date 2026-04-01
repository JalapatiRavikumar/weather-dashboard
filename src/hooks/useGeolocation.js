import { useCallback, useEffect, useState } from 'react'

const PRECISE_OPTIONS = {
  enableHighAccuracy: true,
  timeout: 10000,
  maximumAge: 0,
}

const BALANCED_OPTIONS = {
  enableHighAccuracy: false,
  timeout: 12000,
  maximumAge: 5 * 60 * 1000,
}

function getPosition(options) {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, options)
  })
}

function toErrorMessage(geoError) {
  if (geoError?.code === 1) {
    return 'Location permission denied. Allow location in browser site settings and retry.'
  }
  if (geoError?.code === 2) {
    return 'Location unavailable. Check GPS/network and retry.'
  }
  if (geoError?.code === 3) {
    return 'Location request timed out. Retry once or use manual coordinates.'
  }
  return 'Unable to fetch location. Enter coordinates manually and retry.'
}

export function useGeolocation() {
  const hasGeolocation = typeof navigator !== 'undefined' && Boolean(navigator.geolocation)
  const isSecureContextSupported =
    typeof window !== 'undefined' ? window.isSecureContext : true
  const [coords, setCoords] = useState(null)
  const [loading, setLoading] = useState(hasGeolocation && isSecureContextSupported)
  const [error, setError] = useState(() => {
    if (!hasGeolocation) return 'Geolocation is not supported by this browser.'
    if (!isSecureContextSupported) {
      return 'Location requires HTTPS or localhost. Open this app in a secure context.'
    }
    return ''
  })
  const [locationUpdatedAt, setLocationUpdatedAt] = useState('')

  const requestLocation = useCallback(async () => {
    if (!hasGeolocation) {
      setError('Geolocation is not supported by this browser.')
      return
    }
    if (!isSecureContextSupported) {
      setError('Location requires HTTPS or localhost. Open this app in a secure context.')
      return
    }

    setLoading(true)
    setError('')

    try {
      let position
      try {
        position = await getPosition(PRECISE_OPTIONS)
      } catch (firstError) {
        if (firstError?.code === 3) {
          position = await getPosition(BALANCED_OPTIONS)
        } else {
          throw firstError
        }
      }

      setCoords({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      })
      setLocationUpdatedAt(new Date().toISOString())
      setError('')
    } catch (geoError) {
      setError(toErrorMessage(geoError))
    } finally {
      setLoading(false)
    }
  }, [hasGeolocation, isSecureContextSupported])

  useEffect(() => {
    if (!hasGeolocation || !isSecureContextSupported) return
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoords({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        })
        setLocationUpdatedAt(new Date().toISOString())
        setError('')
        setLoading(false)
      },
      (geoError) => {
        setError(toErrorMessage(geoError))
        setLoading(false)
      },
      PRECISE_OPTIONS,
    )
  }, [hasGeolocation, isSecureContextSupported])

  return {
    coords,
    loading,
    error,
    locationUpdatedAt,
    requestLocation,
  }
}
