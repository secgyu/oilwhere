import proj4 from "proj4";
import { describe, expect, it } from "vitest";

import { distanceInMeters, isInKorea, katecToLatLng, type LatLng } from "./coords";

const WGS84 = "+proj=longlat +datum=WGS84 +no_defs";
const KATEC =
  "+proj=tmerc +lat_0=38 +lon_0=128 +ellps=bessel +units=m +x_0=400000 +y_0=600000 +k=0.9999 +towgs84=-115.80,474.99,674.11,1.16,-2.31,-1.63,6.43 +no_defs";

describe("isInKorea", () => {
  it("국내 좌표는 true", () => {
    expect(isInKorea({ lat: 37.5172, lng: 127.0473 })).toBe(true); // 서울
    expect(isInKorea({ lat: 35.1796, lng: 129.0756 })).toBe(true); // 부산
    expect(isInKorea({ lat: 33.4996, lng: 126.5312 })).toBe(true); // 제주
  });

  it("국외 좌표는 false", () => {
    expect(isInKorea({ lat: 37.7749, lng: -122.4194 })).toBe(false); // 샌프란시스코
    expect(isInKorea({ lat: 35.6762, lng: 139.6503 })).toBe(false); // 도쿄
  });

  it("경계값을 포함한다", () => {
    expect(isInKorea({ lat: 33, lng: 124 })).toBe(true);
    expect(isInKorea({ lat: 39, lng: 132 })).toBe(true);
    expect(isInKorea({ lat: 32.99, lng: 124 })).toBe(false);
  });
});

describe("distanceInMeters", () => {
  it("같은 좌표는 0", () => {
    const p: LatLng = { lat: 37.5, lng: 127 };
    expect(distanceInMeters(p, p)).toBeCloseTo(0, 5);
  });

  it("위도 1도 차이는 약 111km", () => {
    const d = distanceInMeters({ lat: 37, lng: 127 }, { lat: 38, lng: 127 });
    expect(d).toBeGreaterThan(110_000);
    expect(d).toBeLessThan(112_000);
  });
});

describe("katecToLatLng", () => {
  it("KATEC -> WGS84 변환이 프록시 정의와 일치한다 (왕복 검증)", () => {
    const seoul: LatLng = { lat: 37.5172, lng: 127.0473 };
    const [x, y] = proj4(WGS84, KATEC, [seoul.lng, seoul.lat]);

    const result = katecToLatLng(x, y);

    expect(result.lat).toBeCloseTo(seoul.lat, 4);
    expect(result.lng).toBeCloseTo(seoul.lng, 4);
  });
});
