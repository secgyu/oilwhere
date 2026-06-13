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
      <button
        type="button"
        onClick={onCall}
        disabled={!hasTel}
        css={{
          flex: 1,
          border: "1px solid var(--border)",
          borderRadius: 12,
          backgroundColor: "var(--surface)",
          color: hasTel ? "var(--text-strong)" : "var(--icon-faint)",
          fontSize: 16,
          fontWeight: 700,
          padding: "14px 0",
          cursor: hasTel ? "pointer" : "default",
        }}
      >
        전화하기
      </button>
      <button
        type="button"
        onClick={onDirections}
        disabled={!canNavigate}
        css={{
          flex: 1.6,
          border: "none",
          borderRadius: 12,
          backgroundColor: canNavigate ? "var(--primary)" : "var(--icon-faint)",
          color: "var(--on-accent)",
          fontSize: 16,
          fontWeight: 700,
          padding: "14px 0",
          cursor: canNavigate ? "pointer" : "default",
        }}
      >
        길찾기
      </button>
    </div>
  );
}
