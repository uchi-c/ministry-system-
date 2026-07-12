import { useQuery } from "@tanstack/react-query";
import { Mail, MessageSquare, Plus, Send } from "lucide-react";
import { commsApi } from "@/data/api";
import { PageHeader } from "@/components/common/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { formatDateTime } from "@/lib/format";

const STATUS_TONE: Record<string, any> = { sent: "sage", scheduled: "gold", draft: "muted" };

export default function Communications() {
  const toast = useToast();
  const { data, isLoading } = useQuery({ queryKey: ["comms"], queryFn: commsApi.list });

  const sent = data?.filter((c) => c.status === "sent") ?? [];
  const avgOpen = sent.length ? sent.reduce((s, c) => s + (c.openRate ?? 0), 0) / sent.length : 0;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Communications"
        description="Segmented email & SMS announcements with templates and send stats."
        actions={
          <Button onClick={() => toast.info("Compose (demo)")}>
            <Plus className="h-4 w-4" /> New Message
          </Button>
        }
      />
      <Badge tone="primary">v1 preview</Badge>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Stat label="Messages sent" value={sent.length.toString()} />
        <Stat label="Avg. open rate" value={`${Math.round(avgOpen * 100)}%`} />
        <Stat label="Segments" value="6" />
        <Stat label="Templates" value="9" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Send History</CardTitle>
        </CardHeader>
        <CardContent className="divide-y divide-border">
          {isLoading || !data
            ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="my-2 h-14 w-full" />)
            : data.map((c) => (
                <div key={c.id} className="flex items-center gap-3 py-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                    {c.channel === "email" ? <Mail className="h-5 w-5" /> : <MessageSquare className="h-5 w-5" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{c.subject}</p>
                    <p className="text-xs text-muted-foreground">
                      {c.segment} · {c.recipients} recipients
                      {c.sentAt && ` · ${formatDateTime(c.sentAt)}`}
                    </p>
                  </div>
                  {c.openRate !== undefined && (
                    <div className="hidden text-right sm:block">
                      <p className="text-sm font-semibold">{Math.round(c.openRate * 100)}%</p>
                      <p className="text-[11px] text-muted-foreground">open rate</p>
                    </div>
                  )}
                  <Badge tone={STATUS_TONE[c.status]}>{c.status}</Badge>
                </div>
              ))}
        </CardContent>
      </Card>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Card>
      <CardContent className="p-4">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="mt-1 font-display text-2xl font-semibold">{value}</p>
      </CardContent>
    </Card>
  );
}
