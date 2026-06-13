interface ScreenHeaderProps {
  title: string;
  action?: React.ReactNode;
}

export function ScreenHeader({ title, action }: ScreenHeaderProps) {
  return (
    <header
      css={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        height: 56,
        padding: "0 20px",
      }}
    >
      <span css={{ fontSize: 20, fontWeight: 700, color: "var(--text)" }}>{title}</span>
      {action}
    </header>
  );
}
