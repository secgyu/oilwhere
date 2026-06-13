import { Button } from "./Button";

interface StateMessageProps {
  children: React.ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  padding?: string;
}

export function StateMessage({ children, actionLabel, onAction, padding = "48px 24px" }: StateMessageProps) {
  return (
    <div
      css={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 16,
        padding,
        textAlign: "center",
        color: "var(--text-muted)",
        fontSize: 15,
      }}
    >
      <div>{children}</div>
      {actionLabel != null && onAction != null && (
        <Button
          type="button"
          variant="secondary"
          onClick={onAction}
          css={{ borderRadius: 10, padding: "10px 18px", fontSize: 14, color: "var(--text-strong)" }}
        >
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
