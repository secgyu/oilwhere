import { useState } from "react";

import { ChevronDownIcon } from "../components/icons";

export interface DropdownOption<T extends string> {
  value: T;
  label: string;
}

interface DropdownProps<T extends string> {
  value: T;
  options: DropdownOption<T>[];
  onSelect: (value: T) => void;
  variant?: "bordered" | "plain";
  align?: "left" | "right";
  minWidth?: number;
}

export function Dropdown<T extends string>({
  value,
  options,
  onSelect,
  variant = "bordered",
  align = "left",
  minWidth = 124,
}: DropdownProps<T>) {
  const [open, setOpen] = useState(false);
  const bordered = variant === "bordered";
  const selectedLabel = options.find((option) => option.value === value)?.label ?? value;

  return (
    <div css={{ position: "relative" }}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        css={{
          display: "flex",
          alignItems: "center",
          gap: bordered ? 4 : 2,
          cursor: "pointer",
          fontWeight: 600,
          color: "var(--text-sub)",
          ...(bordered
            ? {
                border: "1px solid var(--border)",
                borderRadius: 8,
                backgroundColor: "var(--surface)",
                padding: "7px 10px",
                fontSize: 13,
              }
            : { border: "none", background: "transparent", padding: 4, fontSize: 14 }),
        }}
      >
        {selectedLabel}
        <ChevronDownIcon size={bordered ? 14 : 16} color="var(--text-muted)" />
      </button>

      {open && (
        <>
          <div onClick={() => setOpen(false)} css={{ position: "fixed", inset: 0, zIndex: 10 }} />
          <div
            css={{
              position: "absolute",
              top: "100%",
              [align]: 0,
              zIndex: 11,
              marginTop: 4,
              backgroundColor: "var(--surface)",
              borderRadius: 12,
              boxShadow: "0 4px 16px rgba(0,0,0,0.12)",
              padding: 6,
              minWidth,
              maxHeight: 264,
              overflowY: "auto",
            }}
          >
            {options.map((option) => {
              const selected = option.value === value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => {
                    onSelect(option.value);
                    setOpen(false);
                  }}
                  css={{
                    display: "block",
                    width: "100%",
                    textAlign: "left",
                    border: "none",
                    background: selected ? "var(--fill)" : "transparent",
                    borderRadius: 8,
                    padding: "10px 12px",
                    fontSize: bordered ? 13 : 14,
                    fontWeight: 600,
                    color: selected ? "var(--primary)" : "var(--text-strong)",
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                  }}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
