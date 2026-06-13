import { Button } from "../../ui/Button";

interface ActionBarProps {
  tel: string;
  canNavigate: boolean;
  onCall: () => void;
  onDirections: () => void;
}

/** 화면 하단에 고정된 전화하기/길찾기 액션바. */
export function ActionBar({ tel, canNavigate, onCall, onDirections }: ActionBarProps) {
  const hasTel = tel.trim().length > 0;
  return (
    <div
      css={{
        position: "fixed",
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 20,
        display: "flex",
        gap: 8,
        padding: "12px 16px max(16px, calc(env(safe-area-inset-bottom) + 12px))",
        backgroundColor: "var(--surface)",
        borderTop: "1px solid var(--line)",
      }}
    >
      <Button
        type="button"
        variant="outline"
        onClick={onCall}
        disabled={!hasTel}
        css={{ flex: 1, fontSize: 16, padding: "14px 0", "&:disabled": { color: "var(--icon-faint)" } }}
      >
        전화하기
      </Button>
      <Button
        type="button"
        variant="primary"
        onClick={onDirections}
        disabled={!canNavigate}
        css={{ flex: 1.6, fontSize: 16, padding: "14px 0", "&:disabled": { backgroundColor: "var(--icon-faint)" } }}
      >
        길찾기
      </Button>
    </div>
  );
}
