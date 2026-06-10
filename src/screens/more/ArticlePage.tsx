import { ARTICLES } from "./data";
import type { ArticleKey } from "./types";

export function ArticlePage({ page }: { page: ArticleKey }) {
  const article = ARTICLES[page];
  return (
    <div style={{ padding: "20px" }}>
      {article.intro != null && (
        <p style={{ margin: "0 0 20px", fontSize: 14, lineHeight: 1.7, color: "#4E5968" }}>{article.intro}</p>
      )}
      {article.sections.map((section) => (
        <div key={section.heading} style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: "#191F28", marginBottom: 8 }}>{section.heading}</div>
          {section.paragraphs.map((paragraph, i) => (
            <p key={i} style={{ margin: "0 0 8px", fontSize: 14, lineHeight: 1.7, color: "#4E5968" }}>
              {paragraph}
            </p>
          ))}
        </div>
      ))}
      <div style={{ marginTop: 12, paddingTop: 16, borderTop: "1px solid #F2F4F6", fontSize: 13, color: "#B0B8C1" }}>
        시행일: {article.effectiveDate}
      </div>
    </div>
  );
}
