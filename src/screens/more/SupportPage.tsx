import { Button } from "../../ui/Button";

export function SupportPage() {
  return (
    <div css={{ padding: "20px" }}>
      <div css={{ fontSize: 16, fontWeight: 700, color: "var(--text)" }}>무엇을 도와드릴까요?</div>
      <p css={{ margin: "6px 0 20px", fontSize: 14, lineHeight: 1.6, color: "var(--text-muted)" }}>
        궁금한 점이 있으면 아래로 문의해 주세요. 영업일 기준 1일 이내에 답변드려요.
      </p>

      <div css={{ border: "1px solid var(--border)", borderRadius: 14, overflow: "hidden" }}>
        <ContactRow label="고객센터 전화" value="1588-0000" />
        <ContactRow label="이메일 문의" value="help@oilwhere.app" />
        <ContactRow label="운영 시간" value="평일 09:00 ~ 18:00" last />
      </div>

      <Button type="button" variant="primary" fullWidth css={{ marginTop: 20, padding: "15px 0", fontSize: 16 }}>
        1:1 문의하기
      </Button>
    </div>
  );
}

function ContactRow({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <div
      css={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "15px 16px",
        borderBottom: last ? "none" : "1px solid var(--line)",
      }}
    >
      <span css={{ fontSize: 14, color: "var(--text-muted)" }}>{label}</span>
      <span css={{ fontSize: 15, fontWeight: 600, color: "var(--text)" }}>{value}</span>
    </div>
  );
}
