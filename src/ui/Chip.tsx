import { css } from "@emotion/react";
import styled from "@emotion/styled";

interface ChipProps {
  selected?: boolean;
}

export const Chip = styled.button<ChipProps>`
  border-radius: 18px;
  padding: 8px 14px;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  ${({ selected = false }) =>
    selected
      ? css`
          border: none;
          background-color: var(--primary);
          color: var(--on-accent);
        `
      : css`
          border: 1px solid var(--border);
          background-color: var(--surface);
          color: var(--text-sub);
        `}
`;
