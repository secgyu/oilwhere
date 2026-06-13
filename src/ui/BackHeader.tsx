import { ChevronLeftIcon } from "../components/icons";

interface BackHeaderProps {
  title: string;
  onBack: () => void;
  right?: React.ReactNode;
}

export function BackHeader({ title, onBack, right }: BackHeaderProps) {
  return (
    <div
      css={{
        position: "sticky",
        top: 0,
        zIndex: 10,
        display: "flex",
        alignItems: "center",
        gap: 8,
        height: 52,
        padding: "0 12px",
        backgroundColor: "var(--surface)",
        borderBottom: "1px solid var(--line)",
      }}
    >
      <button
        type="button"
        onClick={onBack}
        aria-label="뒤로가기"
        css={{
          border: "none",
          background: "transparent",
          display: "flex",
          alignItems: "center",
          padding: 8,
          cursor: "pointer",
          color: "var(--text)",
        }}
      >
        <ChevronLeftIcon size={24} />
      </button>
      <span
        css={{
          flex: 1,
          minWidth: 0,
          fontSize: 17,
          fontWeight: 600,
          color: "var(--text)",
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        }}
      >
        {title}
      </span>
      {right}
    </div>
  );
}
