/**
 * Geolocation utilities for distance calculation and location services
 */

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface LocationData {
  coordinates: Coordinates;
  accuracy?: number;
  timestamp: number;
}

/**
 * Calculate the distance between two coordinates using the Haversine formula
 * @param coord1 First coordinate point
 * @param coord2 Second coordinate point
 * @returns Distance in kilometers
 */
export function calculateDistance(
  coord1: Coordinates,
  coord2: Coordinates
): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = toRadians(coord2.latitude - coord1.latitude);
  const dLon = toRadians(coord2.longitude - coord1.longitude);
  
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(coord1.latitude)) *
      Math.cos(toRadians(coord2.latitude)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  
  return Math.round(distance * 100) / 100; // Round to 2 decimal places
}

/**
 * Convert degrees to radians
 * @param degrees Angle in degrees
 * @returns Angle in radians
 */
function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

/**
 * Get user's current geolocation
 * @param options Geolocation options
 * @returns Promise with location data
 */
export function getCurrentLocation(
  options?: PositionOptions
): Promise<LocationData> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by this browser'));
      return;
    }

    const defaultOptions: PositionOptions = {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 300000, // 5 minutes
      ...options,
    };

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          coordinates: {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          },
          accuracy: position.coords.accuracy,
          timestamp: position.timestamp,
        });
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
        reject(new Error(errorMessage));
      },
      defaultOptions
    );
  });
}

/**
 * Format distance for display
 * @param distance Distance in kilometers
 * @returns Formatted distance string
 */
export function formatDistance(distance: number): string {
  if (distance < 1) {
    return `${Math.round(distance * 1000)}m away`;
  } else if (distance < 10) {
    return `${distance.toFixed(1)}km away`;
  } else {
    return `${Math.round(distance)}km away`;
  }
}

/**
 * Sort users by distance from a reference point
 * @param users Array of users with coordinates
 * @param referencePoint Reference coordinates
 * @returns Sorted array with distance information
 */
export function sortByDistance<T extends { latitude?: number; longitude?: number }>(
  users: T[],
  referencePoint: Coordinates
): (T & { distance?: number })[] {
  return users
    .map((user) => {
      if (user.latitude && user.longitude) {
        const distance = calculateDistance(
          referencePoint,
          { latitude: user.latitude, longitude: user.longitude }
        );
        return { ...user, distance };
      }
      return { ...user, distance: undefined };
    })
    .sort((a, b) => {
      // Users with location come first, sorted by distance
      if (a.distance !== undefined && b.distance !== undefined) {
        return a.distance - b.distance;
      }
      if (a.distance !== undefined) return -1;
      if (b.distance !== undefined) return 1;
      return 0;
    });
}

/**
 * Filter users within a certain radius
 * @param users Array of users with coordinates
 * @param referencePoint Reference coordinates
 * @param maxDistance Maximum distance in kilometers
 * @returns Filtered array of users
 */
export function filterByDistance<T extends { latitude?: number; longitude?: number }>(
  users: T[],
  referencePoint: Coordinates,
  maxDistance: number
): T[] {
  return users.filter((user) => {
    if (!user.latitude || !user.longitude) {
      return false; // Exclude users without location data
    }
    
    const distance = calculateDistance(
      referencePoint,
      { latitude: user.latitude, longitude: user.longitude }
    );
    
    return distance <= maxDistance;
  });
}