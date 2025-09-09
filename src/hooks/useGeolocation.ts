'use client';

import { useState, useEffect, useCallback } from 'react';
import { getCurrentLocation, type LocationData, type Coordinates } from '@/utils/geolocation';

export interface GeolocationState {
  location: LocationData | null;
  loading: boolean;
  error: string | null;
  permission: PermissionState | null;
}

export interface UseGeolocationOptions {
  enableHighAccuracy?: boolean;
  timeout?: number;
  maximumAge?: number;
  watch?: boolean;
  requestOnMount?: boolean;
}

export function useGeolocation(options: UseGeolocationOptions = {}) {
  const {
    enableHighAccuracy = true,
    timeout = 10000,
    maximumAge = 300000, // 5 minutes
    watch = false,
    requestOnMount = false,
  } = options;

  const [state, setState] = useState<GeolocationState>({
    location: null,
    loading: false,
    error: null,
    permission: null,
  });

  const [watchId, setWatchId] = useState<number | null>(null);

  // Check permission status
  const checkPermission = useCallback(async () => {
    if ('permissions' in navigator) {
      try {
        const result = await navigator.permissions.query({ name: 'geolocation' });
        setState(prev => ({ ...prev, permission: result.state }));
        return result.state;
      } catch (error) {
        console.warn('Permission API not supported');
        return null;
      }
    }
    return null;
  }, []);

  // Request location
  const requestLocation = useCallback(async () => {
    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      const locationData = await getCurrentLocation({
        enableHighAccuracy,
        timeout,
        maximumAge,
      });

      setState(prev => ({
        ...prev,
        location: locationData,
        loading: false,
        error: null,
      }));

      return locationData;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to get location';
      setState(prev => ({
        ...prev,
        loading: false,
        error: errorMessage,
      }));
      throw error;
    }
  }, [enableHighAccuracy, timeout, maximumAge]);

  // Start watching position
  const startWatching = useCallback(() => {
    if (!navigator.geolocation) {
      setState(prev => ({
        ...prev,
        error: 'Geolocation is not supported by this browser',
      }));
      return;
    }

    if (watchId !== null) {
      navigator.geolocation.clearWatch(watchId);
    }

    const id = navigator.geolocation.watchPosition(
      (position) => {
        const locationData: LocationData = {
          coordinates: {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          },
          accuracy: position.coords.accuracy,
          timestamp: position.timestamp,
        };

        setState(prev => ({
          ...prev,
          location: locationData,
          loading: false,
          error: null,
        }));
      },
      (error) => {
        let errorMessage = 'Unknown geolocation error';
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Location access denied by user';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Location information unavailable';
            break;
          case error.TIMEOUT:
            errorMessage = 'Location request timed out';
            break;
        }
        setState(prev => ({
          ...prev,
          loading: false,
          error: errorMessage,
        }));
      },
      {
        enableHighAccuracy,
        timeout,
        maximumAge,
      }
    );

    setWatchId(id);
  }, [enableHighAccuracy, timeout, maximumAge, watchId]);

  // Stop watching position
  const stopWatching = useCallback(() => {
    if (watchId !== null) {
      navigator.geolocation.clearWatch(watchId);
      setWatchId(null);
    }
  }, [watchId]);

  // Clear error
  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  // Reset state
  const reset = useCallback(() => {
    stopWatching();
    setState({
      location: null,
      loading: false,
      error: null,
      permission: null,
    });
  }, [stopWatching]);

  // Get current coordinates (shorthand)
  const getCurrentCoordinates = useCallback(async (): Promise<Coordinates | null> => {
    try {
      const locationData = await requestLocation();
      return locationData.coordinates;
    } catch {
      return null;
    }
  }, [requestLocation]);

  // Check if location is available
  const isLocationAvailable = state.location !== null && !state.error;

  // Check if permission is granted
  const isPermissionGranted = state.permission === 'granted';

  // Check if permission is denied
  const isPermissionDenied = state.permission === 'denied';

  // Initialize on mount
  useEffect(() => {
    checkPermission();

    if (requestOnMount) {
      requestLocation();
    }

    if (watch) {
      startWatching();
    }

    return () => {
      stopWatching();
    };
  }, [checkPermission, requestOnMount, watch, requestLocation, startWatching, stopWatching]);

  return {
    // State
    ...state,
    isLocationAvailable,
    isPermissionGranted,
    isPermissionDenied,
    isWatching: watchId !== null,

    // Actions
    requestLocation,
    startWatching,
    stopWatching,
    checkPermission,
    clearError,
    reset,
    getCurrentCoordinates,
  };
}

export default useGeolocation;