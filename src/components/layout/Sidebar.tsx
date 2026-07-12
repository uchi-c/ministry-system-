import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import { PanelLeftClose, PanelLeft } from "lucide-react";
import { NAV } from "./nav";
import { cn } from "@/lib/utils";

export function Sidebar({
  collapsed,
  onToggle,
}: {
  collapsed: boolean;
  onToggle: () => void;
}) {
  return (
    <aside
      className={cn(
        "hidden shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-[width] duration-300 lg:flex",
        collapsed ? "w-[74px]" : "w-64"
      )}
    >
      {/* Brand */}
      <div className={cn("flex h-16 items-center gap-2.5 px-4", collapsed && "justify-center px-0")}>
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-soft">
          <ShepherdMark />
        </div>
        {!collapsed && (
          <div className="leading-tight">
            <p className="font-display text-base font-semibold text-white">ShepherdOS</p>
            <p className="text-[11px] text-sidebar-foreground/60">Grace Community Church</p>
          </div>
        )}
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4 scrollbar-thin">
        {NAV.map((section) => (
          <div key={section.title}>
            {!collapsed && (
              <p className="mb-1.5 px-2 text-[10px] font-semibold uppercase tracking-wider text-sidebar-foreground/40">
                {section.title}
              </p>
            )}
            <div className="space-y-0.5">
              {section.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === "/"}
                  title={collapsed ? item.label : undefined}
                  className={({ isActive }) =>
                    cn(
                      "group relative flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors",
                      collapsed && "justify-center px-0",
                      isActive
                        ? "text-white"
                        : "text-sidebar-foreground/70 hover:bg-white/5 hover:text-white"
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <motion.span
                          layoutId="sidebar-active"
                          className="absolute inset-0 rounded-lg bg-sidebar-accent/90"
                          transition={{ type: "spring", stiffness: 500, damping: 40 }}
                        />
                      )}
                      <item.icon className="relative z-10 h-[18px] w-[18px] shrink-0" />
                      {!collapsed && (
                        <span className="relative z-10 flex-1 truncate">{item.label}</span>
                      )}
                      {!collapsed && item.status === "stub" && (
                        <span className="relative z-10 rounded-full bg-white/10 px-1.5 py-0.5 text-[9px] font-semibold uppercase text-sidebar-foreground/60">
                          Soon
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <button
        onClick={onToggle}
        className="m-3 flex items-center justify-center gap-2 rounded-lg px-2.5 py-2 text-sm text-sidebar-foreground/60 hover:bg-white/5 hover:text-white"
      >
        {collapsed ? <PanelLeft className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
        {!collapsed && <span>Collapse</span>}
      </button>
    </aside>
  );
}

function ShepherdMark() {
  return (
    <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none">
      <path
        d="M16 5c-5 0-8.5 3.4-8.5 7.8 0 3.3 2 6 5 7.2V25a1 1 0 0 0 1 1h5a1 1 0 0 0 1-1v-4c3-1.2 5-3.9 5-7.2C24.5 8.4 21 5 16 5Z"
        fill="currentColor"
      />
      <circle cx="12.8" cy="12.5" r="1.4" fill="hsl(var(--primary))" />
      <circle cx="19.2" cy="12.5" r="1.4" fill="hsl(var(--primary))" />
    </svg>
  );
}
