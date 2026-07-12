import {
  addDays,
  addMonths,
  format,
  startOfWeek,
  subDays,
  subMonths,
  subYears,
} from "date-fns";
import type {
  AttendanceRecord,
  AuditEntry,
  ChurchEvent,
  Communication,
  Fund,
  Gift,
  Group,
  Household,
  MembershipStatus,
  Person,
  Pledge,
  Resource,
  Sermon,
  User,
  VolunteerAssignment,
  VolunteerRole,
} from "@/types";

// ---------------------------------------------------------------------------
// Deterministic PRNG (mulberry32) so the demo data is identical on every run.
// ---------------------------------------------------------------------------
function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(20260712);

const pick = <T>(arr: T[]): T => arr[Math.floor(rand() * arr.length)];
const chance = (p: number) => rand() < p;
const between = (min: number, max: number) => min + rand() * (max - min);
const intBetween = (min: number, max: number) => Math.floor(between(min, max + 1));
const iso = (d: Date) => format(d, "yyyy-MM-dd");
const isoDateTime = (d: Date) => d.toISOString();

const FIRST_M = [
  "James", "David", "Samuel", "Emeka", "Daniel", "Michael", "Joshua", "Caleb",
  "Isaac", "Marcus", "Elijah", "Nathan", "Gabriel", "Tobi", "Andre", "Peter",
  "Simon", "Aaron", "Levi", "Kofi",
];
const FIRST_F = [
  "Sarah", "Grace", "Ruth", "Amara", "Naomi", "Hannah", "Esther", "Chioma",
  "Deborah", "Lydia", "Priscilla", "Abigail", "Miriam", "Zara", "Ada", "Joy",
  "Rebecca", "Leah", "Tabitha", "Ngozi",
];
const LAST = [
  "Okafor", "Bennett", "Adeyemi", "Carter", "Mensah", "Thompson", "Nwosu",
  "Rivera", "Owusu", "Dawson", "Achebe", "Foster", "Balogun", "Hughes",
  "Okonkwo", "Palmer", "Eze", "Coleman", "Ibrahim", "Sharpe",
];
const CITIES = [
  ["Riverside", "CA", "92501"],
  ["Aurora", "CO", "80010"],
  ["Plano", "TX", "75023"],
  ["Marietta", "GA", "30060"],
  ["Naperville", "IL", "60540"],
];
const STREETS = [
  "Maple Ave", "Cedar Ln", "Oak Grove Rd", "Sycamore St", "Willow Way",
  "Bethel Dr", "Harvest Ct", "Grace Blvd", "Shepherd Pass", "Vineyard Rd",
];
const TAGS_POOL = [
  "new believer", "needs follow-up", "baptism interest", "small group",
  "first-time guest", "serving team", "prayer request", "newcomer",
  "leadership track", "financial partner",
];
const CAMPUSES = ["Main Campus", "Downtown", "West Campus"];

// ---------------------------------------------------------------------------
// Users (for the role switcher / RBAC demo)
// ---------------------------------------------------------------------------
export const users: User[] = [
  { id: "u-admin", name: "Rev. Grace Okafor", email: "grace@shepherdos.church", role: "admin", avatarColorSeed: "Grace Okafor" },
  { id: "u-staff", name: "David Bennett", email: "david@shepherdos.church", role: "staff", avatarColorSeed: "David Bennett" },
  { id: "u-leader", name: "Amara Mensah", email: "amara@shepherdos.church", role: "leader", avatarColorSeed: "Amara Mensah" },
  { id: "u-vol", name: "Caleb Rivera", email: "caleb@shepherdos.church", role: "volunteer", avatarColorSeed: "Caleb Rivera" },
  { id: "u-board", name: "Elder Thomas Carter", email: "thomas@shepherdos.church", role: "board", avatarColorSeed: "Thomas Carter" },
];

// ---------------------------------------------------------------------------
// Households + People
// ---------------------------------------------------------------------------
const households: Household[] = [];
const people: Person[] = [];

const membershipDist = (): MembershipStatus => {
  const r = rand();
  if (r < 0.14) return "visitor";
  if (r < 0.34) return "attender";
  if (r < 0.9) return "member";
  return "inactive";
};

let personCounter = 0;
function makePerson(
  householdId: string,
  lastName: string,
  relationship: Person["relationship"],
  gender: "male" | "female",
  campus: string,
  ageMin: number,
  ageMax: number,
  status?: MembershipStatus
): Person {
  personCounter++;
  const id = `p-${personCounter.toString().padStart(3, "0")}`;
  const firstName = gender === "male" ? pick(FIRST_M) : pick(FIRST_F);
  const age = intBetween(ageMin, ageMax);
  const birthdate = iso(subDays(subYears(new Date(), age), intBetween(0, 364)));
  const memberStatus = status ?? membershipDist();
  // Visitors are recent by nature; members/attenders have longer tenure. This
  // keeps the "new visitors (30d)" dashboard KPI populated realistically.
  const joined =
    memberStatus === "visitor"
      ? subDays(new Date(), intBetween(1, 40))
      : subDays(new Date(), intBetween(60, 2200));
  const tags: string[] = [];
  const tagCount = chance(0.55) ? intBetween(1, 3) : 0;
  for (let i = 0; i < tagCount; i++) {
    const t = pick(TAGS_POOL);
    if (!tags.includes(t)) tags.push(t);
  }
  const isAdult = relationship !== "child";
  return {
    id,
    householdId,
    relationship,
    firstName,
    lastName,
    email: isAdult ? `${firstName.toLowerCase()}.${lastName.toLowerCase()}@example.com` : undefined,
    phone: isAdult ? `(${intBetween(200, 989)}) ${intBetween(200, 989)}-${intBetween(1000, 9999)}` : undefined,
    gender,
    birthdate,
    anniversary:
      (relationship === "head" || relationship === "spouse") && chance(0.8)
        ? iso(subYears(new Date(), intBetween(1, 30)))
        : null,
    membershipStatus: memberStatus,
    joinedAt: iso(joined),
    baptismDate: memberStatus === "member" && chance(0.85) ? iso(subDays(joined, -intBetween(30, 400))) : null,
    confirmationDate: memberStatus === "member" && chance(0.4) ? iso(subDays(joined, -intBetween(60, 600))) : null,
    tags,
    campus,
    avatarColorSeed: `${firstName} ${lastName}`,
    notes: [],
  };
}

const NOTE_BODIES = [
  "Followed up after service — interested in joining a small group.",
  "Requested prayer for a job transition. Checking in next week.",
  "New to the area, moved from out of state. Connected with welcome team.",
  "Expressed interest in baptism. Scheduled a conversation with pastoral staff.",
  "Volunteered to help with the youth retreat.",
  "Celebrating a new baby in the family — sent a card.",
];

for (let h = 0; h < 34; h++) {
  const lastName = LAST[h % LAST.length] + (h >= LAST.length ? " " + (Math.floor(h / LAST.length) + 1) : "");
  const cleanLast = LAST[h % LAST.length];
  const [city, state, zip] = pick(CITIES);
  const campus = pick(CAMPUSES);
  const householdId = `hh-${(h + 1).toString().padStart(3, "0")}`;
  households.push({
    id: householdId,
    name: `The ${cleanLast} Family`,
    addressLine1: `${intBetween(100, 9899)} ${pick(STREETS)}`,
    city,
    state,
    zip,
    photoSeed: cleanLast + h,
  });

  const structure = rand();
  if (structure < 0.55) {
    // couple, maybe kids
    const head = makePerson(householdId, cleanLast, "head", chance(0.5) ? "male" : "female", campus, 28, 62);
    const spouse = makePerson(householdId, cleanLast, "spouse", head.gender === "male" ? "female" : "male", campus, 27, 60, head.membershipStatus);
    people.push(head, spouse);
    const kids = intBetween(0, 3);
    for (let k = 0; k < kids; k++) {
      people.push(makePerson(householdId, cleanLast, "child", chance(0.5) ? "male" : "female", campus, 1, 19, chance(0.5) ? "member" : "attender"));
    }
  } else if (structure < 0.8) {
    // single adult
    people.push(makePerson(householdId, cleanLast, "head", chance(0.5) ? "male" : "female", campus, 22, 70));
  } else {
    // single parent + kid(s)
    const head = makePerson(householdId, cleanLast, "head", chance(0.5) ? "male" : "female", campus, 30, 55);
    people.push(head);
    const kids = intBetween(1, 3);
    for (let k = 0; k < kids; k++) {
      people.push(makePerson(householdId, cleanLast, "child", chance(0.5) ? "male" : "female", campus, 2, 18, "attender"));
    }
  }
}

// attach some notes
people.forEach((p) => {
  if (p.relationship !== "child" && chance(0.35)) {
    const n = intBetween(1, 2);
    for (let i = 0; i < n; i++) {
      p.notes.push({
        id: `${p.id}-note-${i}`,
        authorName: pick(users.filter((u) => u.role !== "board")).name,
        body: pick(NOTE_BODIES),
        createdAt: isoDateTime(subDays(new Date(), intBetween(1, 120))),
        pinned: i === 0 && chance(0.3),
      });
    }
  }
});

const adults = people.filter((p) => p.relationship !== "child");

// ---------------------------------------------------------------------------
// Groups + Attendance (3 months of weekly sessions)
// ---------------------------------------------------------------------------
const groupSpecs: Array<Omit<Group, "id" | "leaderId" | "memberIds">> = [
  { name: "Tuesday Life Group", type: "small_group", description: "Midweek Bible study and community for young families.", meetingDay: "Tuesday", meetingTime: "7:00 PM", location: "Bennett Home", capacity: 16 },
  { name: "Worship Team", type: "team", description: "Vocalists and musicians serving weekend gatherings.", meetingDay: "Thursday", meetingTime: "6:30 PM", location: "Main Sanctuary", capacity: 20 },
  { name: "Youth Ministry", type: "ministry", description: "Middle & high school students growing in faith together.", meetingDay: "Wednesday", meetingTime: "6:00 PM", location: "The Loft", capacity: 40 },
  { name: "Men's Fellowship", type: "small_group", description: "Early morning study, prayer, and accountability.", meetingDay: "Saturday", meetingTime: "7:30 AM", location: "Fellowship Hall", capacity: 24 },
  { name: "Ushers & Greeters", type: "team", description: "Creating a warm welcome for every guest.", meetingDay: "Sunday", meetingTime: "8:30 AM", location: "Main Lobby", capacity: 18 },
  { name: "Women of Grace", type: "small_group", description: "Encouragement, study, and mentorship for women.", meetingDay: "Monday", meetingTime: "10:00 AM", location: "Room 202", capacity: 22 },
];

const groups: Group[] = [];
const attendance: AttendanceRecord[] = [];

groupSpecs.forEach((spec, i) => {
  const id = `g-${(i + 1).toString().padStart(2, "0")}`;
  const leader = pick(adults);
  const size = intBetween(8, Math.min(spec.capacity ?? 18, 18));
  const memberIds = [...new Set([leader.id, ...Array.from({ length: size }, () => pick(people).id)])];
  const group: Group = { ...spec, id, leaderId: leader.id, memberIds };
  groups.push(group);

  // weekly attendance for ~13 weeks
  let cursor = startOfWeek(subMonths(new Date(), 3));
  let idx = 0;
  while (cursor < new Date()) {
    const present = memberIds.filter(() => chance(between(0.55, 0.85)));
    attendance.push({
      id: `${id}-att-${idx}`,
      groupId: id,
      date: iso(cursor),
      presentIds: present,
      totalExpected: memberIds.length,
    });
    cursor = addDays(cursor, 7);
    idx++;
  }
});

// ---------------------------------------------------------------------------
// Funds + Gifts (3+ months of giving history) + Pledges
// ---------------------------------------------------------------------------
const funds: Fund[] = [
  { id: "f-general", name: "General", goalCents: 4_500_000, color: "hsl(14 55% 50%)" },
  { id: "f-missions", name: "Missions", goalCents: 1_200_000, color: "hsl(145 25% 42%)" },
  { id: "f-building", name: "Building", goalCents: 2_000_000, color: "hsl(38 62% 52%)" },
  { id: "f-benevolence", name: "Benevolence", goalCents: 600_000, color: "hsl(210 40% 50%)" },
  { id: "f-youth", name: "Youth", goalCents: 400_000, color: "hsl(280 35% 55%)" },
];

const gifts: Gift[] = [];
let giftCounter = 0;
// Each giving adult has a monthly-ish rhythm across the last 4 months.
const givers = adults.filter(() => chance(0.75));
givers.forEach((person) => {
  const baseGift = pick([2500, 5000, 7500, 10000, 15000, 25000, 40000]);
  const isRecurring = chance(0.45);
  const preferredFund = chance(0.7) ? funds[0] : pick(funds);
  for (let monthsAgo = 4; monthsAgo >= 0; monthsAgo--) {
    const gifts_this_month = isRecurring ? 1 : chance(0.7) ? intBetween(1, 4) : 0;
    for (let g = 0; g < gifts_this_month; g++) {
      giftCounter++;
      const date = subDays(subMonths(new Date(), monthsAgo), intBetween(0, 27));
      if (date > new Date()) continue;
      const fund = chance(0.75) ? preferredFund : pick(funds);
      const jitter = between(0.8, 1.3);
      gifts.push({
        id: `gift-${giftCounter}`,
        personId: person.id,
        fundId: fund.id,
        amountCents: Math.round((baseGift * jitter) / 100) * 100,
        date: iso(date),
        method: pick<Gift["method"]>(["card", "card", "ach", "cash", "check"]),
        recurring: isRecurring,
        campaign: fund.id === "f-building" ? "Building Together 2026" : undefined,
      });
    }
  }
});

const pledges: Pledge[] = givers
  .filter(() => chance(0.3))
  .slice(0, 14)
  .map((person, i) => {
    const amount = pick([120000, 250000, 500000, 1000000]);
    return {
      id: `pledge-${i + 1}`,
      personId: person.id,
      fundId: "f-building",
      amountCents: amount,
      fulfilledCents: Math.round(amount * between(0.1, 0.85)),
      campaign: "Building Together 2026",
      dueDate: iso(addMonths(new Date(), intBetween(2, 10))),
    };
  });

// ---------------------------------------------------------------------------
// Resources + Events (recurring service, meetings, socials) + registrations
// ---------------------------------------------------------------------------
const resources: Resource[] = [
  { id: "r-sanctuary", name: "Main Sanctuary", capacity: 450 },
  { id: "r-hall", name: "Fellowship Hall", capacity: 180 },
  { id: "r-loft", name: "The Loft", capacity: 60 },
  { id: "r-202", name: "Room 202", capacity: 30 },
  { id: "r-lobby", name: "Main Lobby", capacity: 100 },
];

const events: ChurchEvent[] = [];
let eventCounter = 0;
function addEvent(e: Omit<ChurchEvent, "id" | "registeredIds" | "waitlistIds">) {
  eventCounter++;
  const capacity = e.capacity;
  const wantReg = capacity ? intBetween(Math.floor(capacity * 0.3), Math.floor(capacity * 1.2)) : 0;
  const pool = [...people];
  const registeredIds: string[] = [];
  const waitlistIds: string[] = [];
  for (let i = 0; i < wantReg && pool.length; i++) {
    const idx = Math.floor(rand() * pool.length);
    const pid = pool.splice(idx, 1)[0].id;
    if (capacity && registeredIds.length >= capacity) waitlistIds.push(pid);
    else registeredIds.push(pid);
  }
  events.push({ ...e, id: `e-${eventCounter}`, registeredIds, waitlistIds });
}

// Recurring Sunday services for the surrounding weeks
for (let w = -6; w <= 6; w++) {
  const sunday = addDays(startOfWeek(new Date()), 7 * w);
  addEvent({
    title: "Sunday Worship Gathering",
    category: "service",
    start: isoDateTime(new Date(sunday.setHours(10, 0, 0, 0))),
    end: isoDateTime(new Date(sunday.setHours(11, 30, 0, 0))),
    location: "Main Sanctuary",
    resourceId: "r-sanctuary",
    description: "Weekly worship service with teaching from the Book of Acts.",
    recurring: "weekly",
    ministry: "Weekend Services",
    capacity: 450,
  });
}

const oneOff: Array<Omit<ChurchEvent, "id" | "registeredIds" | "waitlistIds">> = [
  { title: "Membership Class", category: "class", start: isoDateTime(addDays(new Date(), 3)), end: isoDateTime(addDays(new Date(), 3)), location: "Room 202", resourceId: "r-202", description: "Discover our mission, values, and how to get involved.", capacity: 30, ministry: "Assimilation" },
  { title: "Youth Fall Retreat", category: "youth", start: isoDateTime(addDays(new Date(), 12)), end: isoDateTime(addDays(new Date(), 14)), location: "The Loft", resourceId: "r-loft", description: "Overnight retreat for students — worship, games, and small groups.", capacity: 60, ministry: "Youth" },
  { title: "Community Food Drive", category: "outreach", start: isoDateTime(addDays(new Date(), 6)), end: isoDateTime(addDays(new Date(), 6)), location: "Fellowship Hall", resourceId: "r-hall", description: "Serving our neighbors — volunteers and donations welcome.", capacity: 80, ministry: "Outreach" },
  { title: "Board Meeting", category: "meeting", start: isoDateTime(addDays(new Date(), 9)), end: isoDateTime(addDays(new Date(), 9)), location: "Room 202", resourceId: "r-202", description: "Monthly elder & staff leadership meeting.", recurring: "monthly", ministry: "Leadership" },
  { title: "Newcomers Dinner", category: "social", start: isoDateTime(addDays(new Date(), 5)), end: isoDateTime(addDays(new Date(), 5)), location: "Fellowship Hall", resourceId: "r-hall", description: "A relaxed dinner to welcome those new to the church.", capacity: 60, ministry: "Assimilation" },
  { title: "Prayer & Worship Night", category: "service", start: isoDateTime(addDays(new Date(), 8)), end: isoDateTime(addDays(new Date(), 8)), location: "Main Sanctuary", resourceId: "r-sanctuary", description: "An evening dedicated to prayer and worship.", capacity: 450, ministry: "Weekend Services" },
  { title: "Marriage Enrichment Class", category: "class", start: isoDateTime(addDays(new Date(), 15)), end: isoDateTime(addDays(new Date(), 15)), location: "Room 202", resourceId: "r-202", description: "Six-week class for couples in every season.", capacity: 24, ministry: "Care" },
  { title: "Baptism Sunday", category: "service", start: isoDateTime(addDays(new Date(), 20)), end: isoDateTime(addDays(new Date(), 20)), location: "Main Sanctuary", resourceId: "r-sanctuary", description: "Celebrating new believers taking their next step.", capacity: 450, ministry: "Weekend Services" },
];
oneOff.forEach(addEvent);

// ---------------------------------------------------------------------------
// Volunteer roles + assignments (this + next Sunday) — some open slots
// ---------------------------------------------------------------------------
const volunteerRoles: VolunteerRole[] = [
  { id: "vr-sound", name: "Sound Engineer", team: "Tech", needed: 2 },
  { id: "vr-slides", name: "Slides / ProPresenter", team: "Tech", needed: 1 },
  { id: "vr-greeter", name: "Greeter", team: "Hospitality", needed: 4 },
  { id: "vr-nursery", name: "Nursery", team: "Kids", needed: 3 },
  { id: "vr-coffee", name: "Coffee Team", team: "Hospitality", needed: 2 },
  { id: "vr-parking", name: "Parking", team: "Hospitality", needed: 2 },
];

const volunteerAssignments: VolunteerAssignment[] = [];
let vaCounter = 0;
[0, 7].forEach((offset) => {
  const date = iso(addDays(startOfWeek(new Date(), { weekStartsOn: 0 }), 7 + offset)); // next Sundays
  volunteerRoles.forEach((role) => {
    for (let i = 0; i < role.needed; i++) {
      vaCounter++;
      const filled = chance(0.68);
      volunteerAssignments.push({
        id: `va-${vaCounter}`,
        roleId: role.id,
        personId: filled ? pick(adults).id : null,
        date,
        status: filled ? (chance(0.85) ? "confirmed" : "invited") : "open",
      });
    }
  });
});

// ---------------------------------------------------------------------------
// Communications, Sermons, Audit log
// ---------------------------------------------------------------------------
const communications: Communication[] = [
  { id: "c-1", subject: "This Sunday: Worship at 10 AM", channel: "email", segment: "All Members", sentAt: isoDateTime(subDays(new Date(), 4)), status: "sent", recipients: 412, openRate: 0.58, clickRate: 0.19 },
  { id: "c-2", subject: "Youth Retreat — Register by Friday!", channel: "sms", segment: "Youth Parents", sentAt: isoDateTime(subDays(new Date(), 6)), status: "sent", recipients: 84, openRate: 0.94, clickRate: 0.41 },
  { id: "c-3", subject: "Volunteers Needed: Food Drive", channel: "email", segment: "Serving Teams", sentAt: isoDateTime(subDays(new Date(), 9)), status: "sent", recipients: 156, openRate: 0.47, clickRate: 0.22 },
  { id: "c-4", subject: "Year-End Giving Statements Available", channel: "email", segment: "Givers", sentAt: null, status: "scheduled", recipients: 289 },
  { id: "c-5", subject: "New Believers Follow-up", channel: "email", segment: "Tag: new believer", sentAt: null, status: "draft", recipients: 12 },
];

const sermonSeries = ["The Book of Acts", "Rooted", "Everyday Grace", "Psalms of Ascent"];
const speakers = ["Rev. Grace Okafor", "Pastor David Bennett", "Guest: Dr. Amara Mensah"];
const scriptures = ["Acts 2:42-47", "Colossians 2:6-7", "Ephesians 2:8-10", "Psalm 121", "Acts 4:32-37"];
const sermons: Sermon[] = Array.from({ length: 10 }).map((_, i) => ({
  id: `s-${i + 1}`,
  title: [
    "A Devoted Community", "Deep Roots", "Grace Upon Grace", "I Lift My Eyes",
    "Generous Together", "The Early Church", "Steadfast Love", "Sent Ones",
    "Prayer That Moves", "Held Fast",
  ][i],
  series: pick(sermonSeries),
  speaker: pick(speakers),
  date: iso(subDays(new Date(), i * 7 + 2)),
  scripture: pick(scriptures),
  durationMin: intBetween(28, 45),
  mediaType: chance(0.7) ? "video" : "audio",
  notes: "Sermon notes and discussion questions available for small groups.",
}));

const auditLog: AuditEntry[] = [
  { id: "a-1", actorName: "Rev. Grace Okafor", action: "Edited gift amount", target: "Gift #gift-42 ($250 → $500)", category: "giving", at: isoDateTime(subDays(new Date(), 1)) },
  { id: "a-2", actorName: "David Bennett", action: "Merged duplicate records", target: "Sarah Adeyemi", category: "people", at: isoDateTime(subDays(new Date(), 2)) },
  { id: "a-3", actorName: "Rev. Grace Okafor", action: "Changed role", target: "Amara Mensah → Ministry Leader", category: "settings", at: isoDateTime(subDays(new Date(), 3)) },
  { id: "a-4", actorName: "David Bennett", action: "Deleted event", target: "Cancelled: Elders Prayer (dup)", category: "settings", at: isoDateTime(subDays(new Date(), 5)) },
  { id: "a-5", actorName: "System", action: "Failed login attempt", target: "unknown@—", category: "auth", at: isoDateTime(subDays(new Date(), 6)) },
  { id: "a-6", actorName: "Rev. Grace Okafor", action: "Exported giving report", target: "Q2 Board Packet (CSV)", category: "giving", at: isoDateTime(subDays(new Date(), 7)) },
];

export const seedData = {
  users,
  households,
  people,
  groups,
  attendance,
  funds,
  gifts,
  pledges,
  resources,
  events,
  volunteerRoles,
  volunteerAssignments,
  communications,
  sermons,
  auditLog,
};

export type SeedData = typeof seedData;
