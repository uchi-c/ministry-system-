// ---------------------------------------------------------------------------
// Domain types for ShepherdOS. These mirror the database schema described in
// the README (households, people, groups, gifts, events, ...). The mock data
// layer in src/data returns these shapes so swapping to a real API only means
// re-implementing the functions in src/data/api.ts.
// ---------------------------------------------------------------------------

export type Role = "admin" | "staff" | "leader" | "volunteer" | "board";

export type MembershipStatus = "visitor" | "attender" | "member" | "inactive";

export type RelationshipRole = "head" | "spouse" | "child" | "dependent" | "other";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatarColorSeed: string;
}

export interface Household {
  id: string;
  name: string; // "The Okafor Family"
  addressLine1: string;
  city: string;
  state: string;
  zip: string;
  photoSeed: string;
}

export interface Person {
  id: string;
  householdId: string;
  relationship: RelationshipRole;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  gender: "male" | "female";
  birthdate?: string | null;
  anniversary?: string | null;
  membershipStatus: MembershipStatus;
  joinedAt: string;
  baptismDate?: string | null;
  confirmationDate?: string | null;
  tags: string[];
  campus: string;
  avatarColorSeed: string;
  notes: Note[];
}

export interface Note {
  id: string;
  authorName: string;
  body: string;
  createdAt: string;
  pinned?: boolean;
}

export type GroupType = "small_group" | "ministry" | "team" | "class";

export interface Group {
  id: string;
  name: string;
  type: GroupType;
  description: string;
  leaderId: string;
  memberIds: string[];
  meetingDay: string;
  meetingTime: string;
  location: string;
  capacity?: number;
}

export interface AttendanceRecord {
  id: string;
  groupId: string;
  date: string;
  presentIds: string[];
  totalExpected: number;
}

export type FundName = "General" | "Missions" | "Building" | "Benevolence" | "Youth";

export interface Fund {
  id: string;
  name: FundName;
  goalCents: number;
  color: string;
}

export type GiftMethod = "card" | "ach" | "cash" | "check";

export interface Gift {
  id: string;
  personId: string;
  fundId: string;
  amountCents: number;
  date: string;
  method: GiftMethod;
  recurring: boolean;
  campaign?: string;
}

export interface Pledge {
  id: string;
  personId: string;
  fundId: string;
  amountCents: number;
  fulfilledCents: number;
  campaign: string;
  dueDate: string;
}

export type EventCategory =
  | "service"
  | "meeting"
  | "class"
  | "outreach"
  | "social"
  | "youth";

export interface ChurchEvent {
  id: string;
  title: string;
  category: EventCategory;
  start: string;
  end: string;
  location: string;
  resourceId?: string;
  description: string;
  capacity?: number;
  registeredIds: string[];
  waitlistIds: string[];
  recurring?: "weekly" | "monthly" | null;
  ministry?: string;
}

export interface Resource {
  id: string;
  name: string; // "Main Sanctuary", "Fellowship Hall"
  capacity: number;
}

export interface VolunteerRole {
  id: string;
  name: string; // "Sound", "Greeter", "Nursery"
  team: string;
  needed: number;
}

export interface VolunteerAssignment {
  id: string;
  roleId: string;
  personId: string | null; // null == open slot
  date: string;
  status: "confirmed" | "invited" | "declined" | "open";
}

export interface Communication {
  id: string;
  subject: string;
  channel: "email" | "sms";
  segment: string;
  sentAt: string | null;
  status: "draft" | "scheduled" | "sent";
  recipients: number;
  openRate?: number;
  clickRate?: number;
}

export interface Sermon {
  id: string;
  title: string;
  series: string;
  speaker: string;
  date: string;
  scripture: string;
  durationMin: number;
  mediaType: "audio" | "video";
  notes: string;
}

export interface AuditEntry {
  id: string;
  actorName: string;
  action: string;
  target: string;
  category: "giving" | "people" | "settings" | "auth";
  at: string;
}
