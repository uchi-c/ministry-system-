import { motion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, type LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { CountUp } from "@/components/ui/CountUp";
import { cn } from "@/lib/utils";

export function KpiCard({
  label,
  value,
  icon: Icon,
  format,
  delta,
  deltaLabel,
  accent = "primary",
  index = 0,
}: {
  label: string;
  value: number;
  icon: LucideIcon;
  format?: (n: number) => string;
  delta?: number; // percentage change
  deltaLabel?: string;
  accent?: "primary" | "sage" | "gold";
  index?: number;
}) {
  const accents = {
    primary: "from-primary/12 to-primary/5 text-primary",
    sage: "from-sage/15 to-sage/5 text-sage",
    gold: "from-gold/18 to-gold/5 text-gold",
  };
  const up = (delta ?? 0) >= 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.4 }}
    >
      <Card className="relative overflow-hidden p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">{label}</p>
            <p className="mt-2 font-display text-3xl font-semibold tabular-nums">
              <CountUp value={value} format={format} />
            </p>
          </div>
          <div
            className={cn(
              "flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br",
              accents[accent]
            )}
          >
            <Icon className="h-5 w-5" />
          </div>
        </div>
        {delta !== undefined && (
          <div className="mt-3 flex items-center gap-1.5 text-xs">
            <span
              className={cn(
                "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-medium",
                up ? "bg-success/12 text-success" : "bg-destructive/12 text-destructive"
              )}
            >
              {up ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
              {Math.abs(delta).toFixed(1)}%
            </span>
            {deltaLabel && <span className="text-muted-foreground">{deltaLabel}</span>}
          </div>
        )}
      </Card>
    </motion.div>
  );
}
