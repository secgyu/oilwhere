export function SupportPage() {
  return (
    <div style={{ padding: "20px" }}>
      <div style={{ fontSize: 16, fontWeight: 700, color: "var(--text)" }}>무엇을 도와드릴까요?</div>
      <p style={{ margin: "6px 0 20px", fontSize: 14, lineHeight: 1.6, color: "var(--text-muted)" }}>
        궁금한 점이 있으면 아래로 문의해 주세요. 영업일 기준 1일 이내에 답변드려요.
      </p>

      <div style={{ border: "1px solid var(--border)", borderRadius: 14, overflow: "hidden" }}>
        <ContactRow label="고객센터 전화" value="1588-0000" />
        <ContactRow label="이메일 문의" value="help@oilwhere.app" />
        <ContactRow label="운영 시간" value="평일 09:00 ~ 18:00" last />
      </div>

      <button
        type="button"
        style={{
          marginTop: 20,
          width: "100%",
          border: "none",
          borderRadius: 12,
          backgroundColor: "var(--primary)",
          color: "var(--on-accent)",
          fontSize: 16,
          fontWeight: 700,
          padding: "15px 0",
          cursor: "pointer",
        }}
      >
        1:1 문의하기
      </button>
    </div>
  );
}

function ContactRow({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "15px 16px",
        borderBottom: last ? "none" : "1px solid var(--line)",
      }}
    >
      <span style={{ fontSize: 14, color: "var(--text-muted)" }}>{label}</span>
      <span style={{ fontSize: 15, fontWeight: 600, color: "var(--text)" }}>{value}</span>
    </div>
  );
}
