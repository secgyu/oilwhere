import { BellIcon } from "../../components/icons";

export function NotificationsPage() {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 14,
        padding: "96px 32px",
        textAlign: "center",
      }}
    >
      <div
        style={{
          width: 64,
          height: 64,
          borderRadius: 32,
          backgroundColor: "#F2F4F6",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <BellIcon size={30} color="#B0B8C1" />
      </div>
      <div style={{ fontSize: 17, fontWeight: 700, color: "#333D4B" }}>받은 알림이 없어요</div>
      <div style={{ fontSize: 14, lineHeight: 1.6, color: "#8B95A1" }}>
        가격 변동이나 이벤트 소식이 도착하면
        <br />
        여기에서 알려드릴게요.
      </div>
    </div>
  );
}
