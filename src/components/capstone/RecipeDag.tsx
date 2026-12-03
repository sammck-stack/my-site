import type { CapstoneProbe } from "@/lib/capstone-helpers";

const SHORT: Record<string, string> = {
  "avg-demand": "Average demand",
  demand: "One day's demand",
  "profit-qty-70": "Week profit, 70 loaves",
  "profit-qty-86": "Week profit, 86 loaves",
};

/**
 * Inventory recipe: average demand (once) → one day's demand → both week profits.
 * One day's customers feed both bake sizes, so the two profit boxes share that arrow.
 */
export function RecipeDag({ probe }: { probe: CapstoneProbe }) {
  const once = probe.dag.nodes.filter((n) => n.repeat === "once");
  const mid = probe.dag.nodes.filter((n) => n.repeat === "daily" || n.repeat === "weekly");
  const results = probe.candidates
    .map((c) => probe.dag.nodes.find((n) => n.repeat === "result" && n.option === c.id))
    .filter((n): n is NonNullable<typeof n> => Boolean(n));

  const ordered = [...once, ...mid, ...results];
  const numberOf = new Map(ordered.map((n, i) => [n.id, i + 1]));

  const box = { w: 200, h: 46 };
  const width = 720;
  const height = 360;
  const cx = width / 2;
  const positions: Record<string, { x: number; y: number }> = {};

  once.forEach((n, i) => {
    const span = once.length;
    const x = span === 1 ? cx - box.w / 2 : 80 + i * 280;
    positions[n.id] = { x, y: 24 };
  });
  mid.forEach((n, i) => {
    const span = mid.length;
    const x = span === 1 ? cx - box.w / 2 : 80 + i * 280;
    positions[n.id] = { x, y: 140 };
  });
  results.forEach((n, i) => {
    const gap = 80;
    const total = results.length * box.w + (results.length - 1) * gap;
    const start = (width - total) / 2;
    positions[n.id] = { x: start + i * (box.w + gap), y: 268 };
  });

  function label(id: string, n: number) {
    return `${n}. ${SHORT[id] ?? id.replace(/-/g, " ")}`;
  }

  return (
    <figure
      data-capstone="dag"
      data-nodes={probe.dag.nodes.length}
      className="mt-4 rounded-lg border border-line bg-surface p-4"
    >
      <svg viewBox={`0 0 ${width} ${height}`} width="100%" role="img">
        <title>How a week of profit is built from average demand and each day&apos;s demand</title>
        <defs>
          <marker id="capstone-arrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
            <path d="M0,0 L8,4 L0,8 z" fill="var(--ink)" />
          </marker>
        </defs>
        {probe.dag.edges.map(([from, to]) => {
          const a = positions[from];
          const b = positions[to];
          if (!a || !b) return null;
          const x1 = a.x + box.w / 2;
          const y1 = a.y + box.h;
          const x2 = b.x + box.w / 2;
          const y2 = b.y;
          return (
            <line
              key={`${from}-${to}`}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="var(--ink)"
              strokeWidth="1.5"
              markerEnd="url(#capstone-arrow)"
            />
          );
        })}
        {ordered.map((n) => {
          const p = positions[n.id];
          const num = numberOf.get(n.id) ?? 0;
          return (
            <g key={n.id}>
              <rect
                x={p.x}
                y={p.y}
                width={box.w}
                height={box.h}
                rx="8"
                fill="var(--surface)"
                stroke="var(--ink)"
                strokeWidth="1.4"
              />
              <text
                x={p.x + box.w / 2}
                y={p.y + 28}
                textAnchor="middle"
                className="fill-ink"
                fontSize="13"
                fontWeight="600"
              >
                {label(n.id, num)}
              </text>
            </g>
          );
        })}
      </svg>
      <ol className="mt-4 list-decimal space-y-1 pl-5 text-sm text-muted">
        {ordered.map((n) => (
          <li key={n.id}>{n.plain}</li>
        ))}
      </ol>
    </figure>
  );
}
