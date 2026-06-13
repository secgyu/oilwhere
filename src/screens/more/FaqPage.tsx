import { useState } from "react";

import { ChevronDownIcon } from "../../components/icons";
import { FAQS } from "./data";

export function FaqPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div css={{ padding: "8px 20px" }}>
      {FAQS.map((faq, index) => {
        const open = openIndex === index;
        return (
          <div key={faq.q} css={{ borderBottom: "1px solid var(--line)" }}>
            <button
              type="button"
              onClick={() => setOpenIndex(open ? null : index)}
              css={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                width: "100%",
                textAlign: "left",
                border: "none",
                background: "transparent",
                padding: "18px 0",
                cursor: "pointer",
              }}
            >
              <span css={{ fontSize: 15, fontWeight: 700, color: "var(--primary)" }}>Q</span>
              <span css={{ flex: 1, fontSize: 15, fontWeight: 600, color: "var(--text)" }}>{faq.q}</span>
              <span
                css={{ transform: open ? "rotate(180deg)" : "none", transition: "transform 0.2s", display: "flex" }}
              >
                <ChevronDownIcon size={18} color="var(--text-muted)" />
              </span>
            </button>
            {open && (
              <p css={{ margin: 0, padding: "0 0 18px 24px", fontSize: 14, lineHeight: 1.6, color: "var(--text-sub)" }}>
                {faq.a}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
