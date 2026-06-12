import { ChevronLeftIcon } from "../../components/icons";
import { ArticlePage } from "./ArticlePage";
import { EventPage } from "./EventPage";
import { FaqPage } from "./FaqPage";
import { NoticePage } from "./NoticePage";
import { NotificationsPage } from "./NotificationsPage";
import { SettingsPage } from "./SettingsPage";
import { SupportPage } from "./SupportPage";
import { MORE_TITLES, type MorePageKey } from "./types";

interface MoreSubPageProps {
  page: MorePageKey;
  onBack: () => void;
}

export function MoreSubPage({ page, onBack }: MoreSubPageProps) {
  return (
    <div
      style={{
        minHeight: "100dvh",
        backgroundColor: "#FFFFFF",
        paddingBottom: "calc(80px + env(safe-area-inset-bottom))",
      }}
    >
      <SubHeader title={MORE_TITLES[page]} onBack={onBack} />
      {page === "notifications" && <NotificationsPage />}
      {page === "notice" && <NoticePage />}
      {page === "event" && <EventPage />}
      {page === "faq" && <FaqPage />}
      {page === "support" && <SupportPage />}
      {page === "settings" && <SettingsPage />}
      {(page === "terms" || page === "privacy" || page === "location-terms") && <ArticlePage page={page} />}
    </div>
  );
}

function SubHeader({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <div
      style={{
        position: "sticky",
        top: 0,
        zIndex: 10,
        display: "flex",
        alignItems: "center",
        gap: 8,
        height: 52,
        padding: "0 12px",
        backgroundColor: "#FFFFFF",
        borderBottom: "1px solid #F2F4F6",
      }}
    >
      <button
        type="button"
        onClick={onBack}
        aria-label="뒤로가기"
        style={{
          border: "none",
          background: "transparent",
          display: "flex",
          padding: 8,
          cursor: "pointer",
          color: "#191F28",
        }}
      >
        <ChevronLeftIcon size={24} />
      </button>
      <span style={{ fontSize: 17, fontWeight: 600, color: "#191F28" }}>{title}</span>
    </div>
  );
}
