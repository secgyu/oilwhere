import { useState } from "react";

import { carStore, useCarProfile } from "../../lib/car";
import { Button } from "../../ui/Button";
import { CarEditor } from "./CarEditor";
import { FuelPriceCard } from "./FuelPriceCard";
import { VehicleCard } from "./VehicleCard";

export function CarScreen() {
  const car = useCarProfile();
  const [editing, setEditing] = useState(false);
  const showEditor = car == null || editing;

  const removeCar = () => {
    if (window.confirm("등록한 차량을 삭제할까요?")) carStore.clear();
  };

  return (
    <div
      css={{
        minHeight: "100dvh",
        backgroundColor: "var(--bg)",
        paddingBottom: "calc(80px + env(safe-area-inset-bottom))",
      }}
    >
      <header
        css={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: 56,
          padding: "0 20px",
          backgroundColor: "var(--bg)",
        }}
      >
        <span css={{ fontSize: 20, fontWeight: 700, color: "var(--text)" }}>내 차</span>
        {car != null && !editing && (
          <Button
            type="button"
            variant="ghost"
            onClick={() => setEditing(true)}
            css={{ fontSize: 15, fontWeight: 600, color: "var(--primary)" }}
          >
            차량 변경
          </Button>
        )}
      </header>

      <div css={{ padding: "8px 20px 0", display: "flex", flexDirection: "column", gap: 12 }}>
        {showEditor ? (
          <CarEditor
            initial={car}
            onSave={(profile) => {
              carStore.save(profile);
              setEditing(false);
            }}
            onCancel={car != null ? () => setEditing(false) : undefined}
          />
        ) : (
          <>
            <VehicleCard car={car} />
            <FuelPriceCard car={car} />
            <Button type="button" variant="danger" fullWidth onClick={removeCar} css={{ marginTop: 4 }}>
              차량 제거
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
