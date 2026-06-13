import { FUEL_TYPES, type FuelCode } from "../config/fuels";
import { Chip } from "../ui/Chip";

interface FuelSelectorProps {
  value: FuelCode;
  onChange: (code: FuelCode) => void;
}

export function FuelSelector({ value, onChange }: FuelSelectorProps) {
  return (
    <div css={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
      {FUEL_TYPES.map((type) => (
        <Chip key={type.code} type="button" selected={type.code === value} onClick={() => onChange(type.code)}>
          {type.label}
        </Chip>
      ))}
    </div>
  );
}
