import { describe, expect, it } from "vitest";

import { formatAvgPrice, formatDiff, formatDistance, formatPrice } from "./format";

describe("formatPrice", () => {
  it("천 단위 콤마와 '원'을 붙인다", () => {
    expect(formatPrice(1659)).toBe("1,659원");
    expect(formatPrice(0)).toBe("0원");
    expect(formatPrice(1234567)).toBe("1,234,567원");
  });
});

describe("formatAvgPrice", () => {
  it("소수 둘째 자리까지 표시한다", () => {
    expect(formatAvgPrice(2010.2)).toBe("2,010.20원");
    expect(formatAvgPrice(1659)).toBe("1,659.00원");
  });
});

describe("formatDiff", () => {
  it("부호 없는 절댓값을 소수 둘째 자리로 표시한다", () => {
    expect(formatDiff(-3.5)).toBe("3.50");
    expect(formatDiff(2.1)).toBe("2.10");
    expect(formatDiff(0)).toBe("0.00");
  });
});

describe("formatDistance", () => {
  it("1km 미만은 m, 이상은 km", () => {
    expect(formatDistance(320)).toBe("320m");
    expect(formatDistance(999)).toBe("999m");
    expect(formatDistance(1000)).toBe("1.0km");
    expect(formatDistance(1234)).toBe("1.2km");
  });
});
