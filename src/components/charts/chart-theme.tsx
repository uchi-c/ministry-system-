// Shared chart palette + tooltip. Colors are drawn from the app's warm design
// tokens so charts read as one system in both light and dark mode.
export const CHART_COLORS = {
  primary: "hsl(14 55% 50%)",
  sage: "hsl(145 30% 44%)",
  gold: "hsl(38 62% 52%)",
  blue: "hsl(210 42% 50%)",
  plum: "hsl(280 32% 54%)",
};

export const SERIES = [
  CHART_COLORS.primary,
  CHART_COLORS.sage,
  CHART_COLORS.gold,
  CHART_COLORS.blue,
  CHART_COLORS.plum,
];

export function ChartTooltip({
  active,
  payload,
  label,
  valueFormatter = (v: number) => v.toLocaleString(),
}: {
  active?: boolean;
  payload?: any[];
  label?: string;
  valueFormatter?: (v: number) => string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-border bg-popover px-3 py-2 shadow-soft-lg">
      {label && <p className="mb-1 text-xs font-semibold">{label}</p>}
      <div className="space-y-1">
        {payload.map((entry, i) => (
          <div key={i} className="flex items-center gap-2 text-xs">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: entry.color || entry.fill }}
            />
            <span className="text-muted-foreground">{entry.name}</span>
            <span className="ml-auto font-medium tabular-nums">
              {valueFormatter(entry.value)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export const axisProps = {
  stroke: "hsl(var(--muted-foreground))",
  fontSize: 12,
  tickLine: false,
  axisLine: false,
} as const;
