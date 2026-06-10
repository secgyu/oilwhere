interface PlaceholderScreenProps {
  title: string;
  description?: string;
}

export function PlaceholderScreen({ title, description }: PlaceholderScreenProps) {
  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#FFFFFF" }}>
      <header
        style={{
          display: "flex",
          alignItems: "center",
          height: 56,
          padding: "0 20px",
          backgroundColor: "#FFFFFF",
        }}
      >
        <span style={{ fontSize: 19, fontWeight: 700, color: "#191F28" }}>{title}</span>
      </header>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          padding: "120px 24px",
          textAlign: "center",
        }}
      >
        <span style={{ fontSize: 17, fontWeight: 700, color: "#333D4B" }}>준비 중인 기능이에요</span>
        <span style={{ fontSize: 14, color: "#8B95A1" }}>{description ?? "곧 만나보실 수 있어요."}</span>
      </div>
    </div>
  );
}
