import { css } from "@emotion/react";
import styled from "@emotion/styled";

export type ButtonVariant = "primary" | "secondary" | "danger" | "outline" | "ghost";

interface ButtonProps {
  variant?: ButtonVariant;
  fullWidth?: boolean;
}

const VARIANT_STYLES: Record<ButtonVariant, ReturnType<typeof css>> = {
  primary: css`
    border: none;
    background-color: var(--primary);
    color: var(--on-accent);
  `,
  secondary: css`
    border: none;
    background-color: var(--fill);
    color: var(--text-sub);
  `,
  danger: css`
    border: 1px solid var(--border);
    background-color: transparent;
    color: var(--danger);
  `,
  outline: css`
    border: 1px solid var(--border);
    background-color: var(--surface);
    color: var(--text-strong);
  `,
  ghost: css`
    border: none;
    background-color: transparent;
    color: var(--text-muted);
  `,
};

function layoutStyles(variant: ButtonVariant, fullWidth: boolean): ReturnType<typeof css> {
  if (variant === "ghost")
    return css`
      padding: 0;
    `;
  if (fullWidth)
    return css`
      width: 100%;
      padding: 13px 0;
    `;
  return css`
    padding: 0 16px;
  `;
}

export const Button = styled.button<ButtonProps>`
  border-radius: 12px;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  ${({ variant = "primary" }) => VARIANT_STYLES[variant]}
  ${({ variant = "primary", fullWidth = false }) => layoutStyles(variant, fullWidth)}

  &:disabled {
    cursor: default;
  }
`;
