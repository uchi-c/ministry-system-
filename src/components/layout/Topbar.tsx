import { Link, useLocation } from "react-router-dom";
import { ChevronRight, Command, Moon, Search, Sun, UserCog } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DropdownItem, DropdownMenu, DropdownSeparator } from "@/components/ui/DropdownMenu";
import { useTheme } from "@/context/ThemeContext";
import { ROLE_LABELS, useAuth } from "@/context/AuthContext";
import { NAV_FLAT } from "./nav";
import type { Role } from "@/types";

export function Topbar({ onOpenSearch }: { onOpenSearch: () => void }) {
  const { theme, toggle } = useTheme();
  const { user, switchRole } = useAuth();
  const location = useLocation();

  const current = NAV_FLAT.find(
    (n) => n.to === location.pathname || (n.to !== "/" && location.pathname.startsWith(n.to))
  );
  const crumb = location.pathname.startsWith("/people/")
    ? "Profile"
    : location.pathname.startsWith("/events/")
    ? "Event"
    : null;

  const roles: Role[] = ["admin", "staff", "leader", "volunteer", "board"];

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur lg:px-6">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="hidden items-center gap-1.5 text-sm sm:flex">
        <Link to="/" className="text-muted-foreground hover:text-foreground">
          Home
        </Link>
        {current && current.to !== "/" && (
          <>
            <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/50" />
            <Link
              to={current.to}
              className={crumb ? "text-muted-foreground hover:text-foreground" : "font-medium text-foreground"}
            >
              {current.label}
            </Link>
          </>
        )}
        {crumb && (
          <>
            <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/50" />
            <span className="font-medium text-foreground">{crumb}</span>
          </>
        )}
      </nav>

      <div className="flex-1" />

      {/* Command palette trigger */}
      <button
        onClick={onOpenSearch}
        className="group flex h-9 items-center gap-2 rounded-lg border border-input bg-card px-3 text-sm text-muted-foreground transition-colors hover:border-ring sm:w-64"
      >
        <Search className="h-4 w-4" />
        <span className="hidden flex-1 text-left sm:inline">Search anything…</span>
        <kbd className="hidden items-center gap-0.5 rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] font-medium sm:inline-flex">
          <Command className="h-2.5 w-2.5" />K
        </kbd>
      </button>

      <Button variant="ghost" size="icon" onClick={toggle} aria-label="Toggle theme">
        {theme === "dark" ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
      </Button>

      {/* User + role switcher */}
      <DropdownMenu
        trigger={
          <button className="flex items-center gap-2 rounded-lg p-0.5 pr-1 hover:bg-accent">
            <Avatar name={user.name} seed={user.avatarColorSeed} size="sm" />
            <div className="hidden text-left leading-tight md:block">
              <p className="text-sm font-medium">{user.name}</p>
              <p className="text-[11px] text-muted-foreground">{ROLE_LABELS[user.role]}</p>
            </div>
          </button>
        }
      >
        {(close) => (
          <>
            <div className="px-2.5 py-2">
              <p className="text-sm font-medium">{user.name}</p>
              <p className="text-xs text-muted-foreground">{user.email}</p>
            </div>
            <DropdownSeparator />
            <p className="flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              <UserCog className="h-3 w-3" /> View as role
            </p>
            {roles.map((r) => (
              <DropdownItem
                key={r}
                onClick={() => {
                  switchRole(r);
                  close();
                }}
              >
                <span className="flex-1">{ROLE_LABELS[r]}</span>
                {user.role === r && <Badge tone="primary">Active</Badge>}
              </DropdownItem>
            ))}
          </>
        )}
      </DropdownMenu>
    </header>
  );
}
