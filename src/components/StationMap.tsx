import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useRef } from "react";

import type { LatLng } from "../lib/coords";
import type { Station } from "../types";

interface StationMapProps {
  center: LatLng;
  stations: Station[];
  /** 강조할 주유소 id (상세 화면용) */
  highlightId?: string;
  /** 최저가로 강조할 주유소 id (말풍선에 '최저가' 라벨 표시) */
  cheapestId?: string;
  /** 지도 높이. 숫자는 px, 문자열은 CSS 값으로 사용해요. (예: "100%") */
  height?: number | string;
  onSelectStation?: (stationId: string) => void;
}

function currentLocationIcon(): L.DivIcon {
  return L.divIcon({
    className: "",
    html: `<div style="width:18px;height:18px;border-radius:50%;background:#3182F6;border:3px solid #fff;box-shadow:0 0 0 2px rgba(49,130,246,0.4)"></div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  });
}

function priceIcon(station: Station, cheapest: boolean, highlighted: boolean): L.DivIcon {
  const accent = cheapest ? "#0DAA5A" : "#FFFFFF";
  const textColor = cheapest ? "#FFFFFF" : "#191F28";
  const badge = cheapest
    ? `<div style="font-size:10px;font-weight:700;color:#fff;margin-bottom:1px;">최저가</div>`
    : "";
  const ring = highlighted ? "border:2px solid #3182F6;" : "";

  return L.divIcon({
    className: "",
    html: `<div style="transform: translate(-50%, -100%); display:flex; flex-direction:column; align-items:center;">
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
    </div>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}

export function StationMap({
  center,
  stations,
  highlightId,
  cheapestId,
  height = 220,
  onSelectStation,
}: StationMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.Layer[]>([]);

  useEffect(() => {
    if (containerRef.current == null || mapRef.current != null) return;

    const map = L.map(containerRef.current, {
      center: [center.lat, center.lng],
      zoom: 14,
      attributionControl: true,
      zoomControl: false,
    });
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "&copy; OpenStreetMap",
    }).addTo(map);
    mapRef.current = map;

    // 컨테이너가 100% 높이로 렌더된 직후 타일 크기를 재계산해요.
    const resizeTimer = window.setTimeout(() => map.invalidateSize(), 0);

    return () => {
      window.clearTimeout(resizeTimer);
      map.remove();
      mapRef.current = null;
    };
  }, [center.lat, center.lng]);

  useEffect(() => {
    const map = mapRef.current;
    if (map == null) return;

    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current = [];

    const currentMarker = L.marker([center.lat, center.lng], {
      icon: currentLocationIcon(),
      interactive: false,
    }).addTo(map);
    markersRef.current.push(currentMarker);

    const bounds = L.latLngBounds([[center.lat, center.lng]]);

    stations.forEach((station) => {
      const marker = L.marker([station.position.lat, station.position.lng], {
        icon: priceIcon(station, station.id === cheapestId, station.id === highlightId),
        title: station.name,
      }).addTo(map);
      if (onSelectStation != null) {
        marker.on("click", () => onSelectStation(station.id));
      }
      markersRef.current.push(marker);
      bounds.extend([station.position.lat, station.position.lng]);
    });

    if (stations.length > 0) {
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 15 });
    } else {
      map.setView([center.lat, center.lng], 14);
    }
  }, [center.lat, center.lng, stations, highlightId, cheapestId, onSelectStation]);

  return <div ref={containerRef} style={{ width: "100%", height, zIndex: 0 }} aria-label="주유소 지도" />;
}
