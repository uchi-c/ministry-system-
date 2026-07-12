import { NavLink } from "react-router-dom";
import { CalendarDays, HandCoins, LayoutDashboard, Search, Users } from "lucide-react";
import { cn } from "@/lib/utils";

const ITEMS = [
  { label: "Home", to: "/", icon: LayoutDashboard },
  { label: "People", to: "/people", icon: Users },
  { label: "Giving", to: "/giving", icon: HandCoins },
  { label: "Events", to: "/events", icon: CalendarDays },
];

export function BottomNav({ onOpenSearch }: { onOpenSearch: () => void }) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 flex items-center justify-around border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
      {ITEMS.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === "/"}
          className={({ isActive }) =>
            cn(
              "flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium",
              isActive ? "text-primary" : "text-muted-foreground"
            )
          }
        >
          <item.icon className="h-5 w-5" />
          {item.label}
        </NavLink>
      ))}
      <button
        onClick={onOpenSearch}
        className="flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium text-muted-foreground"
      >
        <Search className="h-5 w-5" />
        Search
      </button>
    </nav>
  );
}
