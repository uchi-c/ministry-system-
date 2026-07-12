import { createContext, useCallback, useContext, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Info, X, AlertTriangle, Undo2 } from "lucide-react";
import { cn } from "@/lib/utils";

type ToastVariant = "success" | "info" | "error";
interface Toast {
  id: number;
  title: string;
  description?: string;
  variant: ToastVariant;
  action?: { label: string; onClick: () => void };
}

interface ToastCtx {
  toast: (t: Omit<Toast, "id">) => void;
  success: (title: string, opts?: Partial<Toast>) => void;
  error: (title: string, opts?: Partial<Toast>) => void;
  info: (title: string, opts?: Partial<Toast>) => void;
}
const Ctx = createContext<ToastCtx | null>(null);

export function useToast() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}

const icons = {
  success: <Check className="h-4 w-4 text-success" />,
  info: <Info className="h-4 w-4 text-primary" />,
  error: <AlertTriangle className="h-4 w-4 text-destructive" />,
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const counter = useRef(0);

  const remove = useCallback((id: number) => {
    setToasts((t) => t.filter((x) => x.id !== id));
  }, []);

  const toast = useCallback(
    (t: Omit<Toast, "id">) => {
      const id = ++counter.current;
      setToasts((prev) => [...prev, { ...t, id }]);
      setTimeout(() => remove(id), 4500);
    },
    [remove]
  );

  const api: ToastCtx = {
    toast,
    success: (title, opts) => toast({ title, variant: "success", ...opts }),
    error: (title, opts) => toast({ title, variant: "error", ...opts }),
    info: (title, opts) => toast({ title, variant: "info", ...opts }),
  };

  return (
    <Ctx.Provider value={api}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-full max-w-sm flex-col gap-2">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 400, damping: 32 }}
              className="pointer-events-auto flex items-start gap-3 rounded-xl border border-border bg-popover p-4 shadow-soft-lg"
            >
              <div className="mt-0.5 shrink-0">{icons[t.variant]}</div>
              <div className="flex-1">
                <p className="text-sm font-semibold">{t.title}</p>
                {t.description && (
                  <p className="mt-0.5 text-xs text-muted-foreground">{t.description}</p>
                )}
              </div>
              {t.action && (
                <button
                  onClick={() => {
                    t.action!.onClick();
                    remove(t.id);
                  }}
                  className={cn(
                    "flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs font-medium",
                    "text-primary hover:bg-primary/10"
                  )}
                >
                  <Undo2 className="h-3 w-3" />
                  {t.action.label}
                </button>
              )}
              <button
                onClick={() => remove(t.id)}
                className="shrink-0 rounded-md p-1 text-muted-foreground hover:bg-accent"
                aria-label="Dismiss"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </Ctx.Provider>
  );
}
