import { Badge } from "@/components/ui/Badge";
import type { MembershipStatus } from "@/types";

const MAP: Record<MembershipStatus, { label: string; tone: "sage" | "primary" | "muted" | "gold" }> = {
  member: { label: "Member", tone: "sage" },
  attender: { label: "Regular Attender", tone: "primary" },
  visitor: { label: "Visitor", tone: "gold" },
  inactive: { label: "Inactive", tone: "muted" },
};

export function StatusBadge({ status }: { status: MembershipStatus }) {
  const { label, tone } = MAP[status];
  return <Badge tone={tone}>{label}</Badge>;
}
