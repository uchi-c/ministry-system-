import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, CheckCircle2, Clock, HeartHandshake, Plus } from "lucide-react";
import { volunteersApi } from "@/data/api";
import { PageHeader } from "@/components/common/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function Volunteers() {
  const toast = useToast();
  const { data, isLoading } = useQuery({ queryKey: ["volunteers"], queryFn: volunteersApi.schedule });

  const openCount =
    data?.reduce((s, r) => s + r.assignments.filter((a) => a.status === "open").length, 0) ?? 0;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Volunteer Scheduling"
        description="Serving roles, self-signup, and conflict detection for upcoming services."
        actions={
          <Button onClick={() => toast.info("Send reminders (demo)")}>
            <Plus className="h-4 w-4" /> Add Serving Date
          </Button>
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <Badge tone="primary">v1 preview</Badge>
        {openCount > 0 && (
          <div className="flex items-center gap-2 rounded-xl border border-warning/40 bg-warning/10 px-3 py-1.5 text-sm">
            <AlertTriangle className="h-4 w-4 text-warning" />
            <span>
              <strong>{openCount}</strong> open serving slots need volunteers this weekend
            </span>
          </div>
        )}
      </div>

      <div className="space-y-4">
        {isLoading || !data
          ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-2xl" />)
          : data.map(({ role, assignments }) => (
              <Card key={role.id}>
                <CardHeader className="flex-row items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <HeartHandshake className="h-5 w-5" />
                    </div>
                    <div>
                      <CardTitle className="text-base">{role.name}</CardTitle>
                      <p className="text-xs text-muted-foreground">
                        {role.team} team · needs {role.needed} per service
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {assignments.map((a) => (
                      <div
                        key={a.id}
                        className={cn(
                          "flex items-center gap-2.5 rounded-xl border p-2.5",
                          a.status === "open" ? "border-dashed border-warning/50 bg-warning/5" : "border-border"
                        )}
                      >
                        {a.personName ? (
                          <>
                            <Avatar name={a.personName} seed={a.personSeed} size="sm" />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-medium">{a.personName}</p>
                              <p className="text-xs text-muted-foreground">{formatDate(a.date, "MMM d")}</p>
                            </div>
                            {a.status === "confirmed" ? (
                              <CheckCircle2 className="h-4 w-4 text-success" />
                            ) : (
                              <Clock className="h-4 w-4 text-warning" />
                            )}
                          </>
                        ) : (
                          <>
                            <div className="flex h-8 w-8 items-center justify-center rounded-full border border-dashed border-warning/60 text-warning">
                              <Plus className="h-4 w-4" />
                            </div>
                            <div className="flex-1">
                              <p className="text-sm font-medium text-warning">Open slot</p>
                              <p className="text-xs text-muted-foreground">{formatDate(a.date, "MMM d")}</p>
                            </div>
                            <Button size="sm" variant="outline" onClick={() => toast.success("Signed up to serve!")}>
                              Sign up
                            </Button>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
      </div>
    </div>
  );
}
