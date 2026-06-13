import { describe, expect, it } from "vitest";

import { toLinePath } from "./chart";

describe("toLinePath", () => {
  it("빈 배열은 빈 문자열", () => {
    expect(toLinePath([])).toBe("");
  });

  it("첫 점은 M, 이후는 L", () => {
    expect(toLinePath([{ x: 0, y: 10 }])).toBe("M 0.0 10.0");
    expect(
      toLinePath([
        { x: 0, y: 0 },
        { x: 10, y: 20 },
        { x: 20, y: 5 },
      ]),
    ).toBe("M 0.0 0.0 L 10.0 20.0 L 20.0 5.0");
  });

  it("소수 첫째 자리로 반올림한다", () => {
    expect(toLinePath([{ x: 1.234, y: 5.678 }])).toBe("M 1.2 5.7");
  });
});
