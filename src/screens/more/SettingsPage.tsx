import { useState } from "react";

export function SettingsPage() {
  const [push, setPush] = useState(true);
  const [location, setLocation] = useState(true);
  const [marketing, setMarketing] = useState(false);

  return (
    <div style={{ padding: "8px 0" }}>
      <SettingsGroup title="알림">
        <ToggleRow label="푸시 알림" desc="가격 변동, 이벤트 소식을 받아요" on={push} onChange={setPush} />
        <ToggleRow
          label="마케팅 정보 수신"
          desc="혜택·프로모션 알림을 받아요"
          on={marketing}
          onChange={setMarketing}
          last
        />
      </SettingsGroup>

      <SettingsGroup title="이용 설정">
        <ToggleRow
          label="위치 기반 추천"
          desc="현재 위치로 주변 주유소를 추천해요"
          on={location}
          onChange={setLocation}
          last
        />
      </SettingsGroup>

      <SettingsGroup title="기타">
        <ActionRow label="캐시 삭제" value="2.4MB" />
        <ActionRow label="로그아웃" danger last />
      </SettingsGroup>
    </div>
  );
}

function SettingsGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginTop: 8 }}>
      <div style={{ padding: "16px 20px 6px", fontSize: 13, fontWeight: 700, color: "#8B95A1" }}>{title}</div>
      <div>{children}</div>
    </div>
  );
}

function ToggleRow({
  label,
  desc,
  on,
  onChange,
  last,
}: {
  label: string;
  desc?: string;
  on: boolean;
  onChange: (next: boolean) => void;
  last?: boolean;
}) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        padding: "14px 20px",
        borderBottom: last ? "none" : "1px solid #F2F4F6",
      }}
    >
      <div>
        <div style={{ fontSize: 15, fontWeight: 500, color: "#191F28" }}>{label}</div>
        {desc != null && <div style={{ marginTop: 2, fontSize: 12, color: "#B0B8C1" }}>{desc}</div>}
      </div>
      <Toggle on={on} onChange={onChange} />
    </div>
  );
}

function Toggle({ on, onChange }: { on: boolean; onChange: (next: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
      style={{
        width: 48,
        height: 28,
        borderRadius: 14,
        border: "none",
        cursor: "pointer",
        backgroundColor: on ? "#3182F6" : "#D1D6DB",
        position: "relative",
        flexShrink: 0,
        transition: "background-color 0.2s",
      }}
    >
      <span
        style={{
          position: "absolute",
          top: 3,
          left: on ? 23 : 3,
          width: 22,
          height: 22,
          borderRadius: 11,
          backgroundColor: "#FFFFFF",
          boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
          transition: "left 0.2s",
        }}
      />
    </button>
  );
}

function ActionRow({
  label,
  value,
  danger,
  last,
}: {
  label: string;
  value?: string;
  danger?: boolean;
  last?: boolean;
}) {
  return (
    <button
      type="button"
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        width: "100%",
        textAlign: "left",
        border: "none",
        background: "transparent",
        padding: "15px 20px",
        cursor: "pointer",
        borderBottom: last ? "none" : "1px solid #F2F4F6",
      }}
    >
      <span style={{ fontSize: 15, fontWeight: 500, color: danger ? "#F04452" : "#191F28" }}>{label}</span>
      {value != null && <span style={{ fontSize: 14, color: "#B0B8C1" }}>{value}</span>}
    </button>
  );
}
