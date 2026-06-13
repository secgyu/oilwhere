import { useState } from "react";

import { brandColor } from "../config/fuels";
import { brandAssets } from "../lib/brandAssets";
import { DropletIcon } from "./icons";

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

  const localUrl = brandAssets[brandCode];
  const domain = BRAND_DOMAINS[brandCode];
  const src = localUrl ?? (domain != null ? `https://www.google.com/s2/favicons?domain=${domain}&sz=64` : null);
  const showLogo = src != null && !failed;

  return (
    <div
      css={{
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
          css={{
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
