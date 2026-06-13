import proj4 from "proj4";
import { afterEach, describe, expect, it, vi } from "vitest";

import { fetchNearbyStations, fetchPriceTrend, fetchStationDetail, OpinetError } from "./opinet";

const WGS84 = "+proj=longlat +datum=WGS84 +no_defs";
const KATEC =
  "+proj=tmerc +lat_0=38 +lon_0=128 +ellps=bessel +units=m +x_0=400000 +y_0=600000 +k=0.9999 +towgs84=-115.80,474.99,674.11,1.16,-2.31,-1.63,6.43 +no_defs";

const SEOUL = { lat: 37.5172, lng: 127.0473 };
const [SEOUL_X, SEOUL_Y] = proj4(WGS84, KATEC, [SEOUL.lng, SEOUL.lat]);

function okResponse(body: unknown): Response {
  return { ok: true, json: async () => body } as unknown as Response;
}

function stubFetch(impl: (url: string) => Response) {
  vi.stubGlobal(
    "fetch",
    vi.fn((input: string) => Promise.resolve(impl(String(input)))),
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("fetchNearbyStations", () => {
  it("행을 Station으로 매핑하고 가격이 0 이하면 제외한다", async () => {
    stubFetch(() =>
      okResponse({
        RESULT: {
          OIL: [
            {
              UNI_ID: "A0001",
              OS_NM: "행복주유소",
              POLL_DIV_CD: "SKE",
              PRICE: "1,659",
              DISTANCE: "320",
              GIS_X_COOR: SEOUL_X,
              GIS_Y_COOR: SEOUL_Y,
              SELF_GUBUN_CD: "Y",
            },
            { UNI_ID: "A0002", OS_NM: "가격없음", PRICE: 0 },
            { OS_NM: "ID없음", PRICE: 1500 },
          ],
        },
      }),
    );

    const stations = await fetchNearbyStations({ location: SEOUL, fuel: "B027" });

    expect(stations).toHaveLength(1);
    const [s] = stations;
    expect(s.id).toBe("A0001");
    expect(s.name).toBe("행복주유소");
    expect(s.brandCode).toBe("SKE");
    expect(s.price).toBe(1659);
    expect(s.distance).toBe(320);
    expect(s.isSelf).toBe(true);
    expect(s.position.lat).toBeCloseTo(SEOUL.lat, 3);
    expect(s.position.lng).toBeCloseTo(SEOUL.lng, 3);
  });

  it("좌표가 없으면 검색 위치를 좌표로 쓴다", async () => {
    stubFetch(() => okResponse({ RESULT: { OIL: [{ UNI_ID: "A0003", OS_NM: "좌표없음", PRICE: 1500 }] } }));

    const [s] = await fetchNearbyStations({ location: SEOUL, fuel: "B027" });
    expect(s.position).toEqual(SEOUL);
  });

  it("응답이 실패하면 OpinetError", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => Promise.resolve({ ok: false } as Response)),
    );
    await expect(fetchNearbyStations({ location: SEOUL, fuel: "B027" })).rejects.toBeInstanceOf(OpinetError);
  });

  it("네트워크 오류면 OpinetError", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => Promise.reject(new Error("network"))),
    );
    await expect(fetchNearbyStations({ location: SEOUL, fuel: "B027" })).rejects.toBeInstanceOf(OpinetError);
  });
});

describe("fetchPriceTrend", () => {
  it("series/avgPrice/weeklyDiff/regions를 계산한다", async () => {
    stubFetch((url) => {
      if (url.includes("price-recent")) {
        return okResponse({
          RESULT: {
            OIL: [
              { DATE: "20260601", PRICE: "1650.5" },
              { DATE: "20260602", PRICE: "0" },
              { DATE: "20260607", PRICE: "1660.25" },
            ],
          },
        });
      }
      return okResponse({
        RESULT: {
          OIL: [
            { SIDOCD: "00", SIDONM: "전국", PRICE: "1655", DIFF: "1.5" },
            { SIDOCD: "01", SIDONM: "서울", PRICE: "1720.4", DIFF: "-2.3" },
            { SIDOCD: "02", SIDONM: "부산", PRICE: "0", DIFF: "0" },
          ],
        },
      });
    });

    const trend = await fetchPriceTrend("B027");

    expect(trend.series).toHaveLength(2); // 가격 0인 날 제외
    expect(trend.avgPrice).toBe(1660.25); // 가장 최근일
    expect(trend.weeklyDiff).toBeCloseTo(9.75, 2); // 1660.25 - 1650.5
    expect(trend.regions).toEqual([{ name: "서울", price: 1720.4, diff: -2.3 }]); // 전국(00)·가격0 제외
  });
});

describe("fetchStationDetail", () => {
  it("상세 행을 매핑하고 유종별 가격 맵을 만든다", async () => {
    stubFetch(() =>
      okResponse({
        RESULT: {
          OIL: [
            {
              UNI_ID: "A0001",
              OS_NM: "행복주유소",
              POLL_DIV_CO: "GSC",
              NEW_ADR: "서울시 강남구",
              VAN_ADR: "구주소",
              TEL: "02-123-4567",
              SELF_YN: "Y",
              CAR_WASH_YN: "Y",
              MAINT_YN: "N",
              CVS_YN: "Y",
              GIS_X_COOR: SEOUL_X,
              GIS_Y_COOR: SEOUL_Y,
              OIL_PRICE: [
                { PRODCD: "B027", PRICE: "1,659" },
                { PRODCD: "D047", PRICE: 1490 },
              ],
            },
          ],
        },
      }),
    );

    const detail = await fetchStationDetail("A0001");

    expect(detail.brandCode).toBe("GSC");
    expect(detail.address).toBe("서울시 강남구"); // NEW_ADR 우선
    expect(detail.isSelf).toBe(true);
    expect(detail.hasCarWash).toBe(true);
    expect(detail.hasMaintenance).toBe(false);
    expect(detail.prices).toEqual({ B027: 1659, D047: 1490 });
    expect(detail.position?.lat).toBeCloseTo(SEOUL.lat, 3);
  });

  it("결과가 비면 OpinetError", async () => {
    stubFetch(() => okResponse({ RESULT: { OIL: [] } }));
    await expect(fetchStationDetail("X")).rejects.toBeInstanceOf(OpinetError);
  });
});
