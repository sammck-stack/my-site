import type { CapstoneProbe } from "@/lib/capstone-helpers";

/** One dot per past day of demand. The bakery is one group. */
export function HistoryChart({ probe }: { probe: CapstoneProbe }) {
  const points = probe.history.map((row, i) => ({
    day: Number(row.day ?? i + 1),
    demand: Number(row.demand),
  }));
  const loaves = points.map((p) => p.demand);
  const lo = Math.min(...loaves) - 8;
  const hi = Math.max(...loaves) + 8;
  const width = 640;
  const height = 180;
  const left = 36;
  const right = 16;
  const top = 16;
  const bottom = 36;
  const innerW = width - left - right;
  const innerH = height - top - bottom;
  const x = (i: number) => left + (points.length <= 1 ? innerW / 2 : (i / (points.length - 1)) * innerW);
  const y = (v: number) => top + ((hi - v) / (hi - lo)) * innerH;

  return (
    <figure
      data-capstone="all-data-chart"
      data-points={probe.history.length}
      className="mt-4 rounded-lg border border-line bg-surface p-4"
    >
      <svg viewBox={`0 0 ${width} ${height}`} width="100%" role="img">
        <title>Loaves customers wanted on each of the four past days</title>
        <line x1={left} x2={left} y1={top} y2={top + innerH} stroke="var(--line)" />
        <line x1={left} x2={left + innerW} y1={top + innerH} y2={top + innerH} stroke="var(--line)" />
        <text x={4} y={y(hi) + 4} className="fill-muted" fontSize="11">
          {Math.round(hi)}
        </text>
        <text x={4} y={y(lo) + 4} className="fill-muted" fontSize="11">
          {Math.round(lo)}
        </text>
        {points.map((p, i) => (
          <g key={p.day}>
            {i > 0 ? (
              <line
                x1={x(i - 1)}
                y1={y(points[i - 1].demand)}
                x2={x(i)}
                y2={y(p.demand)}
                stroke="var(--accent)"
                strokeWidth="1.5"
                opacity="0.45"
              />
            ) : null}
            <circle cx={x(i)} cy={y(p.demand)} r="6" fill="var(--accent)" />
            <text x={x(i)} y={top + innerH + 18} textAnchor="middle" className="fill-muted" fontSize="11">
              Day {p.day}
            </text>
          </g>
        ))}
      </svg>
      <figcaption className="mt-3 text-sm text-muted">
        Four past days of demand, in loaves. That is every row we have. Average demand in the recipe
        rests on these {points.length} days.
      </figcaption>
    </figure>
  );
}
