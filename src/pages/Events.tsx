import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  parseISO,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { motion } from "framer-motion";
import {
  CalendarDays,
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Users,
} from "lucide-react";
import { eventsApi } from "@/data/api";
import { PageHeader } from "@/components/common/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Progress } from "@/components/ui/Progress";
import { Avatar } from "@/components/ui/Avatar";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { EventCategory } from "@/types";

const CATEGORY_TONE: Record<EventCategory, { dot: string; tone: any; label: string }> = {
  service: { dot: "bg-primary", tone: "primary", label: "Service" },
  meeting: { dot: "bg-[hsl(210_42%_50%)]", tone: "default", label: "Meeting" },
  class: { dot: "bg-sage", tone: "sage", label: "Class" },
  outreach: { dot: "bg-gold", tone: "gold", label: "Outreach" },
  social: { dot: "bg-[hsl(280_32%_54%)]", tone: "default", label: "Social" },
  youth: { dot: "bg-warning", tone: "warning", label: "Youth" },
};

export default function Events() {
  const toast = useToast();
  const qc = useQueryClient();
  const [cursor, setCursor] = useState(new Date());
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const { data: events, isLoading } = useQuery({ queryKey: ["events"], queryFn: eventsApi.list });

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(cursor));
    const end = endOfWeek(endOfMonth(cursor));
    return eachDayOfInterval({ start, end });
  }, [cursor]);

  const eventsByDay = useMemo(() => {
    const map = new Map<string, NonNullable<typeof events>>();
    events?.forEach((e) => {
      const key = format(parseISO(e.start), "yyyy-MM-dd");
      const arr = map.get(key) ?? [];
      arr.push(e);
      map.set(key, arr);
    });
    return map;
  }, [events]);

  const upcoming = useMemo(
    () => events?.filter((e) => parseISO(e.start) >= new Date()).slice(0, 6) ?? [],
    [events]
  );

  const selected = events?.find((e) => e.id === selectedId) ?? null;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Events & Calendar"
        description="Shared ministry calendar with room booking, RSVPs, and waitlists."
        actions={
          <Button onClick={() => toast.info("New event (demo)")}>
            <CalendarPlus className="h-4 w-4" /> New Event
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Calendar */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="text-lg">{format(cursor, "MMMM yyyy")}</CardTitle>
            <div className="flex items-center gap-1">
              <Button variant="outline" size="icon" onClick={() => setCursor(subMonths(cursor, 1))} aria-label="Previous month">
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setCursor(new Date())}>
                Today
              </Button>
              <Button variant="outline" size="icon" onClick={() => setCursor(addMonths(cursor, 1))} aria-label="Next month">
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-1 text-center">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                <div key={d} className="pb-2 text-[11px] font-semibold uppercase text-muted-foreground">
                  {d}
                </div>
              ))}
              {isLoading
                ? Array.from({ length: 35 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-lg" />)
                : days.map((day) => {
                    const key = format(day, "yyyy-MM-dd");
                    const dayEvents = eventsByDay.get(key) ?? [];
                    return (
                      <div
                        key={key}
                        className={cn(
                          "min-h-[76px] rounded-lg border border-transparent p-1.5 text-left transition-colors",
                          isSameMonth(day, cursor) ? "bg-muted/40" : "opacity-40",
                          isToday(day) && "ring-1 ring-primary"
                        )}
                      >
                        <span
                          className={cn(
                            "inline-flex h-6 w-6 items-center justify-center rounded-full text-xs",
                            isToday(day) && "bg-primary font-semibold text-primary-foreground"
                          )}
                        >
                          {format(day, "d")}
                        </span>
                        <div className="mt-0.5 space-y-0.5">
                          {dayEvents.slice(0, 2).map((e) => (
                            <button
                              key={e.id}
                              onClick={() => setSelectedId(e.id)}
                              className="flex w-full items-center gap-1 truncate rounded px-1 py-0.5 text-left text-[10px] hover:bg-background"
                            >
                              <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", CATEGORY_TONE[e.category].dot)} />
                              <span className="truncate">{e.title}</span>
                            </button>
                          ))}
                          {dayEvents.length > 2 && (
                            <span className="px-1 text-[10px] text-muted-foreground">+{dayEvents.length - 2} more</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
            </div>
          </CardContent>
        </Card>

        {/* Upcoming list */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Upcoming</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {isLoading
              ? Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)
              : upcoming.map((e, i) => (
                  <motion.button
                    key={e.id}
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04 }}
                    onClick={() => setSelectedId(e.id)}
                    className="flex w-full items-start gap-3 rounded-xl border border-border p-3 text-left transition-colors hover:bg-accent/50"
                  >
                    <div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-lg bg-muted text-center">
                      <span className="text-[10px] font-semibold uppercase text-muted-foreground">
                        {format(parseISO(e.start), "MMM")}
                      </span>
                      <span className="text-sm font-bold leading-none">{format(parseISO(e.start), "d")}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{e.title}</p>
                      <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-muted-foreground">
                        <MapPin className="h-3 w-3" /> {e.location}
                      </p>
                      <div className="mt-1.5 flex items-center gap-2">
                        <Badge tone={CATEGORY_TONE[e.category].tone}>{CATEGORY_TONE[e.category].label}</Badge>
                        {e.capacity && (
                          <span className="text-[11px] text-muted-foreground">
                            {e.registeredCount}/{e.capacity}
                          </span>
                        )}
                      </div>
                    </div>
                  </motion.button>
                ))}
          </CardContent>
        </Card>
      </div>

      <EventDialog eventId={selectedId} onClose={() => setSelectedId(null)} />
    </div>
  );

  function EventDialog({ eventId, onClose }: { eventId: string | null; onClose: () => void }) {
    const { data } = useQuery({
      queryKey: ["event", eventId],
      queryFn: () => eventsApi.get(eventId!),
      enabled: !!eventId,
    });
    const register = useMutation({
      mutationFn: () => eventsApi.register(eventId!, "p-001"),
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: ["events"] });
        qc.invalidateQueries({ queryKey: ["event", eventId] });
        toast.success("You're registered!", { description: selected?.title });
      },
    });

    const e = data?.event ?? selected;
    if (!eventId || !e) return <Dialog open={!!eventId} onClose={onClose} />;

    const pct = e.capacity ? (e.registeredIds.length / e.capacity) * 100 : 0;
    const full = e.capacity ? e.registeredIds.length >= e.capacity : false;

    return (
      <Dialog open={!!eventId} onClose={onClose} className="max-w-lg">
        <div className="space-y-4">
          <div>
            <Badge tone={CATEGORY_TONE[e.category].tone}>{CATEGORY_TONE[e.category].label}</Badge>
            <h2 className="mt-2 font-display text-2xl font-semibold">{e.title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{e.description}</p>
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm">
            <InfoRow icon={CalendarDays} label="When" value={formatDateTime(e.start)} />
            <InfoRow icon={MapPin} label="Where" value={e.location} />
          </div>

          {e.capacity && (
            <div>
              <div className="mb-1.5 flex items-center justify-between text-sm">
                <span className="flex items-center gap-1.5 font-medium">
                  <Users className="h-4 w-4" /> Registration
                </span>
                <span className="tabular-nums text-muted-foreground">
                  {e.registeredIds.length} / {e.capacity}
                  {e.waitlistIds.length > 0 && ` · ${e.waitlistIds.length} waitlisted`}
                </span>
              </div>
              <Progress value={pct} indicatorClassName={full ? "bg-warning" : "bg-sage"} />
            </div>
          )}

          {data?.registrants && data.registrants.length > 0 && (
            <div className="flex items-center gap-1.5">
              <div className="flex -space-x-2">
                {data.registrants.slice(0, 6).map((r) => (
                  <Avatar key={r.id} name={`${r.firstName} ${r.lastName}`} seed={r.avatarColorSeed} size="sm" className="ring-2 ring-card" />
                ))}
              </div>
              {e.registeredIds.length > 6 && (
                <span className="text-xs text-muted-foreground">+{e.registeredIds.length - 6} going</span>
              )}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
            <Button onClick={() => register.mutate()} disabled={register.isPending}>
              {full ? "Join Waitlist" : register.isPending ? "Registering…" : "Register"}
            </Button>
          </div>
        </div>
      </Dialog>
    );
  }
}

function InfoRow({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div className="rounded-lg bg-muted/50 p-3">
      <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
        <Icon className="h-3.5 w-3.5" /> {label}
      </p>
      <p className="mt-1 font-medium">{value}</p>
    </div>
  );
}
