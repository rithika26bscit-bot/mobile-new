import * as Location from 'expo-location';
import { Coordinates } from '../types';

export type LocationResult =
  | { ok: true; coordinates: Coordinates }
  | { ok: false; reason: 'denied' | 'services_disabled' | 'error'; message: string };

export async function fetchCurrentLocation(): Promise<LocationResult> {
  try {
    const servicesEnabled = await Location.hasServicesEnabledAsync();
    if (!servicesEnabled) {
      return {
        ok: false,
        reason: 'services_disabled',
        message: 'Location services (GPS) are turned off on this device.',
      };
    }

    const permission = await Location.requestForegroundPermissionsAsync();
    if (permission.status !== 'granted') {
      return {
        ok: false,
        reason: 'denied',
        message: 'Location permission was denied. Enable it in Android Settings to attach GPS coordinates.',
      };
    }

    const position = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });

    let address: string | null = null;
    try {
      const results = await Location.reverseGeocodeAsync({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      });
      if (results.length > 0) {
        const place = results[0];
        const parts = [place.name, place.street, place.city, place.region].filter(
          (item): item is string => Boolean(item && item.trim().length > 0)
        );
        address = parts.length > 0 ? Array.from(new Set(parts)).join(', ') : null;
      }
    } catch {
      // Reverse geocoding can fail offline; raw coordinates remain usable.
    }

    return {
      ok: true,
      coordinates: {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy,
        address,
        updatedAt: new Date().toISOString(),
      },
    };
  } catch {
    return {
      ok: false,
      reason: 'error',
      message: 'Unable to acquire GPS fix right now. Check signal and try again.',
    };
  }
}
