import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarDays, CornerDownLeft, Search, User, UsersRound } from "lucide-react";
import { searchApi } from "@/data/api";
import { NAV_FLAT } from "./nav";
import { Avatar } from "@/components/ui/Avatar";
import { cn } from "@/lib/utils";

const typeIcon = { person: User, group: UsersRound, event: CalendarDays };

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);

  const { data: results = [] } = useQuery({
    queryKey: ["search", query],
    queryFn: () => searchApi.global(query),
    enabled: query.trim().length > 0,
  });

  const pages = useMemo(
    () =>
      NAV_FLAT.filter((n) =>
        query ? n.label.toLowerCase().includes(query.toLowerCase()) : true
      ).slice(0, query ? 4 : 6),
    [query]
  );

  const flatItems = useMemo(
    () => [
      ...pages.map((p) => ({ kind: "page" as const, ...p })),
      ...results.map((r) => ({ kind: "result" as const, ...r })),
    ],
    [pages, results]
  );

  useEffect(() => {
    if (open) {
      setQuery("");
      setActive(0);
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  useEffect(() => setActive(0), [query]);

  const go = (href: string) => {
    navigate(href);
    onClose();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, flatItems.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const item = flatItems[active];
      if (item) go(item.kind === "page" ? item.to : item.href);
    } else if (e.key === "Escape") {
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[95] flex items-start justify-center p-4 pt-[12vh]">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: -4 }}
            transition={{ type: "spring", stiffness: 400, damping: 32 }}
            className="relative z-10 w-full max-w-xl overflow-hidden rounded-2xl border border-border bg-popover shadow-soft-lg"
          >
            <div className="flex items-center gap-3 border-b border-border px-4">
              <Search className="h-4 w-4 text-muted-foreground" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder="Search people, groups, events, or pages…"
                className="h-14 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
              <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
                Esc
              </kbd>
            </div>

            <div className="max-h-[52vh] overflow-y-auto p-2 scrollbar-thin">
              {flatItems.length === 0 ? (
                <div className="px-3 py-10 text-center text-sm text-muted-foreground">
                  No matches for "{query}"
                </div>
              ) : (
                <>
                  {pages.length > 0 && (
                    <Group label="Navigate">
                      {pages.map((p) => {
                        const idx = flatItems.findIndex((f) => f.kind === "page" && f.to === p.to);
                        return (
                          <Row key={p.to} active={idx === active} onClick={() => go(p.to)} onHover={() => setActive(idx)}>
                            <p.icon className="h-4 w-4 text-muted-foreground" />
                            <span className="flex-1">{p.label}</span>
                          </Row>
                        );
                      })}
                    </Group>
                  )}
                  {results.length > 0 && (
                    <Group label="Records">
                      {results.map((r) => {
                        const Icon = typeIcon[r.type];
                        const idx = flatItems.findIndex((f) => f.kind === "result" && f.id === r.id && f.type === r.type);
                        return (
                          <Row key={`${r.type}-${r.id}`} active={idx === active} onClick={() => go(r.href)} onHover={() => setActive(idx)}>
                            {r.type === "person" ? (
                              <Avatar name={r.title} size="xs" />
                            ) : (
                              <Icon className="h-4 w-4 text-muted-foreground" />
                            )}
                            <span className="flex-1">{r.title}</span>
                            <span className="text-xs capitalize text-muted-foreground">{r.subtitle}</span>
                          </Row>
                        );
                      })}
                    </Group>
                  )}
                </>
              )}
            </div>

            <div className="flex items-center gap-4 border-t border-border px-4 py-2.5 text-[11px] text-muted-foreground">
              <span className="flex items-center gap-1">
                <CornerDownLeft className="h-3 w-3" /> to select
              </span>
              <span>↑↓ to navigate</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function Group({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-1">
      <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      {children}
    </div>
  );
}

function Row({
  active,
  onClick,
  onHover,
  children,
}: {
  active: boolean;
  onClick: () => void;
  onHover: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      onMouseEnter={onHover}
      className={cn(
        "flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left text-sm",
        active ? "bg-accent text-accent-foreground" : "hover:bg-accent/50"
      )}
    >
      {children}
    </button>
  );
}
