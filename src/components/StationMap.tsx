import { useEffect, useRef, useState } from "react";

import type { LatLng } from "../lib/coords";
import type { Station } from "../types";
import { loadNaverMaps } from "../lib/naverMap";
import { RefreshIcon } from "./icons";

const CLIENT_ID = import.meta.env.VITE_NAVER_MAP_CLIENT_ID as string | undefined;

interface StationMapProps {
  center: LatLng;
  stations: Station[];
  highlightId?: string;
  cheapestId?: string;
  height?: number | string;
  onSelectStation?: (stationId: string) => void;
  userLocation?: LatLng | null;
  showCurrentLocation?: boolean;
  onSearchHere?: (center: LatLng) => void;
  searchButtonOffsetTop?: number;
  recenterSignal?: number;
  fitMinZoom?: number;
  centerOffsetY?: number;
  fitBottomPadding?: number;
}

function currentLocationHtml(): string {
  return `<div style="transform:translate(-50%,-50%);width:18px;height:18px;border-radius:50%;background:#3182F6;border:3px solid #fff;box-shadow:0 0 0 2px rgba(49,130,246,0.4)"></div>`;
}

function priceHtml(station: Station, cheapest: boolean, highlighted: boolean): string {
  const accent = cheapest ? "#0DAA5A" : "#FFFFFF";
  const textColor = cheapest ? "#FFFFFF" : "#191F28";
  const badge = cheapest
    ? `<div style="font-size:10px;font-weight:700;color:#fff;margin-bottom:1px;">최저가</div>`
    : "";
  const ring = highlighted ? "border:2px solid #3182F6;" : "";

  return `<div style="transform: translate(-50%, -100%); display:flex; flex-direction:column; align-items:center;">
    <div style="
      white-space:nowrap;
      background:${accent};
      color:${textColor};
      font-size:13px;
      font-weight:800;
      padding:5px 10px;
      border-radius:14px;
      box-shadow:0 2px 8px rgba(0,0,0,0.18);
      text-align:center;
      ${ring}
    ">${badge}${station.price.toLocaleString("ko-KR")}</div>
    <div style="
      width:0;height:0;
      border-left:5px solid transparent;
      border-right:5px solid transparent;
      border-top:7px solid ${accent};
      margin-top:-1px;
    "></div>
  </div>`;
}

export function StationMap({
  center,
  stations,
  highlightId,
  cheapestId,
  height = 220,
  onSelectStation,
  userLocation,
  showCurrentLocation = true,
  onSearchHere,
  searchButtonOffsetTop = 16,
  recenterSignal = 0,
  fitMinZoom,
  centerOffsetY = 0,
  fitBottomPadding = 60,
}: StationMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<naver.maps.Map | null>(null);
  const markersRef = useRef<naver.maps.Marker[]>([]);
  const userMovedRef = useRef(false);
  const [ready, setReady] = useState(false);
  const [moved, setMoved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dot = userLocation ?? center;

  useEffect(() => {
    if (!CLIENT_ID) {
      setError("네이버 지도 키(VITE_NAVER_MAP_CLIENT_ID)가 설정되지 않았어요.");
      return;
    }

    let cancelled = false;
    loadNaverMaps(CLIENT_ID)
      .then((maps) => {
        if (cancelled || containerRef.current == null || mapRef.current != null) return;
        mapRef.current = new maps.Map(containerRef.current, {
          center: new maps.LatLng(center.lat, center.lng),
          zoom: 15,
          zoomControl: false,
        });
        setReady(true);
      })
      .catch((e: unknown) => {
        if (!cancelled) setError(e instanceof Error ? e.message : "지도를 불러오지 못했어요.");
      });

    return () => {
      cancelled = true;
    };
    // 최초 1회만 초기화해요. center 변경은 아래 마커 effect에서 반영돼요.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 사용자가 손으로 지도를 움직이기 시작할 때만 "이 지역에서 재검색" 버튼을 띄워요.
  // (fitBounds 등 프로그램적 이동은 dragstart를 발생시키지 않으므로 오작동하지 않아요.)
  useEffect(() => {
    const maps = window.naver?.maps;
    const map = mapRef.current;
    if (!ready || maps == null || map == null || onSearchHere == null) return;

    const listener = maps.Event.addListener(map, "dragstart", () => {
      userMovedRef.current = true;
      setMoved(true);
    });
    return () => maps.Event.removeListener(listener);
  }, [ready, onSearchHere]);

  useEffect(() => {
    const maps = window.naver?.maps;
    const map = mapRef.current;
    if (!ready || maps == null || map == null) return;

    userMovedRef.current = false;
    setMoved(false);
    map.setCenter(new maps.LatLng(dot.lat, dot.lng));
    map.setZoom(15);
    if (centerOffsetY) map.panBy(new maps.Point(0, centerOffsetY));
    // recenterSignal로만 트리거해요.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recenterSignal]);

  useEffect(() => {
    const maps = window.naver?.maps;
    const map = mapRef.current;
    if (!ready || maps == null || map == null) return;

    markersRef.current.forEach((marker) => marker.setMap(null));
    markersRef.current = [];

    const here = new maps.LatLng(dot.lat, dot.lng);
    const bounds = new maps.LatLngBounds(here, here);
    const fitPoints: naver.maps.LatLng[] = [];

    if (showCurrentLocation) {
      const currentMarker = new maps.Marker({
        position: here,
        map,
        icon: { content: currentLocationHtml(), anchor: new maps.Point(0, 0) },
        clickable: false,
        zIndex: 50,
      });
      markersRef.current.push(currentMarker);
      fitPoints.push(here);
    }

    stations.forEach((station) => {
      const position = new maps.LatLng(station.position.lat, station.position.lng);
      const marker = new maps.Marker({
        position,
        map,
        title: station.name,
        icon: {
          content: priceHtml(station, station.id === cheapestId, station.id === highlightId),
          anchor: new maps.Point(0, 0),
        },
      });
      if (onSelectStation != null) {
        maps.Event.addListener(marker, "click", () => onSelectStation(station.id));
      }
      markersRef.current.push(marker);
      bounds.extend(position);
      fitPoints.push(position);
    });

    if (userMovedRef.current) return;

    if (showCurrentLocation && highlightId == null) {
      map.setCenter(here);
      map.setZoom(fitMinZoom ?? 15);
      if (centerOffsetY) map.panBy(new maps.Point(0, centerOffsetY));
    } else if (fitPoints.length >= 2) {
      map.fitBounds(bounds, { top: 80, right: 48, bottom: fitBottomPadding, left: 48 });
    } else {
      map.setCenter(fitPoints[0] ?? here);
      map.setZoom(15);
      if (centerOffsetY) map.panBy(new maps.Point(0, centerOffsetY));
    }
  }, [
    ready,
    dot.lat,
    dot.lng,
    stations,
    highlightId,
    cheapestId,
    onSelectStation,
    showCurrentLocation,
    fitMinZoom,
    centerOffsetY,
    fitBottomPadding,
  ]);

  if (error != null) {
    return (
      <div
        css={{
          width: "100%",
          height,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 24,
          textAlign: "center",
          color: "var(--text-muted)",
          fontSize: 13,
          lineHeight: 1.5,
          background: "var(--fill)",
        }}
        aria-label="지도 오류"
      >
        {error}
      </div>
    );
  }

  const handleSearchHere = () => {
    const map = mapRef.current;
    if (map == null || onSearchHere == null) return;
    const c = map.getCenter() as naver.maps.LatLng;
    onSearchHere({ lat: c.lat(), lng: c.lng() });
    setMoved(false);
  };

  return (
    <div css={{ position: "relative", width: "100%", height }}>
      <div ref={containerRef} css={{ width: "100%", height: "100%", zIndex: 0 }} aria-label="주유소 지도" />
      {onSearchHere != null && moved && (
        <button
          type="button"
          onClick={handleSearchHere}
          css={{
            position: "absolute",
            top: searchButtonOffsetTop,
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 40,
            display: "flex",
            alignItems: "center",
            gap: 6,
            border: "none",
            borderRadius: 999,
            background: "#FFFFFF",
            color: "#3182F6",
            fontSize: 14,
            fontWeight: 700,
            padding: "10px 16px",
            boxShadow: "0 4px 14px rgba(0,0,0,0.2)",
            cursor: "pointer",
            whiteSpace: "nowrap",
          }}
        >
          <RefreshIcon size={16} color="#3182F6" />이 지역에서 재검색
        </button>
      )}
    </div>
  );
}
