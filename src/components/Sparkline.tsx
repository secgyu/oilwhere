interface SparklineProps {
  series: number[];
}

export function Sparkline({ series }: SparklineProps) {
  const width = 300;
  const height = 56;
  const pad = 6;
  const min = Math.min(...series);
  const max = Math.max(...series);
  const span = Math.max(max - min, 0.1);
  const denom = Math.max(series.length - 1, 1);

  const points = series.map((value, index) => {
    const x = pad + (index * (width - pad * 2)) / denom;
    const y = pad + (1 - (value - min) / span) * (height - pad * 2);
    return { x, y };
  });
  const path = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  const last = points[points.length - 1];

  return (
    <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden>
      <path d={path} fill="none" stroke="#3182F6" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={last.x} cy={last.y} r={3} fill="#3182F6" strokeWidth={2} style={{ stroke: "var(--surface)" }} />
    </svg>
  );
}
