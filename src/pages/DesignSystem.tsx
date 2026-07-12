import { useState } from "react";
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { Bell, Check, Heart, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { EmptyState } from "@/components/common/EmptyState";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input, Label, Select, Textarea } from "@/components/ui/Input";
import { Avatar } from "@/components/ui/Avatar";
import { Switch } from "@/components/ui/Switch";
import { Progress } from "@/components/ui/Progress";
import { Skeleton } from "@/components/ui/Skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import { useToast } from "@/components/ui/Toast";
import { SERIES, ChartTooltip } from "@/components/charts/chart-theme";
import { Inbox } from "lucide-react";

const barData = [
  { name: "Mon", value: 40 },
  { name: "Tue", value: 62 },
  { name: "Wed", value: 55 },
  { name: "Thu", value: 78 },
  { name: "Fri", value: 48 },
];
const pieData = [
  { name: "General", value: 55 },
  { name: "Missions", value: 20 },
  { name: "Building", value: 15 },
  { name: "Youth", value: 10 },
];

export default function DesignSystem() {
  const toast = useToast();
  const [sw, setSw] = useState(true);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Design System"
        description="The ShepherdOS UI kit — for design QA and consistent component reuse."
      />

      {/* Colors */}
      <Section title="Color Tokens" desc="Warm, professional palette — terracotta primary with sage & gold accents.">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {[
            ["Primary", "bg-primary", "text-primary-foreground"],
            ["Sage", "bg-sage", "text-sage-foreground"],
            ["Gold", "bg-gold", "text-gold-foreground"],
            ["Success", "bg-success", "text-success-foreground"],
            ["Warning", "bg-warning", "text-warning-foreground"],
            ["Destructive", "bg-destructive", "text-destructive-foreground"],
          ].map(([name, bg, fg]) => (
            <div key={name} className={`flex h-20 flex-col justify-end rounded-xl p-3 ${bg} ${fg}`}>
              <span className="text-xs font-medium">{name}</span>
            </div>
          ))}
        </div>
      </Section>

      {/* Typography */}
      <Section title="Typography" desc="Fraunces for display headings, Inter for UI & body.">
        <div className="space-y-2">
          <p className="font-display text-4xl font-semibold">Display Heading</p>
          <p className="font-display text-2xl font-semibold">Section Title</p>
          <p className="text-base">Body text — the quick brown fox jumps over the lazy dog.</p>
          <p className="text-sm text-muted-foreground">Muted secondary text for descriptions and metadata.</p>
        </div>
      </Section>

      {/* Buttons */}
      <Section title="Buttons" desc="Variants and sizes.">
        <div className="flex flex-wrap items-center gap-3">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="gold">Gold</Button>
          <Button variant="destructive">
            <Trash2 className="h-4 w-4" /> Delete
          </Button>
          <Button disabled>Disabled</Button>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <Button size="sm">Small</Button>
          <Button size="md">Medium</Button>
          <Button size="lg">Large</Button>
          <Button size="icon" variant="outline" aria-label="Like">
            <Heart className="h-4 w-4" />
          </Button>
        </div>
      </Section>

      {/* Badges */}
      <Section title="Badges & Status" desc="Tones and membership status badges.">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="primary">Primary</Badge>
          <Badge tone="sage">Sage</Badge>
          <Badge tone="gold">Gold</Badge>
          <Badge tone="muted">Muted</Badge>
          <Badge tone="warning">Warning</Badge>
          <Badge tone="destructive">Destructive</Badge>
          <Badge tone="outline">Outline</Badge>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <StatusBadge status="member" />
          <StatusBadge status="attender" />
          <StatusBadge status="visitor" />
          <StatusBadge status="inactive" />
        </div>
      </Section>

      {/* Forms */}
      <Section title="Form Controls" desc="Inputs, selects, textareas, switches — with visible labels.">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="ds-name">Full name</Label>
            <Input id="ds-name" placeholder="Jane Doe" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ds-status">Membership status</Label>
            <Select id="ds-status">
              <option>Member</option>
              <option>Regular Attender</option>
              <option>Visitor</option>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ds-err">Email (error state)</Label>
            <Input id="ds-err" defaultValue="not-an-email" aria-invalid className="border-destructive focus-visible:ring-destructive" />
            <p className="text-xs text-destructive">Please enter a valid email address.</p>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ds-note">Note</Label>
            <Textarea id="ds-note" placeholder="Add a note…" />
          </div>
        </div>
        <div className="mt-4 flex items-center gap-3">
          <Switch checked={sw} onCheckedChange={setSw} label="Toggle setting" />
          <span className="text-sm">Switch is {sw ? "on" : "off"}</span>
        </div>
      </Section>

      {/* Avatars + Progress */}
      <Section title="Avatars & Progress">
        <div className="flex items-center gap-3">
          <Avatar name="Grace Okafor" size="xs" />
          <Avatar name="David Bennett" size="sm" />
          <Avatar name="Amara Mensah" size="md" />
          <Avatar name="Caleb Rivera" size="lg" />
          <Avatar name="Naomi Carter" size="xl" />
        </div>
        <div className="mt-4 max-w-md space-y-3">
          <Progress value={72} />
          <Progress value={45} indicatorClassName="bg-sage" />
          <Progress value={90} indicatorClassName="bg-gold" />
        </div>
      </Section>

      {/* Charts */}
      <Section title="Charts" desc="Recharts styled with the app's chart palette.">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Bar</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={barData}>
                  <Tooltip content={<ChartTooltip />} cursor={{ fill: "hsl(var(--muted) / 0.5)" }} />
                  <Bar dataKey="value" fill={SERIES[0]} radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Donut</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Tooltip content={<ChartTooltip />} />
                  <Pie data={pieData} dataKey="value" innerRadius={45} outerRadius={75} paddingAngle={2}>
                    {pieData.map((_, i) => (
                      <Cell key={i} fill={SERIES[i % SERIES.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </Section>

      {/* Tabs + Toasts */}
      <Section title="Tabs & Toasts">
        <Tabs defaultValue="a">
          <TabsList>
            <TabsTrigger value="a">Overview</TabsTrigger>
            <TabsTrigger value="b">Details</TabsTrigger>
            <TabsTrigger value="c">Activity</TabsTrigger>
          </TabsList>
          <TabsContent value="a" className="mt-3 text-sm text-muted-foreground">Overview panel content.</TabsContent>
          <TabsContent value="b" className="mt-3 text-sm text-muted-foreground">Details panel content.</TabsContent>
          <TabsContent value="c" className="mt-3 text-sm text-muted-foreground">Activity panel content.</TabsContent>
        </Tabs>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => toast.success("Saved successfully", { description: "Your changes are live." })}>
            <Check className="h-4 w-4" /> Success toast
          </Button>
          <Button variant="outline" onClick={() => toast.info("Heads up", { description: "This is an info message." })}>
            <Bell className="h-4 w-4" /> Info toast
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              toast.error("Record deleted", {
                description: "Jane Doe was removed.",
                action: { label: "Undo", onClick: () => toast.success("Restored") },
              })
            }
          >
            <Trash2 className="h-4 w-4" /> With undo
          </Button>
        </div>
      </Section>

      {/* Skeletons + Empty */}
      <Section title="Loading & Empty States">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Card>
            <CardContent className="space-y-3 p-5">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-40" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-2/3" />
            </CardContent>
          </Card>
          <EmptyState
            icon={Inbox}
            title="Nothing here yet"
            description="This is the reusable empty state used across every list and table."
            action={<Button variant="outline">Take action</Button>}
          />
        </div>
      </Section>
    </div>
  );
}

function Section({ title, desc, children }: { title: string; desc?: string; children: React.ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {desc && <p className="text-sm text-muted-foreground">{desc}</p>}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}
