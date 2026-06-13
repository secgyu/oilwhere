import { useState } from "react";

import type { CarEfficiency } from "../../api/carEfficiency";
import { FuelSelector } from "../../components/FuelSelector";
import { type FuelCode } from "../../config/fuels";
import type { CarProfile } from "../../lib/car";
import { Button } from "../../ui/Button";
import { Card } from "../../ui/Card";
import { FieldLabel, TextInput } from "../../ui/TextField";

const DEFAULT_FUEL: FuelCode = "B027";

function BackLink({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <Button
      type="button"
      variant="ghost"
      onClick={onClick}
      css={{ fontSize: 13, fontWeight: 600, color: "var(--text-muted)" }}
    >
      {children}
    </Button>
  );
}

export function ConfirmCard({
  car,
  initial,
  onBack,
  onSave,
}: {
  car: CarEfficiency;
  initial: CarProfile | null;
  onBack: () => void;
  onSave: (profile: CarProfile) => void;
}) {
  const [fuel, setFuel] = useState<FuelCode>(car.fuel ?? initial?.fuel ?? DEFAULT_FUEL);
  const [plate, setPlate] = useState(initial?.plate ?? "");
  const efficiencyKmL = car.fuel != null && car.combinedKmL != null ? car.combinedKmL : undefined;

  return (
    <Card>
      <BackLink onClick={onBack}>← 목록으로</BackLink>

      <div css={{ marginTop: 12, fontSize: 18, fontWeight: 800, color: "var(--text)" }}>{car.model}</div>
      <div css={{ marginTop: 4, fontSize: 13, color: "var(--text-muted)" }}>
        {[car.maker, car.fuelType].filter(Boolean).join(" · ")}
        {car.combinedKmL != null ? ` · 복합 ${car.combinedKmL}km/L` : ""}
      </div>

      {car.fuel == null && (
        <div css={{ marginTop: 10, fontSize: 12, color: "var(--text-faint)", lineHeight: 1.5 }}>
          전기·수소차는 유가 기반 비용 계산을 지원하지 않아요. 유종만 선택해 등록돼요.
        </div>
      )}

      <FieldLabel>유종</FieldLabel>
      <FuelSelector value={fuel} onChange={setFuel} />

      <FieldLabel>차량 번호 (선택)</FieldLabel>
      <TextInput value={plate} onChange={setPlate} placeholder="예: 12가 3456" />

      <Button
        type="button"
        variant="primary"
        fullWidth
        onClick={() =>
          onSave({ fuel, model: car.model, plate: plate.trim(), maker: car.maker || undefined, efficiencyKmL })
        }
        css={{ marginTop: 20, padding: "14px 0" }}
      >
        이 차로 등록
      </Button>
    </Card>
  );
}

export function ManualCard({
  initial,
  onBack,
  onSave,
  onCancel,
}: {
  initial: CarProfile | null;
  onBack: () => void;
  onSave: (profile: CarProfile) => void;
  onCancel?: () => void;
}) {
  const [fuel, setFuel] = useState<FuelCode>(initial?.fuel ?? DEFAULT_FUEL);
  const [model, setModel] = useState(initial?.model ?? "");
  const [plate, setPlate] = useState(initial?.plate ?? "");

  return (
    <Card>
      <BackLink onClick={onBack}>← 검색으로</BackLink>

      <div css={{ marginTop: 12, fontSize: 16, fontWeight: 700, color: "var(--text)" }}>직접 입력</div>
      <div css={{ marginTop: 4, fontSize: 12, color: "var(--text-faint)", lineHeight: 1.5 }}>
        직접 입력하면 연비 기반 비용 계산은 제공되지 않아요.
      </div>

      <FieldLabel>유종</FieldLabel>
      <FuelSelector value={fuel} onChange={setFuel} />

      <FieldLabel>차종·모델 (선택)</FieldLabel>
      <TextInput value={model} onChange={setModel} placeholder="예: 아반떼 CN7" />

      <FieldLabel>차량 번호 (선택)</FieldLabel>
      <TextInput value={plate} onChange={setPlate} placeholder="예: 12가 3456" />

      <div css={{ display: "flex", gap: 8, marginTop: 20 }}>
        {onCancel != null && (
          <Button type="button" variant="secondary" onClick={onCancel} css={{ flex: 1, padding: "13px 0" }}>
            취소
          </Button>
        )}
        <Button
          type="button"
          variant="primary"
          onClick={() => onSave({ fuel, model: model.trim(), plate: plate.trim() })}
          css={{ flex: 2, padding: "13px 0" }}
        >
          저장
        </Button>
      </div>
    </Card>
  );
}
