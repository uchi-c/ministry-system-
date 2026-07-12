import {
  eachDayOfInterval,
  format,
  isSameMonth,
  parseISO,
  startOfWeek,
  subDays,
  subMonths,
} from "date-fns";
import { db } from "./store";
import { sleep } from "@/lib/utils";
import type {
  ChurchEvent,
  Gift,
  Group,
  Note,
  Person,
  MembershipStatus,
} from "@/types";

// Simulated network latency so skeleton loaders & optimistic UI are visible.
const LATENCY = 260;
async function api<T>(fn: () => T, latency = LATENCY): Promise<T> {
  await sleep(latency + Math.random() * 120);
  return fn();
}

// ---- People -------------------------------------------------------------
export interface PeopleFilters {
  search?: string;
  status?: MembershipStatus | "all";
  tag?: string | "all";
  campus?: string | "all";
}

export interface EnrichedPerson extends Person {
  householdName: string;
  totalGivenCents: number;
  lastGiftDate?: string;
  groupNames: string[];
}

function enrich(p: Person): EnrichedPerson {
  const household = db.households.find((h) => h.id === p.householdId);
  const personGifts = db.gifts.filter((g) => g.personId === p.id);
  const totalGivenCents = personGifts.reduce((s, g) => s + g.amountCents, 0);
  const lastGiftDate = personGifts
    .map((g) => g.date)
    .sort()
    .at(-1);
  const groupNames = db.groups
    .filter((g) => g.memberIds.includes(p.id))
    .map((g) => g.name);
  return { ...p, householdName: household?.name ?? "—", totalGivenCents, lastGiftDate, groupNames };
}

export const peopleApi = {
  list: (filters: PeopleFilters = {}) =>
    api(() => {
      let rows = db.people.map(enrich);
      const q = filters.search?.trim().toLowerCase();
      if (q) {
        rows = rows.filter((p) =>
          [p.firstName, p.lastName, p.email, p.householdName, ...p.tags]
            .filter(Boolean)
            .some((v) => v!.toLowerCase().includes(q))
        );
      }
      if (filters.status && filters.status !== "all")
        rows = rows.filter((p) => p.membershipStatus === filters.status);
      if (filters.tag && filters.tag !== "all")
        rows = rows.filter((p) => p.tags.includes(filters.tag!));
      if (filters.campus && filters.campus !== "all")
        rows = rows.filter((p) => p.campus === filters.campus);
      return rows.sort((a, b) => a.lastName.localeCompare(b.lastName));
    }),

  get: (id: string) =>
    api(() => {
      const p = db.people.find((x) => x.id === id);
      if (!p) throw new Error("Person not found");
      const household = db.households.find((h) => h.id === p.householdId);
      const householdMembers = db.people.filter(
        (x) => x.householdId === p.householdId && x.id !== p.id
      );
      const gifts = db.gifts
        .filter((g) => g.personId === id)
        .sort((a, b) => b.date.localeCompare(a.date));
      const groups = db.groups.filter((g) => g.memberIds.includes(id));
      const totalGivenCents = gifts.reduce((s, g) => s + g.amountCents, 0);
      // attendance rate across the person's groups
      const sessions = db.attendance.filter((a) => groups.some((g) => g.id === a.groupId));
      const attended = sessions.filter((s) => s.presentIds.includes(id)).length;
      const attendanceRate = sessions.length ? attended / sessions.length : 0;
      return { person: enrich(p), household, householdMembers, gifts, groups, totalGivenCents, attendanceRate };
    }),

  addNote: (personId: string, body: string, authorName: string) =>
    api(() => {
      const p = db.people.find((x) => x.id === personId);
      if (!p) throw new Error("Person not found");
      const note: Note = {
        id: `${personId}-note-${Date.now()}`,
        authorName,
        body,
        createdAt: new Date().toISOString(),
      };
      p.notes.unshift(note);
      return note;
    }, 200),

  addTag: (personId: string, tag: string) =>
    api(() => {
      const p = db.people.find((x) => x.id === personId);
      if (p && !p.tags.includes(tag)) p.tags.push(tag);
      return true;
    }, 150),

  bulkTag: (ids: string[], tag: string) =>
    api(() => {
      db.people.forEach((p) => {
        if (ids.includes(p.id) && !p.tags.includes(tag)) p.tags.push(tag);
      });
      return ids.length;
    }, 300),

  facets: () =>
    api(() => {
      const tags = [...new Set(db.people.flatMap((p) => p.tags))].sort();
      const campuses = [...new Set(db.people.map((p) => p.campus))].sort();
      return { tags, campuses };
    }, 120),
};

// ---- Dashboard ----------------------------------------------------------
export const dashboardApi = {
  summary: () =>
    api(() => {
      const now = new Date();
      const weekStart = startOfWeek(now);
      const lastWeekStart = subDays(weekStart, 7);

      // attendance this week vs last (sum of latest sessions)
      const attFor = (start: Date, end: Date) =>
        db.attendance
          .filter((a) => {
            const d = parseISO(a.date);
            return d >= start && d < end;
          })
          .reduce((s, a) => s + a.presentIds.length, 0);
      const attendanceThisWeek = attFor(weekStart, now) || attFor(lastWeekStart, weekStart);
      const attendanceLastWeek = attFor(subDays(lastWeekStart, 7), lastWeekStart);

      // giving this month vs goal
      const givingThisMonth = db.gifts
        .filter((g) => isSameMonth(parseISO(g.date), now))
        .reduce((s, g) => s + g.amountCents, 0);
      const monthlyGoal = db.funds.reduce((s, f) => s + f.goalCents, 0) / 12 * 12 / 12; // ~monthly
      const goalCents = Math.round(db.funds.find((f) => f.name === "General")!.goalCents / 12) +
        Math.round(db.funds.filter((f) => f.name !== "General").reduce((s, f) => s + f.goalCents, 0) / 12);

      // new visitors last 30 days
      const newVisitors = db.people.filter(
        (p) => p.membershipStatus === "visitor" && parseISO(p.joinedAt) > subDays(now, 30)
      ).length;

      // upcoming events
      const upcoming = db.events
        .filter((e) => parseISO(e.start) >= now)
        .sort((a, b) => a.start.localeCompare(b.start))
        .slice(0, 5);

      return {
        attendanceThisWeek,
        attendanceLastWeek,
        givingThisMonth,
        givingGoal: goalCents || monthlyGoal,
        newVisitors,
        totalPeople: db.people.length,
        totalMembers: db.people.filter((p) => p.membershipStatus === "member").length,
        upcoming,
      };
    }),

  attendanceTrend: () =>
    api(() => {
      // aggregate weekly attendance across all groups for the last 13 weeks
      const byWeek = new Map<string, number>();
      db.attendance.forEach((a) => {
        const wk = format(startOfWeek(parseISO(a.date)), "MMM d");
        byWeek.set(wk, (byWeek.get(wk) ?? 0) + a.presentIds.length);
      });
      return [...byWeek.entries()].map(([week, count]) => ({ week, attendance: count }));
    }),

  givingTrend: () =>
    api(() => {
      const months: { month: string; General: number; Missions: number; Building: number; Other: number; total: number }[] =
        [];
      for (let i = 5; i >= 0; i--) {
        const d = subMonths(new Date(), i);
        const monthGifts = db.gifts.filter((g) => isSameMonth(parseISO(g.date), d));
        const sumFund = (fundName: string) =>
          Math.round(
            monthGifts
              .filter((g) => db.funds.find((f) => f.id === g.fundId)?.name === fundName)
              .reduce((s, g) => s + g.amountCents, 0) / 100
          );
        const total = Math.round(monthGifts.reduce((s, g) => s + g.amountCents, 0) / 100);
        months.push({
          month: format(d, "MMM"),
          General: sumFund("General"),
          Missions: sumFund("Missions"),
          Building: sumFund("Building"),
          Other: total - sumFund("General") - sumFund("Missions") - sumFund("Building"),
          total,
        });
      }
      return months;
    }),

  needsAttention: () =>
    api(() => {
      const items: { id: string; type: string; label: string; detail: string; severity: "high" | "med" | "low"; href?: string }[] =
        [];
      // unassigned volunteer slots
      const openSlots = db.volunteerAssignments.filter((v) => v.status === "open");
      if (openSlots.length) {
        items.push({
          id: "vol-open",
          type: "Volunteers",
          label: `${openSlots.length} open serving slots this weekend`,
          detail: "Sound, Nursery & Greeter roles still need volunteers.",
          severity: "high",
          href: "/volunteers",
        });
      }
      // follow-up tag
      const followUps = db.people.filter((p) => p.tags.includes("needs follow-up"));
      followUps.slice(0, 3).forEach((p) => {
        items.push({
          id: `follow-${p.id}`,
          type: "Follow-up",
          label: `${p.firstName} ${p.lastName} needs follow-up`,
          detail: "Tagged after a recent conversation. No note in 7+ days.",
          severity: "med",
          href: `/people/${p.id}`,
        });
      });
      // lapsed givers (gave before, nothing in 60 days)
      const cutoff = subDays(new Date(), 60);
      const lapsed = db.people
        .map((p) => ({
          p,
          last: db.gifts.filter((g) => g.personId === p.id).map((g) => g.date).sort().at(-1),
        }))
        .filter((x) => x.last && parseISO(x.last) < cutoff)
        .slice(0, 2);
      lapsed.forEach(({ p }) => {
        items.push({
          id: `lapsed-${p.id}`,
          type: "Giving",
          label: `${p.firstName} ${p.lastName} — lapsed giver`,
          detail: "Regular giver with no gift in 60+ days.",
          severity: "low",
          href: `/people/${p.id}`,
        });
      });
      return items;
    }),

  birthdays: () =>
    api(() => {
      const now = new Date();
      const soon = db.people
        .filter((p) => p.birthdate)
        .map((p) => {
          const bd = parseISO(p.birthdate!);
          const next = new Date(now.getFullYear(), bd.getMonth(), bd.getDate());
          if (next < now) next.setFullYear(now.getFullYear() + 1);
          return { p, next, days: Math.ceil((next.getTime() - now.getTime()) / 86400000) };
        })
        .filter((x) => x.days <= 30)
        .sort((a, b) => a.days - b.days)
        .slice(0, 6);
      return soon.map(({ p, next, days }) => ({
        id: p.id,
        name: `${p.firstName} ${p.lastName}`,
        seed: p.avatarColorSeed,
        date: format(next, "MMM d"),
        days,
      }));
    }, 150),
};

// ---- Giving -------------------------------------------------------------
export const givingApi = {
  overview: () =>
    api(() => {
      const now = new Date();
      const total = db.gifts.reduce((s, g) => s + g.amountCents, 0);
      const thisMonth = db.gifts
        .filter((g) => isSameMonth(parseISO(g.date), now))
        .reduce((s, g) => s + g.amountCents, 0);
      const lastMonth = db.gifts
        .filter((g) => isSameMonth(parseISO(g.date), subMonths(now, 1)))
        .reduce((s, g) => s + g.amountCents, 0);

      const byFund = db.funds.map((f) => {
        const raised = db.gifts
          .filter((g) => g.fundId === f.id)
          .reduce((s, g) => s + g.amountCents, 0);
        return { id: f.id, name: f.name, raised, goal: f.goalCents, color: f.color };
      });

      // top givers (aggregate; amounts are gated by role in the UI)
      const byPerson = new Map<string, number>();
      db.gifts.forEach((g) => byPerson.set(g.personId, (byPerson.get(g.personId) ?? 0) + g.amountCents));
      const topGivers = [...byPerson.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8)
        .map(([pid, cents]) => {
          const p = db.people.find((x) => x.id === pid)!;
          return { id: pid, name: `${p.firstName} ${p.lastName}`, seed: p.avatarColorSeed, cents };
        });

      const uniqueGivers = byPerson.size;
      const avgGift = db.gifts.length ? total / db.gifts.length : 0;

      return { total, thisMonth, lastMonth, byFund, topGivers, uniqueGivers, avgGift, giftCount: db.gifts.length };
    }),

  recent: (limit = 40) =>
    api(() => {
      return db.gifts
        .slice()
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, limit)
        .map((g) => {
          const p = db.people.find((x) => x.id === g.personId)!;
          const f = db.funds.find((x) => x.id === g.fundId)!;
          return {
            ...g,
            donorName: `${p.firstName} ${p.lastName}`,
            donorSeed: p.avatarColorSeed,
            fundName: f.name,
          };
        });
    }),

  trend: dashboardApi.givingTrend,
};

// ---- Groups -------------------------------------------------------------
export const groupsApi = {
  list: () =>
    api(() => {
      return db.groups.map((g) => {
        const leader = db.people.find((p) => p.id === g.leaderId);
        const recent = db.attendance
          .filter((a) => a.groupId === g.id)
          .sort((a, b) => b.date.localeCompare(a.date))[0];
        const rate = recent ? recent.presentIds.length / recent.totalExpected : 0;
        return {
          ...g,
          leaderName: leader ? `${leader.firstName} ${leader.lastName}` : "—",
          leaderSeed: leader?.avatarColorSeed ?? "",
          memberCount: g.memberIds.length,
          lastAttendanceRate: rate,
        };
      });
    }),
};

// ---- Events -------------------------------------------------------------
export const eventsApi = {
  list: () =>
    api(() =>
      db.events
        .slice()
        .sort((a, b) => a.start.localeCompare(b.start))
        .map((e) => ({
          ...e,
          registeredCount: e.registeredIds.length,
          waitlistCount: e.waitlistIds.length,
        }))
    ),

  get: (id: string) =>
    api(() => {
      const e = db.events.find((x) => x.id === id);
      if (!e) throw new Error("Event not found");
      const registrants = e.registeredIds
        .map((pid) => db.people.find((p) => p.id === pid))
        .filter(Boolean)
        .slice(0, 24) as Person[];
      return { event: e, registrants };
    }),

  register: (eventId: string, personId: string) =>
    api(() => {
      const e = db.events.find((x) => x.id === eventId);
      if (!e) throw new Error("Event not found");
      if (e.registeredIds.includes(personId) || e.waitlistIds.includes(personId)) return e;
      if (e.capacity && e.registeredIds.length >= e.capacity) e.waitlistIds.push(personId);
      else e.registeredIds.push(personId);
      return e;
    }, 200),

  resources: () => api(() => db.resources, 120),
};

// ---- Volunteers / Comms / Sermons / Settings ----------------------------
export const volunteersApi = {
  schedule: () =>
    api(() => {
      return db.volunteerRoles.map((role) => {
        const assignments = db.volunteerAssignments
          .filter((a) => a.roleId === role.id)
          .map((a) => {
            const person = a.personId ? db.people.find((p) => p.id === a.personId) : null;
            return {
              ...a,
              personName: person ? `${person.firstName} ${person.lastName}` : null,
              personSeed: person?.avatarColorSeed ?? "",
            };
          });
        return { role, assignments };
      });
    }),
};

export const commsApi = { list: () => api(() => db.communications) };
export const sermonsApi = { list: () => api(() => db.sermons) };
export const settingsApi = {
  auditLog: () => api(() => db.auditLog.slice().sort((a, b) => b.at.localeCompare(a.at))),
  funds: () => api(() => db.funds),
  roles: () => api(() => db.users),
};

// ---- Global search (command palette) ------------------------------------
export interface SearchResult {
  id: string;
  type: "person" | "group" | "event";
  title: string;
  subtitle: string;
  href: string;
}
export const searchApi = {
  global: (q: string) =>
    api(() => {
      const query = q.trim().toLowerCase();
      if (!query) return [];
      const results: SearchResult[] = [];
      db.people
        .filter((p) => `${p.firstName} ${p.lastName}`.toLowerCase().includes(query))
        .slice(0, 6)
        .forEach((p) =>
          results.push({
            id: p.id,
            type: "person",
            title: `${p.firstName} ${p.lastName}`,
            subtitle: p.membershipStatus,
            href: `/people/${p.id}`,
          })
        );
      db.groups
        .filter((g) => g.name.toLowerCase().includes(query))
        .slice(0, 4)
        .forEach((g) =>
          results.push({ id: g.id, type: "group", title: g.name, subtitle: g.type, href: `/groups` })
        );
      db.events
        .filter((e) => e.title.toLowerCase().includes(query))
        .slice(0, 4)
        .forEach((e) =>
          results.push({ id: e.id, type: "event", title: e.title, subtitle: e.location, href: `/events` })
        );
      return results;
    }, 80),
};

export type { Group, Gift, ChurchEvent };
