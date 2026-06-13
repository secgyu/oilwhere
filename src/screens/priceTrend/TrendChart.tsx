interface TrendChartProps {
  series: number[];
  labels: string[];
}

/** 일별 평균가 추이를 축/격자/말풍선과 함께 그리는 선형 차트. */
export function TrendChart({ series, labels }: TrendChartProps) {
  const width = 340;
  const height = 200;
  const padL = 50;
  const padR = 18;
  const padT = 16;
  const padB = 24;

  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const dataMin = Math.min(...series);
  const dataMax = Math.max(...series);
  // 일별 변동이 1원 미만이라 10원 격자에 스냅하면 선이 평평해 보여요. 데이터 범위에 맞춰 자동 스케일해요.
  const margin = Math.max((dataMax - dataMin) * 0.6, 0.5);
  const lo = dataMin - margin;
  const hi = dataMax + margin;
  const span = Math.max(hi - lo, 0.01);

  const denom = Math.max(series.length - 1, 1);
  const xAt = (index: number) => padL + (index * plotW) / denom;
  const yAt = (value: number) => padT + (1 - (value - lo) / span) * plotH;

  const points = series.map((value, index) => ({ x: xAt(index), y: yAt(value), value }));
  const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");

  const ticks = [hi, hi - span / 3, lo + span / 3, lo];
  const last = points[points.length - 1];
  const fmt1 = (value: number) => value.toLocaleString("ko-KR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  const bubbleW = 58;
  const bubbleH = 22;
  const bubbleX = Math.min(Math.max(last.x - bubbleW / 2, padL), width - bubbleW - 2);
  const bubbleY = Math.max(last.y - bubbleH - 8, 0);

  return (
    <div css={{ marginTop: 16 }}>
      <svg viewBox={`0 0 ${width} ${height}`} width="100%" role="img" aria-label="유가 추이 그래프">
        {ticks.map((tick, i) => {
          const y = yAt(tick);
          return (
            <g key={i}>
              <line x1={padL} y1={y} x2={width - padR} y2={y} strokeWidth={1} style={{ stroke: "var(--line)" }} />
              <text x={padL - 8} y={y + 3} textAnchor="end" fontSize={10} style={{ fill: "var(--text-faint)" }}>
                {fmt1(tick)}
              </text>
            </g>
          );
        })}

        <path d={linePath} fill="none" stroke="#3182F6" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />

        <circle cx={last.x} cy={last.y} r={4} fill="#3182F6" strokeWidth={2} style={{ stroke: "var(--surface)" }} />

        <rect
          x={bubbleX}
          y={bubbleY}
          width={bubbleW}
          height={bubbleH}
          rx={6}
          stroke="#3182F6"
          strokeWidth={1}
          style={{ fill: "var(--surface)" }}
        />
        <text
          x={bubbleX + bubbleW / 2}
          y={bubbleY + bubbleH / 2 + 4}
          textAnchor="middle"
          fontSize={11}
          fontWeight={700}
          fill="#3182F6"
        >
          {fmt1(last.value)}
        </text>

        {labels.map((label, i) => (
          <text
            key={`${label}-${i}`}
            x={xAt(i)}
            y={height - 6}
            textAnchor="middle"
            fontSize={10}
            style={{ fill: "var(--text-faint)" }}
          >
            {label}
          </text>
        ))}
      </svg>
    </div>
  );
}
