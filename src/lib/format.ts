/** 가격을 "1,659원" 형태로 표시해요. */
export function formatPrice(price: number): string {
  return `${price.toLocaleString("ko-KR")}원`;
}

/** 거리를 "320m" 또는 "1.2km" 형태로 표시해요. */
export function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${Math.round(meters)}m`;
  }
  return `${(meters / 1000).toFixed(1)}km`;
}
