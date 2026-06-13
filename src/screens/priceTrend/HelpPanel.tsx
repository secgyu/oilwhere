import { DOWN_COLOR, UP_COLOR } from "../../components/PriceDelta";

/** 유가추이 화면 사용법 안내 패널. */
export function HelpPanel() {
  return (
    <div
      css={{
        margin: "0 20px 4px",
        padding: 16,
        backgroundColor: "var(--fill)",
        borderRadius: 12,
        fontSize: 13,
        lineHeight: 1.7,
        color: "var(--text-sub)",
      }}
    >
      <div css={{ fontWeight: 700, color: "var(--text-strong)", marginBottom: 6 }}>유가추이는 이렇게 봐요</div>
      <div>• 데이터 출처는 오피넷(한국석유공사)이에요.</div>
      <div>• 전국 그래프는 최근 일별 평균가 추이예요. 기간은 7·5·3일로 바꿀 수 있어요.</div>
      <div>• 지역을 고르면 해당 시도의 현재 평균가와 전일 대비 변동을 보여줘요.</div>
      <div>
        • 색상은 <span css={{ color: DOWN_COLOR, fontWeight: 700 }}>하락</span> /{" "}
        <span css={{ color: UP_COLOR, fontWeight: 700 }}>상승</span>을 뜻해요.
      </div>
    </div>
  );
}
