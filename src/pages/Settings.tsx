import { useQuery } from "@tanstack/react-query";
import { HandCoins, History, Settings2, ShieldCheck, Tags, UserCog } from "lucide-react";
import { settingsApi } from "@/data/api";
import { PageHeader } from "@/components/common/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Switch } from "@/components/ui/Switch";
import { Skeleton } from "@/components/ui/Skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import { ROLE_LABELS } from "@/context/AuthContext";
import { useToast } from "@/components/ui/Toast";
import { formatCurrency, relativeTime } from "@/lib/format";
import { useState } from "react";

const CATEGORY_TONE: Record<string, any> = { giving: "gold", people: "primary", settings: "sage", auth: "destructive" };

export default function Settings() {
  const toast = useToast();
  const { data: roles } = useQuery({ queryKey: ["settings", "roles"], queryFn: settingsApi.roles });
  const { data: funds } = useQuery({ queryKey: ["settings", "funds"], queryFn: settingsApi.funds });
  const { data: audit } = useQuery({ queryKey: ["settings", "audit"], queryFn: settingsApi.auditLog });

  const [flags, setFlags] = useState({ twoFactor: true, publicDirectory: false, giftReceipts: true });

  return (
    <div className="space-y-5">
      <PageHeader title="Admin Settings" description="Roles, funds, custom fields, and an audit trail of sensitive actions." />

      <Tabs defaultValue="roles">
        <TabsList>
          <TabsTrigger value="roles">Roles & Access</TabsTrigger>
          <TabsTrigger value="funds">Funds</TabsTrigger>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="audit">Audit Log</TabsTrigger>
        </TabsList>

        <TabsContent value="roles" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserCog className="h-4 w-4 text-primary" /> Team Members
              </CardTitle>
            </CardHeader>
            <CardContent className="divide-y divide-border">
              {roles?.map((u) => (
                <div key={u.id} className="flex items-center gap-3 py-3">
                  <Avatar name={u.name} seed={u.avatarColorSeed} size="sm" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">{u.name}</p>
                    <p className="text-xs text-muted-foreground">{u.email}</p>
                  </div>
                  <Badge tone={u.role === "admin" ? "primary" : "muted"}>{ROLE_LABELS[u.role]}</Badge>
                </div>
              )) ?? <Skeleton className="h-40 w-full" />}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="funds" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <HandCoins className="h-4 w-4 text-primary" /> Fund Configuration
              </CardTitle>
            </CardHeader>
            <CardContent className="divide-y divide-border">
              {funds?.map((f) => (
                <div key={f.id} className="flex items-center gap-3 py-3">
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: f.color }} />
                  <span className="flex-1 text-sm font-medium">{f.name}</span>
                  <span className="text-sm text-muted-foreground">
                    Goal {formatCurrency(f.goalCents, { compact: true })}
                  </span>
                </div>
              )) ?? <Skeleton className="h-40 w-full" />}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="general" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings2 className="h-4 w-4 text-primary" /> Preferences
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1">
              <ToggleRow
                icon={ShieldCheck}
                title="Require two-factor authentication"
                desc="Staff must use 2FA to sign in."
                checked={flags.twoFactor}
                onChange={(v) => {
                  setFlags((f) => ({ ...f, twoFactor: v }));
                  toast.success("Setting saved");
                }}
              />
              <ToggleRow
                icon={Tags}
                title="Public member directory"
                desc="Let members see each other's basic contact info."
                checked={flags.publicDirectory}
                onChange={(v) => {
                  setFlags((f) => ({ ...f, publicDirectory: v }));
                  toast.success("Setting saved");
                }}
              />
              <ToggleRow
                icon={HandCoins}
                title="Automatic gift receipts"
                desc="Email a receipt whenever a gift is recorded."
                checked={flags.giftReceipts}
                onChange={(v) => {
                  setFlags((f) => ({ ...f, giftReceipts: v }));
                  toast.success("Setting saved");
                }}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="audit" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <History className="h-4 w-4 text-primary" /> Audit Log
              </CardTitle>
              <p className="text-sm text-muted-foreground">Sensitive actions are recorded for accountability.</p>
            </CardHeader>
            <CardContent className="divide-y divide-border">
              {audit?.map((a) => (
                <div key={a.id} className="flex items-start gap-3 py-3">
                  <Avatar name={a.actorName} size="xs" />
                  <div className="flex-1">
                    <p className="text-sm">
                      <span className="font-medium">{a.actorName}</span>{" "}
                      <span className="text-muted-foreground">{a.action.toLowerCase()}</span>
                    </p>
                    <p className="text-xs text-muted-foreground">{a.target}</p>
                  </div>
                  <div className="text-right">
                    <Badge tone={CATEGORY_TONE[a.category]}>{a.category}</Badge>
                    <p className="mt-1 text-[11px] text-muted-foreground">{relativeTime(a.at)}</p>
                  </div>
                </div>
              )) ?? <Skeleton className="h-40 w-full" />}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ToggleRow({
  icon: Icon,
  title,
  desc,
  checked,
  onChange,
}: {
  icon: React.ElementType;
  title: string;
  desc: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center gap-3 py-3">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted text-muted-foreground">
        <Icon className="h-4 w-4" />
      </div>
      <div className="flex-1">
        <p className="text-sm font-medium">{title}</p>
        <p className="text-xs text-muted-foreground">{desc}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} label={title} />
    </div>
  );
}
