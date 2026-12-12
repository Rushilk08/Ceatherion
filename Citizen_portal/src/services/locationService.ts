import * as Location from 'expo-location';

export type GpsResult =
  | {
      status: 'locked';
      location: string;
      ward: string;
      coords: string;
      latitude: number;
      longitude: number;
    }
  | { status: 'denied' | 'error' };

export async function fetchCurrentGpsLocation(): Promise<GpsResult> {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      return { status: 'denied' };
    }

    const position =
      (await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      }).catch(() => null)) ?? (await Location.getLastKnownPositionAsync());

    if (!position) {
      return { status: 'error' };
    }

    const { latitude, longitude } = position.coords;
    const coordLabel = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
    let resolvedAddress = `GPS ${coordLabel}`;
    let resolvedArea = 'Current Area';

    try {
      const places = await Location.reverseGeocodeAsync({ latitude, longitude });
      const place = places[0];
      if (place) {
        const streetPart =
          place.street || place.name || place.district || place.subregion;
        const cityPart = place.city || place.region;
        const parts = [streetPart, cityPart].filter(Boolean);
        if (parts.length > 0) {
          resolvedAddress = parts.join(', ');
        }
        resolvedArea =
          place.district ||
          place.subregion ||
          place.postalCode ||
          place.city ||
          'Current Area';
      }
    } catch {
      // Keep coordinate fallback when reverse geocoding is unavailable
    }

    return {
      status: 'locked',
      location: resolvedAddress,
      ward: resolvedArea,
      coords: coordLabel,
      latitude,
      longitude,
    };
  } catch {
    return { status: 'error' };
  }
}
