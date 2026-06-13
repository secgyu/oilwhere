import styled from "@emotion/styled";

export const FieldLabel = styled.div`
  margin-top: 18px;
  margin-bottom: 8px;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-muted);
`;

const StyledInput = styled.input`
  width: 100%;
  box-sizing: border-box;
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 13px 14px;
  font-size: 15px;
  color: var(--text);
  background-color: var(--surface);
  outline: none;
`;

interface TextInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export function TextInput({ value, onChange, placeholder, className }: TextInputProps) {
  return (
    <StyledInput
      value={value}
      placeholder={placeholder}
      className={className}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}
