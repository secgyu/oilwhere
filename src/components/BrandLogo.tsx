import { useState } from "react";

import { brandColor } from "../config/fuels";
import { brandAssets } from "../lib/brandAssets";
import { DropletIcon } from "./icons";

/**
 * 주유소 브랜드 로고.
 * 오피넷 브랜드코드(POLL_DIV_CD)를 회사 도메인으로 매핑해 구글 파비콘 CDN에서 불러와요.
 * 실제 로고가 확인된 브랜드만 등록하고, 그 외/로드 실패 시 브랜드 색상의 물방울로 대체돼요.
 */
const BRAND_DOMAINS: Record<string, string> = {
  SKE: "skenergy.com", // SK에너지
  GSC: "gscaltex.com", // GS칼텍스
  HDO: "hyundaioilbank.com", // 현대오일뱅크
  E1: "e1.co.kr", // E1
};

interface BrandLogoProps {
  brandCode: string;
  size: number;
}

export function BrandLogo({ brandCode, size }: BrandLogoProps) {
  const [failed, setFailed] = useState(false);

  // 우선순위: 로컬 에셋(src/assets/brands) → 구글 파비콘 → 브랜드색 물방울
  const localUrl = brandAssets[brandCode];
  const domain = BRAND_DOMAINS[brandCode];
  const src = localUrl ?? (domain != null ? `https://www.google.com/s2/favicons?domain=${domain}&sz=64` : null);
  const showLogo = src != null && !failed;

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        flexShrink: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        backgroundColor: showLogo ? "#FFFFFF" : brandColor(brandCode),
        border: showLogo ? "1px solid var(--border)" : "none",
        color: "#FFFFFF",
      }}
    >
      {showLogo ? (
        <img
          src={src}
          alt=""
          onError={() => setFailed(true)}
          style={{
            width: localUrl != null ? "82%" : "70%",
            height: localUrl != null ? "82%" : "70%",
            objectFit: "contain",
          }}
        />
      ) : (
        <DropletIcon size={Math.round(size * 0.52)} />
      )}
    </div>
  );
}
