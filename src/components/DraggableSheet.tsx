import { useMemo, useRef, useState } from "react";

interface DraggableSheetProps {
  title: string;
  headerRight?: React.ReactNode;
  footer?: React.ReactNode;
  bottomOffset?: number | string;
  children: React.ReactNode;
}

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

export function DraggableSheet({ title, headerRight, footer, bottomOffset = 0, children }: DraggableSheetProps) {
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
        bottom: bottomOffset,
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
          <span
            css={{
              flex: 1,
              minWidth: 0,
              fontSize: 18,
              fontWeight: 700,
              color: "var(--text)",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {title}
          </span>
          {headerRight != null && <span onPointerDown={(event) => event.stopPropagation()}>{headerRight}</span>}
        </div>
      </div>

      <div css={{ flex: 1, overflowY: "auto", padding: "0 20px 16px" }}>{children}</div>

      {footer != null && <div css={{ flexShrink: 0 }}>{footer}</div>}
    </section>
  );
}
