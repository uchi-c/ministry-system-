import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { type ColumnDef } from "@tanstack/react-table";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import { Download, FileText, HandCoins, Lock, TrendingUp, Users } from "lucide-react";
import { givingApi } from "@/data/api";
import { PageHeader } from "@/components/common/PageHeader";
import { KpiCard } from "@/components/common/KpiCard";
import { DataTable } from "@/components/common/DataTable";
import { EmptyState } from "@/components/common/EmptyState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Progress } from "@/components/ui/Progress";
import { CardSkeleton, Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { SERIES, ChartTooltip, axisProps } from "@/components/charts/chart-theme";
import { formatCurrency, formatDate } from "@/lib/format";
import { useAuth } from "@/context/AuthContext";

export default function Giving() {
  const { can } = useAuth();
  const toast = useToast();
  const { data: overview, isLoading } = useQuery({ queryKey: ["giving", "overview"], queryFn: givingApi.overview });
  const { data: trend } = useQuery({ queryKey: ["giving", "trend"], queryFn: givingApi.trend });
  const { data: recent } = useQuery({ queryKey: ["giving", "recent"], queryFn: () => givingApi.recent(40) });

  const canAmounts = can("giving:read_amounts");
  const mask = (cents: number) => (canAmounts ? formatCurrency(cents, { compact: true }) : "•••");

  const momDelta =
    overview && overview.lastMonth ? ((overview.thisMonth - overview.lastMonth) / overview.lastMonth) * 100 : 0;

  const columns = useMemo<ColumnDef<NonNullable<typeof recent>[number]>[]>(
    () => [
      {
        accessorKey: "donorName",
        header: "Donor",
        cell: ({ row }) => (
          <div className="flex items-center gap-2.5">
            <Avatar name={row.original.donorName} seed={row.original.donorSeed} size="xs" />
            <span className="font-medium">{row.original.donorName}</span>
          </div>
        ),
      },
      {
        accessorKey: "fundName",
        header: "Fund",
        cell: ({ row }) => <Badge tone="muted">{row.original.fundName}</Badge>,
      },
      {
        accessorKey: "method",
        header: "Method",
        cell: ({ row }) => <span className="text-sm capitalize text-muted-foreground">{row.original.method}</span>,
      },
      {
        accessorKey: "date",
        header: "Date",
        cell: ({ row }) => <span className="text-sm text-muted-foreground">{formatDate(row.original.date)}</span>,
      },
      {
        accessorKey: "recurring",
        header: "Type",
        cell: ({ row }) =>
          row.original.recurring ? <Badge tone="sage">Recurring</Badge> : <Badge tone="muted">One-time</Badge>,
      },
      {
        accessorKey: "amountCents",
        header: "Amount",
        cell: ({ row }) => (
          <span className="font-semibold tabular-nums">
            {canAmounts ? formatCurrency(row.original.amountCents) : "•••"}
          </span>
        ),
      },
    ],
    [canAmounts]
  );

  if (!can("giving:read")) {
    return (
      <div className="space-y-5">
        <PageHeader title="Giving" description="Track gifts, funds, and generosity trends." />
        <EmptyState
          icon={Lock}
          title="You don't have access to giving"
          description="Giving data is restricted to staff and administrators. Switch roles from the top-right menu to preview."
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Giving"
        description="Funds, pledges, and generosity trends across the church."
        actions={
          <>
            <Button variant="outline" onClick={() => toast.success("Giving statements queued", { description: "PDF receipts generating for 289 donors." })}>
              <FileText className="h-4 w-4" /> Generate Statements
            </Button>
            {can("giving:write") && (
              <Button onClick={() => toast.info("Record gift (demo)")}>
                <HandCoins className="h-4 w-4" /> Record Gift
              </Button>
            )}
          </>
        }
      />

      {!canAmounts && (
        <div className="flex items-center gap-2 rounded-xl border border-gold/40 bg-gold/10 px-4 py-2.5 text-sm">
          <Lock className="h-4 w-4 text-gold" />
          <span>
            You're viewing as a <strong>Board Member</strong> — individual amounts are hidden for privacy. Aggregate
            totals remain visible.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {isLoading || !overview ? (
          Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)
        ) : (
          <>
            <KpiCard index={0} label="This month" value={overview.thisMonth / 100} icon={HandCoins} format={(n) => formatCurrency(n * 100, { compact: true })} delta={momDelta} deltaLabel="vs last month" accent="gold" />
            <KpiCard index={1} label="Total raised (all funds)" value={overview.total / 100} icon={TrendingUp} format={(n) => formatCurrency(n * 100, { compact: true })} accent="primary" />
            <KpiCard index={2} label="Unique givers" value={overview.uniqueGivers} icon={Users} accent="sage" />
            <KpiCard index={3} label="Average gift" value={overview.avgGift / 100} icon={HandCoins} format={(n) => formatCurrency(n * 100)} accent="primary" />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Giving Trend</CardTitle>
            <p className="text-sm text-muted-foreground">Total contributions over the last 6 months</p>
          </CardHeader>
          <CardContent>
            {trend ? (
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={trend} margin={{ left: -8, right: 8, top: 4 }}>
                  <defs>
                    <linearGradient id="giveFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={SERIES[2]} stopOpacity={0.35} />
                      <stop offset="100%" stopColor={SERIES[2]} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis dataKey="month" {...axisProps} />
                  <YAxis {...axisProps} width={52} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                  <Tooltip content={<ChartTooltip valueFormatter={(v) => formatCurrency(v * 100)} />} />
                  <Area type="monotone" dataKey="total" name="Total" stroke={SERIES[2]} strokeWidth={2.5} fill="url(#giveFill)" dot={{ r: 3 }} activeDot={{ r: 5 }} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <Skeleton className="h-[280px] w-full" />
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>By Fund</CardTitle>
            <p className="text-sm text-muted-foreground">Raised vs. annual goal</p>
          </CardHeader>
          <CardContent className="space-y-3.5">
            {overview?.byFund.map((f) => {
              const pct = Math.min(100, (f.raised / f.goal) * 100);
              return (
                <div key={f.id}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 font-medium">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: f.color }} />
                      {f.name}
                    </span>
                    <span className="tabular-nums text-muted-foreground">
                      {mask(f.raised)} <span className="opacity-60">/ {formatCurrency(f.goal, { compact: true })}</span>
                    </span>
                  </div>
                  <Progress value={pct} style={{ backgroundColor: f.color }} indicatorClassName="" />
                </div>
              );
            }) ?? <Skeleton className="h-40 w-full" />}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Top Givers</CardTitle>
            <p className="text-sm text-muted-foreground">Aggregate — respects privacy roles</p>
          </CardHeader>
          <CardContent className="space-y-1">
            {overview?.topGivers.map((g, i) => (
              <div key={g.id} className="flex items-center gap-3 rounded-lg py-1.5">
                <span className="w-5 text-center text-sm font-semibold text-muted-foreground">{i + 1}</span>
                <Avatar name={g.name} seed={g.seed} size="sm" />
                <span className="flex-1 truncate text-sm font-medium">{g.name}</span>
                <span className="text-sm font-semibold tabular-nums">{mask(g.cents)}</span>
              </div>
            )) ?? <Skeleton className="h-40 w-full" />}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Gifts</CardTitle>
              <p className="text-sm text-muted-foreground">Latest 40 contributions</p>
            </div>
            <Button variant="outline" size="sm" onClick={() => toast.success("Exported to CSV")}>
              <Download className="h-3.5 w-3.5" /> Export
            </Button>
          </CardHeader>
          <CardContent>
            {recent ? (
              <DataTable data={recent} columns={columns} pageSize={8} />
            ) : (
              <Skeleton className="h-64 w-full" />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
