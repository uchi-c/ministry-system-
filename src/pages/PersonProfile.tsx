import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  CalendarClock,
  HandCoins,
  Mail,
  MapPin,
  MessageSquarePlus,
  Phone,
  Pin,
  StickyNote,
  UsersRound,
  Cake,
  Droplets,
  Lock,
} from "lucide-react";
import { peopleApi } from "@/data/api";
import { PageHeader } from "@/components/common/PageHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { EmptyState } from "@/components/common/EmptyState";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Progress } from "@/components/ui/Progress";
import { Textarea } from "@/components/ui/Input";
import { Skeleton } from "@/components/ui/Skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import { useToast } from "@/components/ui/Toast";
import { useAuth } from "@/context/AuthContext";
import { ageFrom, formatCurrency, formatDate, relativeTime } from "@/lib/format";

export default function PersonProfile() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { can, user } = useAuth();
  const toast = useToast();
  const qc = useQueryClient();
  const [noteBody, setNoteBody] = useState("");

  const { data, isLoading } = useQuery({ queryKey: ["person", id], queryFn: () => peopleApi.get(id) });

  const addNote = useMutation({
    mutationFn: (body: string) => peopleApi.addNote(id, body, user.name),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["person", id] });
      setNoteBody("");
      toast.success("Note added");
    },
  });

  if (isLoading || !data) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-40 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  const { person, household, householdMembers, gifts, groups, totalGivenCents, attendanceRate } = data;
  const fullName = `${person.firstName} ${person.lastName}`;
  const age = ageFrom(person.birthdate);

  return (
    <div className="space-y-5">
      <button
        onClick={() => navigate("/people")}
        className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back to directory
      </button>

      {/* Header card */}
      <Card className="overflow-hidden">
        <div className="h-20 bg-gradient-to-r from-primary/15 via-gold/10 to-sage/15" />
        <CardContent className="pt-0">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
            <Avatar name={fullName} seed={person.avatarColorSeed} size="xl" className="-mt-10 ring-4 ring-card" />
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-2xl font-semibold">{fullName}</h1>
                <StatusBadge status={person.membershipStatus} />
              </div>
              <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                {person.email && (
                  <span className="inline-flex items-center gap-1">
                    <Mail className="h-3.5 w-3.5" /> {person.email}
                  </span>
                )}
                {person.phone && (
                  <span className="inline-flex items-center gap-1">
                    <Phone className="h-3.5 w-3.5" /> {person.phone}
                  </span>
                )}
                {age && <span>{age} yrs</span>}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={() => toast.info("Opening email composer…")}>
                <Mail className="h-4 w-4" /> Email
              </Button>
              {can("people:write") && (
                <Button size="sm" onClick={() => toast.success("Edit mode (demo)")}>
                  Edit Profile
                </Button>
              )}
            </div>
          </div>

          {person.tags.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {person.tags.map((t) => (
                <Badge key={t} tone="primary">
                  {t}
                </Badge>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="giving">Giving</TabsTrigger>
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
          <TabsTrigger value="groups">Groups</TabsTrigger>
          <TabsTrigger value="notes">Notes</TabsTrigger>
        </TabsList>

        {/* Overview */}
        <TabsContent value="overview" className="mt-4">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Details</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-x-6 gap-y-4 text-sm sm:grid-cols-3">
                <Detail icon={Cake} label="Birthday" value={person.birthdate ? formatDate(person.birthdate, "MMMM d") : "—"} />
                <Detail icon={CalendarClock} label="Joined" value={formatDate(person.joinedAt)} />
                <Detail
                  icon={Droplets}
                  label="Baptism"
                  value={person.baptismDate ? formatDate(person.baptismDate) : "Not recorded"}
                />
                <Detail icon={MapPin} label="Campus" value={person.campus} />
                <Detail
                  icon={CalendarClock}
                  label="Anniversary"
                  value={person.anniversary ? formatDate(person.anniversary, "MMMM d") : "—"}
                />
                <Detail
                  icon={UsersRound}
                  label="Relationship"
                  value={person.relationship === "head" ? "Head of household" : person.relationship}
                  capitalize
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Household</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="font-medium">{household?.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {household?.addressLine1}, {household?.city}, {household?.state}
                    </p>
                  </div>
                </div>
                <div className="space-y-1.5 pt-1">
                  {householdMembers.length === 0 && (
                    <p className="text-sm text-muted-foreground">No other household members.</p>
                  )}
                  {householdMembers.map((m) => (
                    <Link
                      key={m.id}
                      to={`/people/${m.id}`}
                      className="flex items-center gap-2.5 rounded-lg p-1 hover:bg-accent/50"
                    >
                      <Avatar name={`${m.firstName} ${m.lastName}`} seed={m.avatarColorSeed} size="xs" />
                      <span className="flex-1 text-sm">
                        {m.firstName} {m.lastName}
                      </span>
                      <span className="text-xs capitalize text-muted-foreground">{m.relationship}</span>
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Activity timeline */}
          <Card className="mt-4">
            <CardHeader>
              <CardTitle>Activity Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <Timeline person={person} gifts={gifts} groups={groups} canSeeGiving={can("giving:read_amounts")} />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Giving */}
        <TabsContent value="giving" className="mt-4">
          {!can("giving:read") ? (
            <RestrictedCard />
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              <Card>
                <CardContent className="p-5">
                  <p className="text-sm text-muted-foreground">Total given</p>
                  <p className="mt-1 font-display text-3xl font-semibold">
                    {can("giving:read_amounts") ? formatCurrency(totalGivenCents) : "•••••"}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">{gifts.length} gifts on record</p>
                </CardContent>
              </Card>
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="text-base">Gift History</CardTitle>
                </CardHeader>
                <CardContent>
                  {gifts.length === 0 ? (
                    <EmptyState icon={HandCoins} title="No giving history" description="This person has no recorded gifts yet." />
                  ) : (
                    <div className="divide-y divide-border">
                      {gifts.slice(0, 12).map((g) => (
                        <div key={g.id} className="flex items-center justify-between py-2.5 text-sm">
                          <div>
                            <p className="font-medium">{formatDate(g.date)}</p>
                            <p className="text-xs capitalize text-muted-foreground">
                              {g.method} {g.recurring && "· recurring"}
                            </p>
                          </div>
                          <span className="font-semibold tabular-nums">
                            {can("giving:read_amounts") ? formatCurrency(g.amountCents) : "•••"}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        {/* Attendance */}
        <TabsContent value="attendance" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Attendance Rate</CardTitle>
              <p className="text-sm text-muted-foreground">Across groups over the last 3 months</p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-end gap-3">
                <span className="font-display text-4xl font-semibold">{Math.round(attendanceRate * 100)}%</span>
                <Badge tone={attendanceRate > 0.7 ? "sage" : attendanceRate > 0.4 ? "gold" : "muted"} className="mb-1.5">
                  {attendanceRate > 0.7 ? "Highly engaged" : attendanceRate > 0.4 ? "Regular" : "Occasional"}
                </Badge>
              </div>
              <Progress value={attendanceRate * 100} indicatorClassName="bg-sage" />
              {groups.length === 0 && (
                <p className="text-sm text-muted-foreground">Not currently in any groups with tracked attendance.</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Groups */}
        <TabsContent value="groups" className="mt-4">
          {groups.length === 0 ? (
            <EmptyState
              icon={UsersRound}
              title="Not in any groups yet"
              description="Connect this person to a small group or ministry team to help them get plugged in."
              action={<Button variant="outline">Add to a group</Button>}
            />
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {groups.map((g) => (
                <Card key={g.id}>
                  <CardContent className="flex items-center gap-3 p-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <UsersRound className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-medium">{g.name}</p>
                      <p className="text-xs capitalize text-muted-foreground">
                        {g.type.replace("_", " ")} · {g.meetingDay}s
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Notes */}
        <TabsContent value="notes" className="mt-4">
          <Card>
            <CardContent className="p-5">
              {can("people:write") && (
                <div className="mb-4">
                  <Textarea
                    value={noteBody}
                    onChange={(e) => setNoteBody(e.target.value)}
                    placeholder="Add a pastoral note, follow-up, or prayer request…"
                  />
                  <div className="mt-2 flex justify-end">
                    <Button
                      size="sm"
                      disabled={!noteBody.trim() || addNote.isPending}
                      onClick={() => addNote.mutate(noteBody.trim())}
                    >
                      <MessageSquarePlus className="h-4 w-4" />
                      {addNote.isPending ? "Saving…" : "Add note"}
                    </Button>
                  </div>
                </div>
              )}
              {person.notes.length === 0 ? (
                <EmptyState
                  icon={StickyNote}
                  title="No notes yet"
                  description="Notes help your team stay coordinated on pastoral care and follow-ups."
                />
              ) : (
                <div className="space-y-3">
                  {person.notes.map((n) => (
                    <div key={n.id} className="rounded-xl border border-border p-3.5">
                      <div className="flex items-center gap-2">
                        <Avatar name={n.authorName} size="xs" />
                        <span className="text-sm font-medium">{n.authorName}</span>
                        {n.pinned && (
                          <Badge tone="gold">
                            <Pin className="h-3 w-3" /> Pinned
                          </Badge>
                        )}
                        <span className="ml-auto text-xs text-muted-foreground">{relativeTime(n.createdAt)}</span>
                      </div>
                      <p className="mt-2 text-sm text-foreground/90">{n.body}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Detail({
  icon: Icon,
  label,
  value,
  capitalize,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  capitalize?: boolean;
}) {
  return (
    <div>
      <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
        <Icon className="h-3.5 w-3.5" /> {label}
      </p>
      <p className={`mt-1 font-medium ${capitalize ? "capitalize" : ""}`}>{value}</p>
    </div>
  );
}

function RestrictedCard() {
  return (
    <EmptyState
      icon={Lock}
      title="Giving details are restricted"
      description="Your current role can't view individual giving records. Switch to Staff or Admin to see this tab."
    />
  );
}

function Timeline({
  person,
  gifts,
  groups,
  canSeeGiving,
}: {
  person: { joinedAt: string; baptismDate?: string | null; notes: { id: string; body: string; createdAt: string }[] };
  gifts: { id: string; date: string; amountCents: number }[];
  groups: { id: string; name: string }[];
  canSeeGiving: boolean;
}) {
  const events = [
    { id: "joined", date: person.joinedAt, icon: CalendarClock, tone: "primary", label: "Joined the church" },
    ...(person.baptismDate
      ? [{ id: "baptism", date: person.baptismDate, icon: Droplets, tone: "sage", label: "Baptized" }]
      : []),
    ...groups.slice(0, 1).map((g) => ({
      id: `grp-${g.id}`,
      date: person.joinedAt,
      icon: UsersRound,
      tone: "gold",
      label: `Joined ${g.name}`,
    })),
    ...gifts.slice(0, 3).map((g) => ({
      id: g.id,
      date: g.date,
      icon: HandCoins,
      tone: "gold",
      label: canSeeGiving ? `Gift of ${formatCurrency(g.amountCents)}` : "Recorded a gift",
    })),
    ...person.notes.slice(0, 2).map((n) => ({
      id: n.id,
      date: n.createdAt,
      icon: StickyNote,
      tone: "muted",
      label: n.body.length > 60 ? n.body.slice(0, 60) + "…" : n.body,
    })),
  ]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 7);

  const toneMap: Record<string, string> = {
    primary: "bg-primary/10 text-primary",
    sage: "bg-sage/15 text-sage",
    gold: "bg-gold/20 text-gold",
    muted: "bg-muted text-muted-foreground",
  };

  return (
    <div className="relative space-y-4 pl-2">
      {events.map((e, i) => (
        <div key={e.id} className="relative flex gap-3">
          {i < events.length - 1 && <span className="absolute left-[15px] top-8 h-full w-px bg-border" />}
          <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${toneMap[e.tone]}`}>
            <e.icon className="h-4 w-4" />
          </div>
          <div className="pt-1">
            <p className="text-sm font-medium">{e.label}</p>
            <p className="text-xs text-muted-foreground">{formatDate(e.date)}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
