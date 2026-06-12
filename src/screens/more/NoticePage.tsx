import { NOTICES } from "./data";

export function NoticePage() {
  return (
    <div style={{ padding: "8px 20px" }}>
      {NOTICES.map((notice) => (
        <div key={notice.id} style={{ padding: "18px 0", borderBottom: "1px solid var(--line)" }}>
          <div style={{ fontSize: 16, fontWeight: 700, color: "var(--text)" }}>{notice.title}</div>
          <div style={{ marginTop: 4, fontSize: 12, color: "var(--text-faint)" }}>{notice.date}</div>
          <p style={{ margin: "10px 0 0", fontSize: 14, lineHeight: 1.6, color: "var(--text-sub)" }}>{notice.body}</p>
        </div>
      ))}
    </div>
  );
}
