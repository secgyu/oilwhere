import proj4 from "proj4";

const WGS84 = "+proj=longlat +datum=WGS84 +no_defs";

/**
 * 오피넷이 사용하는 KATEC(TM) 좌표계 정의예요.
 * 프록시(proxy/src/index.ts)의 정의와 반드시 동일해야 해요.
 */
const KATEC =
  "+proj=tmerc +lat_0=38 +lon_0=128 +ellps=bessel +units=m +x_0=400000 +y_0=600000 +k=0.9999 +towgs84=-115.80,474.99,674.11,1.16,-2.31,-1.63,6.43 +no_defs";

export interface LatLng {
  lat: number;
  lng: number;
}

/** KATEC 좌표를 위경도(WGS84)로 변환해요. 지도 마커 표시에 사용해요. */
export function katecToLatLng(x: number, y: number): LatLng {
  const [lng, lat] = proj4(KATEC, WGS84, [x, y]);
  return { lat, lng };
}

/**
 * 좌표가 대한민국 영역 안에 있는지 대략적으로 판별해요.
 * 오피넷은 국내 데이터만 제공하므로, 시뮬레이터 기본 위치(해외) 등으로
 * 한국 밖 좌표가 들어오면 기본 좌표로 대체할 때 사용해요.
 */
export function isInKorea({ lat, lng }: LatLng): boolean {
  return lat >= 33 && lat <= 39 && lng >= 124 && lng <= 132;
}

/** 두 좌표(위경도) 사이의 거리를 미터 단위로 계산해요. (Haversine) */
export function distanceInMeters(a: LatLng, b: LatLng): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const h = Math.sin(dLat / 2) ** 2 + Math.sin(dLng / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);
  return 2 * R * Math.asin(Math.sqrt(h));
}
