import { useState } from "react";

import { searchByMaker, searchByModel, type CarEfficiency } from "../../api/carEfficiency";
import { CAR_BRANDS, POPULAR_MODELS } from "../../config/carPresets";
import type { CarProfile } from "../../lib/car";
import { Button } from "../../ui/Button";
import { Card } from "../../ui/Card";
import { Chip } from "../../ui/Chip";
import { TextInput } from "../../ui/TextField";
import { CarSearchResults } from "./CarSearchResults";
import { ConfirmCard, ManualCard } from "./RegisterForms";

interface CarEditorProps {
  initial: CarProfile | null;
  onSave: (profile: CarProfile) => void;
  onCancel?: () => void;
}

export function CarEditor({ initial, onSave, onCancel }: CarEditorProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<CarEfficiency[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [picked, setPicked] = useState<CarEfficiency | null>(null);
  const [manual, setManual] = useState(false);

  const runSearch = async (run: () => Promise<CarEfficiency[]>) => {
    setLoading(true);
    setError(null);
    setResults(null);
    try {
      const list = await run();
      setResults(list);
      if (list.length === 0) setError("검색 결과가 없어요. 다른 키워드로 찾아보거나 직접 입력해 주세요.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "검색 중 오류가 발생했어요.");
    } finally {
      setLoading(false);
    }
  };

  const searchModel = (model: string) => {
    setQuery(model);
    void runSearch(() => searchByModel(model));
  };

  if (picked != null) {
    return <ConfirmCard car={picked} initial={initial} onBack={() => setPicked(null)} onSave={onSave} />;
  }

  if (manual) {
    return <ManualCard initial={initial} onBack={() => setManual(false)} onSave={onSave} onCancel={onCancel} />;
  }

  return (
    <Card>
      <div css={{ fontSize: 18, fontWeight: 700, color: "var(--text)" }}>내 차 설정</div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (query.trim()) void runSearch(() => searchByModel(query.trim()));
        }}
        css={{ marginTop: 14, display: "flex", gap: 8 }}
      >
        <TextInput
          value={query}
          onChange={setQuery}
          placeholder="차량을 검색하세요 (예: 아반떼)"
          css={{ flex: 1, padding: "12px 14px" }}
        />
        <Button type="submit" variant="primary" css={{ fontSize: 14 }}>
          검색
        </Button>
      </form>

      <Button
        type="button"
        variant="ghost"
        onClick={() => setManual(true)}
        css={{ marginTop: 8, fontSize: 13, fontWeight: 600 }}
      >
        내 차가 목록에 없나요? 직접 입력
      </Button>

      {loading ? (
        <div css={{ padding: "28px 0", textAlign: "center", fontSize: 14, color: "var(--text-muted)" }}>
          차량을 찾고 있어요…
        </div>
      ) : results != null ? (
        <CarSearchResults results={results} error={error} onPick={setPicked} />
      ) : (
        <>
          <ChipSection title="인기 차량">
            {POPULAR_MODELS.map((model) => (
              <Chip key={model} type="button" css={{ fontWeight: 600 }} onClick={() => searchModel(model)}>
                {model}
              </Chip>
            ))}
          </ChipSection>

          <ChipSection title="브랜드별 찾기">
            {CAR_BRANDS.map((brand) => (
              <Chip
                key={brand}
                type="button"
                css={{ fontWeight: 600 }}
                onClick={() => {
                  setQuery("");
                  void runSearch(() => searchByMaker(brand));
                }}
              >
                {brand}
              </Chip>
            ))}
          </ChipSection>
        </>
      )}

      {onCancel != null && (
        <Button type="button" variant="secondary" fullWidth onClick={onCancel} css={{ marginTop: 18 }}>
          취소
        </Button>
      )}
    </Card>
  );
}

function ChipSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div css={{ marginTop: 20 }}>
      <div css={{ fontSize: 14, fontWeight: 700, color: "var(--text-strong)", marginBottom: 10 }}>{title}</div>
      <div css={{ display: "flex", flexWrap: "wrap", gap: 8 }}>{children}</div>
    </div>
  );
}
