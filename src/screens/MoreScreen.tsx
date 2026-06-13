import { useState } from "react";
import type { ReactElement } from "react";

import { ChevronRightIcon, HeadsetIcon, MegaphoneIcon, QuestionIcon, SettingsIcon } from "../components/icons";
import { MoreSubPage } from "./more/MoreSubPage";
import type { MorePageKey } from "./more/types";

const APP_VERSION = "1.0.0";

interface ServiceItem {
  key: MorePageKey;
  label: string;
  Icon: (props: { size?: number; color?: string }) => ReactElement;
}

const SERVICE_ITEMS: ServiceItem[] = [
  { key: "notice", label: "공지사항", Icon: MegaphoneIcon },
  { key: "faq", label: "자주 묻는 질문", Icon: QuestionIcon },
  { key: "support", label: "고객센터", Icon: HeadsetIcon },
  { key: "settings", label: "앱 설정", Icon: SettingsIcon },
];

const INFO_ITEMS: { key: MorePageKey; label: string }[] = [
  { key: "terms", label: "이용약관" },
  { key: "privacy", label: "개인정보 처리방침" },
  { key: "location-terms", label: "위치기반 서비스 이용약관" },
];

export function MoreScreen() {
  const [page, setPage] = useState<MorePageKey | null>(null);

  if (page != null) {
    return <MoreSubPage page={page} onBack={() => setPage(null)} />;
  }

  return (
    <div
      css={{
        minHeight: "100dvh",
        backgroundColor: "var(--bg)",
        paddingBottom: "calc(80px + env(safe-area-inset-bottom))",
      }}
    >
      <header
        css={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: 56,
          padding: "0 20px",
        }}
      >
        <span css={{ fontSize: 20, fontWeight: 700, color: "var(--text)" }}>더보기</span>
        <IconButton label="설정" onClick={() => setPage("settings")}>
          <SettingsIcon size={22} color="var(--text-sub)" />
        </IconButton>
      </header>

      <Section title="서비스">
        {SERVICE_ITEMS.map((item) => (
          <Row
            key={item.key}
            leading={<item.Icon size={22} color="var(--primary)" />}
            label={item.label}
            onClick={() => setPage(item.key)}
          />
        ))}
      </Section>

      <Section title="정보">
        {INFO_ITEMS.map((item) => (
          <Row key={item.key} label={item.label} onClick={() => setPage(item.key)} />
        ))}
        <Row label="버전 정보" value={APP_VERSION} />
      </Section>
    </div>
  );
}

function IconButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      css={{ border: "none", background: "transparent", padding: 4, cursor: "pointer", display: "flex" }}
    >
      {children}
    </button>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div css={{ marginTop: 8 }}>
      <div css={{ padding: "16px 20px 4px", fontSize: 13, fontWeight: 700, color: "var(--text-muted)" }}>{title}</div>
      <div>{children}</div>
    </div>
  );
}

interface RowProps {
  label: string;
  leading?: React.ReactNode;
  value?: string;
  onClick?: () => void;
}

function Row({ label, leading, value, onClick }: RowProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      css={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        width: "100%",
        textAlign: "left",
        border: "none",
        background: "transparent",
        padding: "14px 20px",
        cursor: value != null ? "default" : "pointer",
      }}
    >
      {leading != null && <span css={{ display: "flex", flexShrink: 0 }}>{leading}</span>}
      <span css={{ flex: 1, fontSize: 15, fontWeight: 500, color: "var(--text)" }}>{label}</span>
      {value != null ? (
        <span css={{ fontSize: 14, color: "var(--text-muted)" }}>{value}</span>
      ) : (
        <ChevronRightIcon size={18} color="var(--icon-faint)" />
      )}
    </button>
  );
}
