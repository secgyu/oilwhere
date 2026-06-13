export interface ChartPoint {
  x: number;
  y: number;
}

/** 점 배열을 SVG path의 "M/L" 라인 문자열로 변환해요. (좌표는 소수 첫째 자리로 반올림) */
export function toLinePath(points: ChartPoint[]): string {
  return points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
}
