import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { CheckCircle2, Clock, MapPin, Plus, UsersRound } from "lucide-react";
import { groupsApi } from "@/data/api";
import { PageHeader } from "@/components/common/PageHeader";
import { Card, CardContent } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Progress } from "@/components/ui/Progress";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import type { GroupType } from "@/types";

const TYPE_LABEL: Record<GroupType, { label: string; tone: any }> = {
  small_group: { label: "Small Group", tone: "primary" },
  ministry: { label: "Ministry", tone: "sage" },
  team: { label: "Team", tone: "gold" },
  class: { label: "Class", tone: "muted" },
};

export default function Groups() {
  const toast = useToast();
  const { data: groups, isLoading } = useQuery({ queryKey: ["groups"], queryFn: groupsApi.list });

  return (
    <div className="space-y-5">
      <PageHeader
        title="Groups & Ministries"
        description="Small groups, teams, and ministries with attendance tracking."
        actions={
          <Button>
            <Plus className="h-4 w-4" /> New Group
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {isLoading || !groups
          ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-56 rounded-2xl" />)
          : groups.map((g, i) => (
              <motion.div
                key={g.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card className="flex h-full flex-col">
                  <CardContent className="flex flex-1 flex-col p-5">
                    <div className="flex items-start justify-between">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <UsersRound className="h-5 w-5" />
                      </div>
                      <Badge tone={TYPE_LABEL[g.type].tone}>{TYPE_LABEL[g.type].label}</Badge>
                    </div>
                    <h3 className="mt-3 font-display text-lg font-semibold">{g.name}</h3>
                    <p className="mt-1 line-clamp-2 flex-1 text-sm text-muted-foreground">{g.description}</p>

                    <div className="mt-3 space-y-1.5 text-sm text-muted-foreground">
                      <p className="flex items-center gap-2">
                        <Clock className="h-3.5 w-3.5" /> {g.meetingDay}s at {g.meetingTime}
                      </p>
                      <p className="flex items-center gap-2">
                        <MapPin className="h-3.5 w-3.5" /> {g.location}
                      </p>
                    </div>

                    <div className="mt-4">
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">Last attendance</span>
                        <span className="font-medium">{Math.round(g.lastAttendanceRate * 100)}%</span>
                      </div>
                      <Progress value={g.lastAttendanceRate * 100} indicatorClassName="bg-sage" />
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
                      <div className="flex items-center gap-2">
                        <Avatar name={g.leaderName} seed={g.leaderSeed} size="xs" />
                        <div className="leading-tight">
                          <p className="text-xs font-medium">{g.leaderName}</p>
                          <p className="text-[11px] text-muted-foreground">Leader</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold">{g.memberCount}</p>
                        <p className="text-[11px] text-muted-foreground">members</p>
                      </div>
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-4"
                      onClick={() => toast.success(`Check-in opened for ${g.name}`, { description: "Quick check-in UI (demo)" })}
                    >
                      <CheckCircle2 className="h-4 w-4" /> Start Check-in
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
      </div>
    </div>
  );
}
