import type { LatLng } from "./lib/coords";

/** 목록에 표시할 주유소 한 곳의 정보 */
export interface Station {
  id: string;
  name: string;
  brandCode: string;
  price: number;
  /** 현재 위치로부터의 거리(미터) */
  distance: number;
  position: LatLng;
  isSelf: boolean;
}

/** 주유소 상세 정보 */
export interface StationDetail {
  id: string;
  name: string;
  brandCode: string;
  address: string;
  tel: string;
  isSelf: boolean;
  hasCarWash: boolean;
  hasMaintenance: boolean;
  hasConvenienceStore: boolean;
  position: LatLng | null;
  /** 유종코드 -> 가격 */
  prices: Record<string, number>;
}
