import { BarChart3, Download, FileSpreadsheet, FileText, Users, HandCoins, CalendarDays } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

const REPORTS = [
  { id: "board", title: "Board Meeting Packet", desc: "Attendance, giving, and growth summary for the last quarter.", icon: BarChart3, formats: ["PDF", "CSV"] },
  { id: "giving", title: "Giving Summary", desc: "Contributions by fund, campaign, and giver over any date range.", icon: HandCoins, formats: ["CSV", "PDF"] },
  { id: "directory", title: "Member Directory", desc: "Full congregation export with contact info and membership status.", icon: Users, formats: ["CSV"] },
  { id: "attendance", title: "Attendance Report", desc: "Weekly attendance across groups and ministries.", icon: CalendarDays, formats: ["CSV", "PDF"] },
  { id: "statements", title: "Annual Giving Statements", desc: "Year-end tax receipts for all donors.", icon: FileText, formats: ["PDF"] },
  { id: "growth", title: "Assimilation Funnel", desc: "Visitor → attender → member conversion over time.", icon: FileSpreadsheet, formats: ["PDF"] },
];

export default function Reports() {
  const toast = useToast();
  return (
    <div className="space-y-5">
      <PageHeader title="Reports" description="Exportable reports for board meetings, staff, and compliance." />
      <Badge tone="primary">v1 preview</Badge>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {REPORTS.map((r) => (
          <Card key={r.id}>
            <CardContent className="flex h-full flex-col p-5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <r.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-3 font-display text-base font-semibold">{r.title}</h3>
              <p className="mt-1 flex-1 text-sm text-muted-foreground">{r.desc}</p>
              <div className="mt-4 flex items-center gap-2">
                {r.formats.map((f) => (
                  <Button
                    key={f}
                    variant="outline"
                    size="sm"
                    onClick={() => toast.success(`Generating ${r.title} (${f})`)}
                  >
                    <Download className="h-3.5 w-3.5" /> {f}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
