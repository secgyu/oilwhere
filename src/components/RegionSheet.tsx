import { REGION_GROUPS, REGIONS, type Region } from "../config/regions";
import { PinIcon } from "./icons";

interface RegionSheetProps {
  open: boolean;
  /** 현재 선택된 지역 id (GPS 사용 중이면 null) */
  selectedId: string | null;
  onClose: () => void;
  onSelectRegion: (region: Region) => void;
  onUseGps: () => void;
}

export function RegionSheet({ open, selectedId, onClose, onSelectRegion, onUseGps }: RegionSheetProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 200,
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-end",
      }}
    >
      <div onClick={onClose} style={{ position: "absolute", inset: 0, backgroundColor: "rgba(0,0,0,0.4)" }} />
      <div
        style={{
          position: "relative",
          width: "100%",
          maxWidth: 480,
          maxHeight: "76vh",
          backgroundColor: "#FFFFFF",
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        <div style={{ padding: "16px 20px 8px" }}>
          <div
            style={{
              width: 40,
              height: 4,
              borderRadius: 2,
              backgroundColor: "#E5E8EB",
              margin: "0 auto 16px",
            }}
          />
          <span style={{ fontSize: 18, fontWeight: 700, color: "#191F28" }}>지역 선택</span>
        </div>

        <div style={{ overflowY: "auto", padding: "0 12px 24px" }}>
          <RegionRow
            label="현재 위치로 찾기"
            highlighted={selectedId == null}
            icon
            onClick={() => {
              onUseGps();
              onClose();
            }}
          />

          {REGION_GROUPS.map((group) => (
            <div key={group}>
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: "#8B95A1",
                  padding: "16px 12px 6px",
                }}
              >
                {group}
              </div>
              {REGIONS.filter((region) => region.group === group).map((region) => (
                <RegionRow
                  key={region.id}
                  label={region.label}
                  highlighted={region.id === selectedId}
                  onClick={() => {
                    onSelectRegion(region);
                    onClose();
                  }}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function RegionRow({
  label,
  highlighted,
  icon,
  onClick,
}: {
  label: string;
  highlighted: boolean;
  icon?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        width: "100%",
        border: "none",
        background: highlighted ? "#E8F3FF" : "transparent",
        borderRadius: 10,
        padding: "13px 12px",
        cursor: "pointer",
        textAlign: "left",
      }}
    >
      {icon && <PinIcon size={18} color="#3182F6" />}
      <span
        style={{
          fontSize: 15,
          fontWeight: highlighted ? 700 : 500,
          color: highlighted ? "#3182F6" : "#333D4B",
        }}
      >
        {label}
      </span>
    </button>
  );
}
