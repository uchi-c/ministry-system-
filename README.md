# ShepherdOS 🐑

A church / ministry management system for staff and volunteers to manage
congregants, groups, giving, events, volunteers, and communications — with a
warm, board-demo-ready UI.

> **v1 scaffold** — the flagship modules (Dashboard, People, Person Profile,
> Giving, Events) are fully wired end-to-end to realistic seeded data. Volunteer
> Scheduling, Communications, Sermons, and Reports ship as populated preview
> screens. See [Implemented vs. Stubbed](#implemented-vs-stubbed).

<p align="center">
  <em>Terracotta &amp; sage palette · light + dark · command palette · role-based access</em>
</p>

---

## Quick start

```bash
npm install
npm run dev          # http://localhost:5173
```

The app boots **fully populated** — no backend, database, or API keys required.
A deterministic seed generates 100+ people across 34 households, 6 groups with
13 weeks of attendance, ~4 months of giving history, events, volunteer
schedules, sermons, and an audit log.

```bash
npm run build        # type-check + production build → dist/
npm run preview      # serve the production build
npm run lint         # tsc --noEmit
```

### Docker

```bash
docker compose up --build   # → http://localhost:8080
```

The container is environment-config driven (`.env.example`); no secrets are
committed or hardcoded.

---

## Tech stack

| Layer        | Choice                                                        |
| ------------ | ------------------------------------------------------------- |
| Framework    | React 18 + TypeScript + Vite 6                                |
| Styling      | Tailwind CSS 3 with a custom HSL design-token system          |
| Components   | Hand-built shadcn-style primitives (`src/components/ui`)       |
| Animation    | Framer Motion (page/tab transitions, toasts, count-ups)       |
| Data viz     | Recharts (area, bar, donut — themed to the app palette)       |
| Data fetching| TanStack Query (mutations, optimistic UI, cache invalidation) |
| Data grids   | TanStack Table (sorting, pagination, row selection)           |
| Routing      | React Router 6                                                 |
| Icons        | lucide-react                                                  |

### Data layer

The v1 scaffold uses a **seeded in-browser mock API** so the UI is populated on
first run and the whole thing runs from a single `npm run dev`. The design keeps
this swappable:

```
src/data/seed.ts   ← deterministic demo-data generator (mulberry32 PRNG)
src/data/store.ts  ← single in-memory store (structuredClone of the seed)
src/data/api.ts    ← async API surface with simulated latency
```

Pages depend **only** on `api.ts`. Moving to a real Node/Fastify + Postgres
backend means re-implementing those functions to call HTTP endpoints — no page
or component changes. The intended production data model is documented below and
mirrored by the TypeScript types in `src/types`.

---

## Core modules

| Module              | Route             | Status |
| ------------------- | ----------------- | ------ |
| **Dashboard**       | `/`               | ✅ Full |
| **People directory**| `/people`         | ✅ Full |
| **Person profile**  | `/people/:id`     | ✅ Full |
| **Giving**          | `/giving`         | ✅ Full |
| **Events & Calendar**| `/events`        | ✅ Full |
| **Groups & Ministries**| `/groups`      | ✅ Full |
| **Settings**        | `/settings`       | ✅ Full |
| **Design System**   | `/design-system`  | ✅ Full |
| Volunteer scheduling| `/volunteers`     | 🟡 Preview |
| Communications      | `/communications` | 🟡 Preview |
| Sermons & media     | `/sermons`        | 🟡 Preview |
| Reports             | `/reports`        | 🟡 Preview |

### Implemented vs. stubbed

**Fully implemented (interactive, wired to data):**

- **Dashboard** — KPI cards with animated count-ups & week/month deltas,
  interactive attendance (area) and giving-by-fund (stacked bar) charts, a
  "needs attention" feed (open volunteer slots, follow-ups, lapsed givers),
  upcoming events, and a birthdays list.
- **People directory** — full-text search, status/tag/campus filters, sortable
  columns, row selection with **bulk actions** (tag / email / export), pagination,
  and a designed empty state. Row click → profile.
- **Person profile** — tabbed (Overview, Giving, Attendance, Groups, Notes) with
  avatar, status badges, household relationship map, an activity timeline, and
  **add-note** with optimistic refresh + toast.
- **Giving** — fund goals with progress, 6-month trend, top givers, a
  recent-gifts data grid, and **role-gated amount masking** (Board Members see
  aggregates only). "Generate statements" and "Export CSV" fire toasts.
- **Events** — month calendar with events, upcoming rail, and an event dialog
  with **capacity, waitlist, RSVP** (register mutates state + toast).
- **Groups** — cards with leader, schedule, member count, last attendance rate,
  and a check-in action.
- **Settings** — team roles, fund config, preference toggles, and an **audit log**.
- **Design System** (`/design-system`) — colors, typography, buttons, badges,
  forms (incl. error states), avatars, progress, charts, tabs, toasts, skeletons,
  and empty states for design QA.

**Preview screens (rendered with real seed data, actions are demo toasts):**

- Volunteer scheduling (shows open vs. filled slots + conflict-style highlighting)
- Communications (send history with open rates)
- Sermons (searchable media library with series/speaker filters)
- Reports (export cards)

**Not built in v1:** real authentication/session backend, live email/SMS sending,
PDF/CSV file generation, file uploads for sermon media, recurring-event
expansion editing. These are stubbed at the UI layer.

---

## UI/UX highlights

- **Distinct palette** — warm terracotta primary with sage & gold accents (no
  generic SaaS blue), soft shadows, rounded cards, generous whitespace.
- **Light + dark mode** with a toggle (persisted to `localStorage`).
- **Command palette** — `⌘K` / `Ctrl+K` to jump to any person, group, event, or
  page; full keyboard navigation.
- **Persistent collapsible sidebar** with grouped sections + breadcrumbs; on
  tablet/mobile it becomes a bottom nav.
- **Micro-interactions** — Framer Motion tab/page transitions, animated KPI
  count-ups, **skeleton loaders** (not spinners), and **toasts with undo**.
- **Role-based access (RBAC)** — Admin, Staff, Ministry Leader, Volunteer, and
  Board Member. Switch roles from the top-right avatar menu to see the access
  model in action (e.g. Board Members lose individual giving amounts; Volunteers
  lose the Giving module). Permission matrix in `src/context/AuthContext.tsx`.
- **Accessibility** — keyboard-navigable, ARIA labels on icon-only buttons,
  visible form labels + error states, focus-visible rings, and contrast tuned
  for both themes.
- **Responsive** down to mobile; wide tables scroll inside their own container.

---

## Data model

The seed and `src/types` mirror this production schema. Foreign keys and
search/filter indexes are noted for ~10k+ person scale.

```
households ─┬─< people ─┬─< notes
            │           ├─< gifts >── funds
            │           ├─< pledges >── funds
            │           ├─< group_members >── groups ─< attendance_records
            │           ├─< event_registrations >── events >── resources
            │           └─< volunteer_assignments >── volunteer_roles
            │
users ── roles                                   communications
                                                 sermons
                                                 audit_log
```

Suggested indexes for scale:

- `people (last_name, first_name)`, `people (membership_status)`,
  a GIN index on `people.tags`, and a full-text index over
  `first_name || last_name || email` for directory search.
- `gifts (person_id)`, `gifts (fund_id, date)` for giving rollups.
- `attendance_records (group_id, date)` and
  `event_registrations (event_id)` for engagement queries.

---

## Project structure

```
src/
├── components/
│   ├── ui/          # design-system primitives (Button, Card, Table, Toast…)
│   ├── common/      # KpiCard, DataTable, EmptyState, PageHeader, StatusBadge
│   ├── charts/      # shared Recharts theme + tooltip
│   └── layout/      # Sidebar, Topbar, BottomNav, CommandPalette, AppLayout
├── context/         # ThemeProvider, AuthProvider (RBAC)
├── data/            # seed.ts, store.ts, api.ts  ← swap point for a real backend
├── lib/             # utils, formatters
├── pages/           # one file per route
└── types/           # domain model
```

---

## License

Provided as a scaffold/starter for demonstration purposes.
