import { BackHeader } from "../../ui/BackHeader";
import { ArticlePage } from "./ArticlePage";
import { FaqPage } from "./FaqPage";
import { NoticePage } from "./NoticePage";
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
      css={{
        minHeight: "100dvh",
        backgroundColor: "var(--bg)",
        paddingBottom: "calc(80px + env(safe-area-inset-bottom))",
      }}
    >
      <BackHeader title={MORE_TITLES[page]} onBack={onBack} />
      {page === "notice" && <NoticePage />}
      {page === "faq" && <FaqPage />}
      {page === "support" && <SupportPage />}
      {page === "settings" && <SettingsPage />}
      {(page === "terms" || page === "privacy" || page === "location-terms") && <ArticlePage page={page} />}
    </div>
  );
}
