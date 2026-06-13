import type { LatLng } from "../../lib/coords";
import { NAV_PROVIDERS, openNavigation } from "../../lib/directions";
import { Button } from "../../ui/Button";

interface DirectionsSheetProps {
  name: string;
  position: LatLng;
  onClose: () => void;
}

/** 길찾기 앱(provider)을 고르는 하단 시트. */
export function DirectionsSheet({ name, position, onClose }: DirectionsSheetProps) {
  return (
    <>
      <div onClick={onClose} css={{ position: "fixed", inset: 0, zIndex: 100, backgroundColor: "rgba(0,0,0,0.4)" }} />
      <div
        css={{
          position: "fixed",
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 101,
          backgroundColor: "var(--surface)",
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
          padding: "20px 16px calc(16px + env(safe-area-inset-bottom))",
        }}
      >
        <div css={{ fontSize: 17, fontWeight: 700, color: "var(--text)", marginBottom: 12, padding: "0 4px" }}>
          어떤 앱으로 길을 안내할까요?
        </div>
        <div css={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {NAV_PROVIDERS.map((provider) => (
            <button
              key={provider.id}
              type="button"
              onClick={() => {
                openNavigation(provider.id, name, position);
                onClose();
              }}
              css={{
                border: "1px solid var(--border)",
                borderRadius: 12,
                backgroundColor: "var(--surface)",
                color: "var(--text)",
                fontSize: 16,
                fontWeight: 700,
                padding: "16px 0",
                cursor: "pointer",
              }}
            >
              {provider.label}
            </button>
          ))}
          <Button
            type="button"
            variant="secondary"
            fullWidth
            onClick={onClose}
            css={{ marginTop: 4, padding: "16px 0", fontSize: 16 }}
          >
            취소
          </Button>
        </div>
      </div>
    </>
  );
}
