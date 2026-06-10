import { EVENTS } from "./data";

export function EventPage() {
  return (
    <div style={{ padding: "16px 20px", display: "flex", flexDirection: "column", gap: 14 }}>
      {EVENTS.map((event) => (
        <div key={event.id} style={{ borderRadius: 16, overflow: "hidden", boxShadow: "0 1px 6px rgba(0,0,0,0.06)" }}>
          <div
            style={{ height: 96, background: event.color, display: "flex", alignItems: "center", padding: "0 20px" }}
          >
            <span style={{ fontSize: 18, fontWeight: 800, color: "#FFFFFF", lineHeight: 1.3 }}>{event.title}</span>
          </div>
          <div style={{ padding: "14px 18px" }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#3182F6" }}>{event.period}</div>
            <p style={{ margin: "6px 0 0", fontSize: 14, lineHeight: 1.6, color: "#4E5968" }}>{event.desc}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
