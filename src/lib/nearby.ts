import { DEFAULT_FUEL, HOME_FUELS, type FuelCode } from "../config/fuels";
import type { Station } from "../types";
import { carStore } from "./car";
import { isInKorea, type LatLng } from "./coords";
import { getUserLocation } from "./userLocation";

export const SEOUL_CENTER: LatLng = { lat: 37.5172, lng: 127.0473 };

export function fallbackCenter(): LatLng {
  const last = getUserLocation();
  return last != null && isInKorea(last) ? last : SEOUL_CENTER;
}

export function initialFuel(): FuelCode {
  const car = carStore.get();
  if (car != null && HOME_FUELS.some((type) => type.code === car.fuel)) return car.fuel;
  return DEFAULT_FUEL;
}

export function cheapestStationId(stations: Station[]): string | undefined {
  return stations.reduce<{ id: string; price: number } | null>(
    (min, s) => (min == null || s.price < min.price ? { id: s.id, price: s.price } : min),
    null,
  )?.id;
}
