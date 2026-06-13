import { useMemo, useRef, useState } from "react";

import type { SortKey } from "../../api/opinet";
import { Dropdown } from "../../ui/Dropdown";

const TAB_BAR_OFFSET = "calc(58px + env(safe-area-inset-bottom))";

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "price", label: "가격순" },
  { value: "distance", label: "거리순" },
];

interface BottomSheetProps {
  title: string;
  sort: SortKey;
  onChangeSort: (sort: SortKey) => void;
  children: React.ReactNode;
}

/** 드래그로 시트를 올렸다(전체) / 중간 / 내렸다(지도만) 3단계로 붙여요. */
function useSnapPoints() {
  return useMemo(() => {
    const vh = typeof window !== "undefined" ? window.innerHeight : 800;
    return {
      collapsed: 72, // 손잡이 + 제목만 살짝 보이고 지도가 거의 다 보여요.
      mid: 320,
      full: Math.round(vh * 0.72),
    };
  }, []);
}

/** 주유소 목록을 담는 바텀시트. 손잡이를 드래그하거나 탭해서 높이를 바꿔요. */
export function BottomSheet({ title, sort, onChangeSort, children }: BottomSheetProps) {
  const snap = useSnapPoints();
  const [height, setHeight] = useState(snap.mid);
  const [dragging, setDragging] = useState(false);
  const heightRef = useRef(snap.mid);
  const dragRef = useRef<{ startY: number; startHeight: number; moved: number } | null>(null);

  const applyHeight = (next: number) => {
    const clamped = Math.max(snap.collapsed, Math.min(snap.full, next));
    heightRef.current = clamped;
    setHeight(clamped);
  };

  const snapToNearest = () => {
    const points = [snap.collapsed, snap.mid, snap.full];
    const nearest = points.reduce((best, point) =>
      Math.abs(point - heightRef.current) < Math.abs(best - heightRef.current) ? point : best,
    );
    applyHeight(nearest);
  };

  const cycleSnap = () => {
    const order = [snap.mid, snap.full, snap.collapsed];
    const idx = order.findIndex((point) => Math.abs(point - heightRef.current) < 8);
    applyHeight(order[(idx + 1) % order.length] ?? snap.mid);
  };

  const handlePointerDown = (event: React.PointerEvent) => {
    dragRef.current = { startY: event.clientY, startHeight: heightRef.current, moved: 0 };
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: React.PointerEvent) => {
    if (dragRef.current == null) return;
    const delta = dragRef.current.startY - event.clientY; // 위로 끌면 양수
    dragRef.current.moved = Math.max(dragRef.current.moved, Math.abs(delta));
    applyHeight(dragRef.current.startHeight + delta);
  };

  const handlePointerUp = (event: React.PointerEvent) => {
    if (dragRef.current == null) return;
    const tapped = dragRef.current.moved < 6;
    dragRef.current = null;
    setDragging(false);
    event.currentTarget.releasePointerCapture(event.pointerId);
    if (tapped) cycleSnap();
    else snapToNearest();
  };

  return (
    <section
      css={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: TAB_BAR_OFFSET,
        zIndex: 60,
        backgroundColor: "var(--surface)",
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        boxShadow: "0 -6px 24px rgba(0,0,0,0.12)",
        height,
        transition: dragging ? "none" : "height 0.28s cubic-bezier(0.22, 1, 0.36, 1)",
        display: "flex",
        flexDirection: "column",
        touchAction: "none",
      }}
    >
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        css={{ cursor: "grab", flexShrink: 0, touchAction: "none" }}
      >
        <div css={{ display: "flex", justifyContent: "center", padding: "10px 0 4px" }}>
          <span
            css={{ width: 40, height: 4, borderRadius: 2, backgroundColor: "var(--switch-off)", display: "block" }}
          />
        </div>

        <div css={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "4px 20px 8px" }}>
          <span css={{ fontSize: 18, fontWeight: 700, color: "var(--text)" }}>{title}</span>
          <span onPointerDown={(event) => event.stopPropagation()}>
            <Dropdown
              value={sort}
              options={SORT_OPTIONS}
              onSelect={onChangeSort}
              variant="plain"
              align="right"
              minWidth={110}
            />
          </span>
        </div>
      </div>

      <div css={{ flex: 1, overflowY: "auto", padding: "0 20px 16px" }}>{children}</div>
    </section>
  );
}
