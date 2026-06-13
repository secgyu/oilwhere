import { describe, expect, it } from "vitest";

import type { Station } from "../types";
import { cheapestStationId } from "./nearby";

function station(id: string, price: number): Station {
  return {
    id,
    name: id,
    brandCode: "ETC",
    price,
    distance: 0,
    position: { lat: 37.5, lng: 127 },
    isSelf: false,
  };
}

describe("cheapestStationId", () => {
  it("빈 목록은 undefined", () => {
    expect(cheapestStationId([])).toBeUndefined();
  });

  it("가장 저렴한 주유소 id를 반환한다", () => {
    const stations = [station("a", 1700), station("b", 1650), station("c", 1680)];
    expect(cheapestStationId(stations)).toBe("b");
  });

  it("최저가가 여러 곳이면 먼저 나온 곳을 유지한다", () => {
    const stations = [station("a", 1650), station("b", 1650)];
    expect(cheapestStationId(stations)).toBe("a");
  });

  it("주유소가 하나면 그 id", () => {
    expect(cheapestStationId([station("only", 1999)])).toBe("only");
  });
});
