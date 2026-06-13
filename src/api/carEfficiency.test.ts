import { afterEach, describe, expect, it, vi } from "vitest";

import { CarEfficiencyError, searchByModel } from "./carEfficiency";

function stubFetchItems(items: unknown): void {
  vi.stubGlobal(
    "fetch",
    vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: async () => ({ response: { body: { items: { item: items } } } }),
      } as unknown as Response),
    ),
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("searchByModel", () => {
  it("표준 응답에서 제조사/모델/유종/연비를 추출한다", async () => {
    stubFetchItems([
      {
        MNFCTR_NM: "현대",
        MODEL_NM: "아반떼",
        FUEL_KIND: "가솔린",
        DISPLAY_EFF: "15.2",
      },
    ]);

    const [car] = await searchByModel("아반떼");
    expect(car.maker).toBe("현대");
    expect(car.model).toBe("아반떼");
    expect(car.fuelType).toBe("가솔린");
    expect(car.fuel).toBe("B027");
    expect(car.combinedKmL).toBe(15.2);
  });

  it("경유/LPG/전기 유종을 분류하고 전기는 fuel=null", async () => {
    stubFetchItems([
      { MODEL_NM: "스타렉스", FUEL_KIND: "디젤", DISPLAY_EFF: "10.5" },
      { MODEL_NM: "봉고", FUEL_KIND: "LPG", DISPLAY_EFF: "8.0" },
      { MODEL_NM: "아이오닉", FUEL_KIND: "전기", DISPLAY_EFF: "0" },
    ]);

    const cars = await searchByModel("x");
    expect(cars.map((c) => c.fuel)).toEqual(["D047", "K015", null]);
  });

  it("model이 없는 항목은 제외하고 중복 id는 한 번만", async () => {
    stubFetchItems([
      { MODEL_NM: "아반떼", MNFCTR_NM: "현대", FUEL_KIND: "가솔린", DISPLAY_EFF: "15" },
      { MODEL_NM: "아반떼", MNFCTR_NM: "현대", FUEL_KIND: "가솔린", DISPLAY_EFF: "15" },
      { MNFCTR_NM: "기아", FUEL_KIND: "가솔린" },
    ]);

    const cars = await searchByModel("아반떼");
    expect(cars).toHaveLength(1);
  });

  it("단일 객체(item 비배열) 응답도 처리한다", async () => {
    stubFetchItems({ MODEL_NM: "쏘나타", MNFCTR_NM: "현대", FUEL_KIND: "가솔린", DISPLAY_EFF: "13.5" });
    const cars = await searchByModel("쏘나타");
    expect(cars).toHaveLength(1);
    expect(cars[0].model).toBe("쏘나타");
  });

  it("응답 실패면 CarEfficiencyError", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => Promise.resolve({ ok: false } as Response)),
    );
    await expect(searchByModel("x")).rejects.toBeInstanceOf(CarEfficiencyError);
  });
});
