/** 가격을 "1,659원" 형태로 표시해요. */
export function formatPrice(price: number): string {
  return `${price.toLocaleString("ko-KR")}원`;
}

/** 평균가를 "2,010.20원"처럼 소수 둘째 자리까지 표시해요. (일별 변동이 1원 미만이라 소수가 필요해요) */
export function formatAvgPrice(price: number): string {
  return `${price.toLocaleString("ko-KR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}원`;
}

/** 등락폭을 소수 둘째 자리까지 표시해요. (부호 없는 절댓값) */
export function formatDiff(diff: number): string {
  return Math.abs(diff).toLocaleString("ko-KR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** 거리를 "320m" 또는 "1.2km" 형태로 표시해요. */
export function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${Math.round(meters)}m`;
  }
  return `${(meters / 1000).toFixed(1)}km`;
}
