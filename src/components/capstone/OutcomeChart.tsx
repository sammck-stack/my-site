/** Two histograms of 10,000 week profits, same scale, with the owner's limit marked. */
export function OutcomeChart({
  options,
  atLeast,
}: {
  options: { id: string; label: string; values: number[]; typical: number }[];
  atLeast: number;
}) {
  const all = options.flatMap((o) => o.values);
  const lo = Math.min(atLeast, ...all);
  const hi = Math.max(atLeast, ...all);
  const pad = Math.max(20, (hi - lo) * 0.06);
  const min = lo - pad;
  const max = hi + pad;
  const bins = 40;
  const width = 640;
  const rowH = 92;
  const left = 8;
  const inner = width - 16;
  const x = (v: number) => left + ((v - min) / (max - min)) * inner;
  const limitX = x(atLeast);

  function counts(values: number[]) {
    const c = Array.from({ length: bins }, () => 0);
    const w = (max - min) / bins;
    for (const v of values) {
      let i = Math.floor((v - min) / w);
      if (i < 0) i = 0;
      if (i >= bins) i = bins - 1;
      c[i] += 1;
    }
    return c;
  }

  const money = (v: number) => `$${Math.round(v).toLocaleString("en-US")}`;
  const peak = Math.max(...options.flatMap((o) => counts(o.values)));

  return (
    <figure data-capstone="outcome-chart" className="mt-4 rounded-lg border border-line bg-surface p-4">
      <svg viewBox={`0 0 ${width} ${options.length * rowH + 28}`} width="100%" role="img">
        <title>Week profit for both bake sizes, with the $1,850 limit marked</title>
        {options.map((o, row) => {
          const c = counts(o.values);
          const top = row * rowH;
          const axis = top + 70;
          return (
            <g key={o.id}>
              <text x={left} y={top + 14} className="fill-ink" fontSize="13" fontWeight="600">
                {o.label}
              </text>
              {c.map((n, i) => {
                const barW = inner / bins;
                const h = peak === 0 ? 0 : (n / peak) * 48;
                return (
                  <rect
                    key={i}
                    x={left + i * barW}
                    y={axis - h}
                    width={Math.max(0.5, barW - 0.6)}
                    height={h}
                    fill="var(--accent)"
                    opacity={0.72}
                  />
                );
              })}
              <line
                x1={limitX}
                x2={limitX}
                y1={top + 18}
                y2={axis}
                stroke="var(--ink)"
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />
              <line
                x1={x(o.typical)}
                x2={x(o.typical)}
                y1={axis - 52}
                y2={axis}
                stroke="var(--ink)"
                strokeWidth="2"
              />
              <line x1={left} x2={left + inner} y1={axis} y2={axis} stroke="var(--line)" />
            </g>
          );
        })}
        <text x={limitX + 6} y={options.length * rowH + 16} className="fill-ink" fontSize="12">
          {money(atLeast)} limit
        </text>
        <text x={left} y={options.length * rowH + 16} className="fill-muted" fontSize="11">
          {money(min)}
        </text>
        <text x={left + inner - 8} y={options.length * rowH + 16} className="fill-muted" fontSize="11" textAnchor="end">
          {money(max)}
        </text>
      </svg>
      <figcaption className="mt-3 text-sm text-muted">
        Each row is 10,000 possible weeks. The dashed line is the {money(atLeast)} profit the owner
        needs. The solid tick is that bake size&apos;s typical week.
      </figcaption>
    </figure>
  );
}
