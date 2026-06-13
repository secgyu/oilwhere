import { ARTICLES } from "./data";
import type { ArticleKey } from "./types";

export function ArticlePage({ page }: { page: ArticleKey }) {
  const article = ARTICLES[page];
  return (
    <div css={{ padding: "20px" }}>
      {article.intro != null && (
        <p css={{ margin: "0 0 20px", fontSize: 14, lineHeight: 1.7, color: "var(--text-sub)" }}>{article.intro}</p>
      )}
      {article.sections.map((section) => (
        <div key={section.heading} css={{ marginBottom: 20 }}>
          <div css={{ fontSize: 15, fontWeight: 700, color: "var(--text)", marginBottom: 8 }}>{section.heading}</div>
          {section.paragraphs.map((paragraph, i) => (
            <p key={i} css={{ margin: "0 0 8px", fontSize: 14, lineHeight: 1.7, color: "var(--text-sub)" }}>
              {paragraph}
            </p>
          ))}
        </div>
      ))}
      <div
        css={{
          marginTop: 12,
          paddingTop: 16,
          borderTop: "1px solid var(--line)",
          fontSize: 13,
          color: "var(--text-faint)",
        }}
      >
        시행일: {article.effectiveDate}
      </div>
    </div>
  );
}
