import {
  BarChart3,
  CalendarDays,
  HandCoins,
  HeartHandshake,
  LayoutDashboard,
  Megaphone,
  Mic2,
  Settings,
  Users,
  UsersRound,
  Palette,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  badge?: string;
  status?: "ready" | "stub";
}
export interface NavSection {
  title: string;
  items: NavItem[];
}

export const NAV: NavSection[] = [
  {
    title: "Overview",
    items: [{ label: "Dashboard", to: "/", icon: LayoutDashboard, status: "ready" }],
  },
  {
    title: "People",
    items: [
      { label: "Directory", to: "/people", icon: Users, status: "ready" },
      { label: "Groups & Ministries", to: "/groups", icon: UsersRound, status: "ready" },
    ],
  },
  {
    title: "Engagement",
    items: [
      { label: "Giving", to: "/giving", icon: HandCoins, status: "ready" },
      { label: "Events & Calendar", to: "/events", icon: CalendarDays, status: "ready" },
      { label: "Volunteers", to: "/volunteers", icon: HeartHandshake, status: "stub" },
      { label: "Communications", to: "/communications", icon: Megaphone, status: "stub" },
      { label: "Sermons & Media", to: "/sermons", icon: Mic2, status: "stub" },
    ],
  },
  {
    title: "Administration",
    items: [
      { label: "Reports", to: "/reports", icon: BarChart3, status: "stub" },
      { label: "Settings", to: "/settings", icon: Settings, status: "ready" },
      { label: "Design System", to: "/design-system", icon: Palette, status: "ready" },
    ],
  },
];

// flat list for command palette & breadcrumbs
export const NAV_FLAT: NavItem[] = NAV.flatMap((s) => s.items);
