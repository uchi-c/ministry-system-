import { cn } from "@/lib/utils";

type Tone = "default" | "primary" | "sage" | "gold" | "muted" | "destructive" | "warning" | "outline";

const tones: Record<Tone, string> = {
  default: "bg-secondary text-secondary-foreground",
  primary: "bg-primary/12 text-primary",
  sage: "bg-sage/15 text-sage",
  gold: "bg-gold/20 text-gold",
  muted: "bg-muted text-muted-foreground",
  destructive: "bg-destructive/12 text-destructive",
  warning: "bg-warning/15 text-warning",
  outline: "border border-border text-foreground",
};

export function Badge({
  tone = "default",
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { tone?: Tone }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        tones[tone],
        className
      )}
      {...props}
    />
  );
}
