import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  Cake,
  HandCoins,
  Sparkles,
  TrendingUp,
  UserPlus,
  Users,
} from "lucide-react";
import { dashboardApi } from "@/data/api";
import { KpiCard } from "@/components/common/KpiCard";
import { PageHeader } from "@/components/common/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CardSkeleton, Skeleton } from "@/components/ui/Skeleton";
import { CHART_COLORS, ChartTooltip, axisProps } from "@/components/charts/chart-theme";
import { formatCurrency, formatDate } from "@/lib/format";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

export default function Dashboard() {
  const { user } = useAuth();
  const { data: summary, isLoading } = useQuery({ queryKey: ["dash", "summary"], queryFn: dashboardApi.summary });
  const { data: attendance } = useQuery({ queryKey: ["dash", "attendance"], queryFn: dashboardApi.attendanceTrend });
  const { data: giving } = useQuery({ queryKey: ["dash", "giving"], queryFn: dashboardApi.givingTrend });
  const { data: needs } = useQuery({ queryKey: ["dash", "needs"], queryFn: dashboardApi.needsAttention });
  const { data: birthdays } = useQuery({ queryKey: ["dash", "birthdays"], queryFn: dashboardApi.birthdays });

  const attDelta =
    summary && summary.attendanceLastWeek
      ? ((summary.attendanceThisWeek - summary.attendanceLastWeek) / summary.attendanceLastWeek) * 100
      : 0;
  const givingPct = summary ? (summary.givingThisMonth / summary.givingGoal) * 100 : 0;

  const firstName = user.name.split(" ").slice(-1)[0] === "Okafor" ? "Grace" : user.name.split(" ")[0];

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${greeting()}, ${firstName.replace("Rev.", "").trim()} 👋`}
        description="Here's what's happening across your church this week."
        actions={
          <Button variant="outline" size="md">
            <Sparkles className="h-4 w-4" /> Weekly summary
          </Button>
        }
      />

      {/* KPI grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {isLoading || !summary ? (
          Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)
        ) : (
          <>
            <KpiCard
              index={0}
              label="Attendance this week"
              value={summary.attendanceThisWeek}
              icon={Users}
              delta={attDelta}
              deltaLabel="vs last week"
              accent="primary"
            />
            <KpiCard
              index={1}
              label="Giving this month"
              value={summary.givingThisMonth / 100}
              icon={HandCoins}
              format={(n) => formatCurrency(n * 100, { compact: true })}
              delta={givingPct - 100}
              deltaLabel={`of ${formatCurrency(summary.givingGoal, { compact: true })} goal`}
              accent="gold"
            />
            <KpiCard
              index={2}
              label="New visitors (30d)"
              value={summary.newVisitors}
              icon={UserPlus}
              accent="sage"
            />
            <KpiCard
              index={3}
              label="Total members"
              value={summary.totalMembers}
              icon={TrendingUp}
              deltaLabel={`of ${summary.totalPeople} people`}
              accent="primary"
            />
          </>
        )}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Weekly Attendance</CardTitle>
              <p className="text-sm text-muted-foreground">Across all groups & ministries · last 13 weeks</p>
            </div>
            <Badge tone="sage">
              <TrendingUp className="h-3 w-3" /> Trending up
            </Badge>
          </CardHeader>
          <CardContent>
            {attendance ? (
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart data={attendance} margin={{ left: -18, right: 8, top: 4 }}>
                  <defs>
                    <linearGradient id="attFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={CHART_COLORS.primary} stopOpacity={0.35} />
                      <stop offset="100%" stopColor={CHART_COLORS.primary} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis dataKey="week" {...axisProps} interval={1} />
                  <YAxis {...axisProps} width={44} />
                  <Tooltip content={<ChartTooltip />} cursor={{ stroke: "hsl(var(--border))" }} />
                  <Area
                    type="monotone"
                    dataKey="attendance"
                    name="Attendance"
                    stroke={CHART_COLORS.primary}
                    strokeWidth={2.5}
                    fill="url(#attFill)"
                    dot={false}
                    activeDot={{ r: 5 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <Skeleton className="h-[260px] w-full" />
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Giving by Fund</CardTitle>
            <p className="text-sm text-muted-foreground">Last 6 months</p>
          </CardHeader>
          <CardContent>
            {giving ? (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={giving} margin={{ left: -12, right: 8, top: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis dataKey="month" {...axisProps} />
                  <YAxis {...axisProps} width={44} tickFormatter={(v) => `$${v / 1000}k`} />
                  <Tooltip
                    content={<ChartTooltip valueFormatter={(v) => formatCurrency(v * 100, { compact: true })} />}
                    cursor={{ fill: "hsl(var(--muted) / 0.5)" }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11 }} iconType="circle" iconSize={8} />
                  <Bar dataKey="General" stackId="a" fill={CHART_COLORS.primary} radius={[0, 0, 0, 0]} />
                  <Bar dataKey="Missions" stackId="a" fill={CHART_COLORS.sage} />
                  <Bar dataKey="Building" stackId="a" fill={CHART_COLORS.gold} />
                  <Bar dataKey="Other" stackId="a" fill={CHART_COLORS.blue} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <Skeleton className="h-[260px] w-full" />
            )}
          </CardContent>
        </Card>
      </div>

      {/* Needs attention + upcoming + birthdays */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-primary" /> Needs Attention
            </CardTitle>
            <Badge tone="primary">{needs?.length ?? 0}</Badge>
          </CardHeader>
          <CardContent className="space-y-2">
            {!needs
              ? Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)
              : needs.map((item, i) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <Link
                      to={item.href ?? "#"}
                      className="flex items-start gap-3 rounded-xl border border-border p-3 transition-colors hover:bg-accent/50"
                    >
                      <span
                        className={cn(
                          "mt-0.5 h-2.5 w-2.5 shrink-0 rounded-full",
                          item.severity === "high" && "bg-destructive",
                          item.severity === "med" && "bg-warning",
                          item.severity === "low" && "bg-muted-foreground"
                        )}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="truncate text-sm font-medium">{item.label}</p>
                          <Badge tone="muted">{item.type}</Badge>
                        </div>
                        <p className="mt-0.5 text-xs text-muted-foreground">{item.detail}</p>
                      </div>
                      <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-muted-foreground" />
                    </Link>
                  </motion.div>
                ))}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-primary" /> Upcoming
              </CardTitle>
              <Link to="/events" className="text-xs font-medium text-primary hover:underline">
                View all
              </Link>
            </CardHeader>
            <CardContent className="space-y-3">
              {summary?.upcoming.slice(0, 4).map((e) => (
                <div key={e.id} className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-lg bg-muted text-center">
                    <span className="text-[10px] font-semibold uppercase text-muted-foreground">
                      {formatDate(e.start, "MMM")}
                    </span>
                    <span className="text-sm font-bold leading-none">{formatDate(e.start, "d")}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{e.title}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {formatDate(e.start, "h:mm a")} · {e.location}
                    </p>
                  </div>
                </div>
              )) ?? <Skeleton className="h-32 w-full" />}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Cake className="h-4 w-4 text-primary" /> Birthdays
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {birthdays?.slice(0, 4).map((b) => (
                <Link
                  to={`/people/${b.id}`}
                  key={b.id}
                  className="flex items-center gap-3 rounded-lg px-1 py-0.5 hover:bg-accent/50"
                >
                  <Avatar name={b.name} seed={b.seed} size="sm" />
                  <span className="flex-1 truncate text-sm">{b.name}</span>
                  <Badge tone={b.days <= 3 ? "primary" : "muted"}>
                    {b.days === 0 ? "Today" : b.date}
                  </Badge>
                </Link>
              )) ?? <Skeleton className="h-24 w-full" />}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}
