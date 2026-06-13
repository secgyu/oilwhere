import { useEffect, useMemo, useState } from "react";

import type { SortKey } from "../api/opinet";
import type { FuelCode } from "../config/fuels";
import { isInKorea, type LatLng } from "../lib/coords";
import { cheapestStationId, fallbackCenter } from "../lib/nearby";
import type { Station } from "../types";
import { useLocationSource, type LocationSource } from "./useLocationSource";
import { useStations } from "./useStations";

interface UseNearbyStationsParams {
  fuel: FuelCode;
  sort: SortKey;
  searchCenter?: LatLng | null;
}

interface UseNearbyStationsResult {
  location: LocationSource;
  gpsCenter: LatLng;
  stations: Station[];
  loading: boolean;
  errorMessage: string | null;
  reload: () => void;
  cheapestId: string | undefined;
}

export function useNearbyStations({
  fuel,
  sort,
  searchCenter = null,
}: UseNearbyStationsParams): UseNearbyStationsResult {
  const location = useLocationSource();
  const [defaultCenter] = useState<LatLng>(fallbackCenter);
  const gpsCenter = location.coords != null && isInKorea(location.coords) ? location.coords : defaultCenter;
  const queryCenter = searchCenter ?? gpsCenter;

  const { stations, loading, errorMessage, reload } = useStations({ location: queryCenter, fuel, sort });

  useEffect(() => {
    location.requestGps();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cheapestId = useMemo(() => cheapestStationId(stations), [stations]);

  return { location, gpsCenter, stations, loading, errorMessage, reload, cheapestId };
}
