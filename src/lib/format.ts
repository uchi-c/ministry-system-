import { format, formatDistanceToNow, parseISO, differenceInYears } from "date-fns";

export function formatCurrency(cents: number, opts?: { compact?: boolean }): string {
  const dollars = cents / 100;
  if (opts?.compact && Math.abs(dollars) >= 1000) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(dollars);
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(dollars);
}

export function formatNumber(n: number): string {
  return new Intl.NumberFormat("en-US").format(n);
}

export function formatDate(iso: string | Date, fmt = "MMM d, yyyy"): string {
  const d = typeof iso === "string" ? parseISO(iso) : iso;
  return format(d, fmt);
}

export function formatDateTime(iso: string | Date): string {
  const d = typeof iso === "string" ? parseISO(iso) : iso;
  return format(d, "MMM d, yyyy · h:mm a");
}

export function relativeTime(iso: string | Date): string {
  const d = typeof iso === "string" ? parseISO(iso) : iso;
  return formatDistanceToNow(d, { addSuffix: true });
}

export function ageFrom(iso?: string | null): number | null {
  if (!iso) return null;
  return differenceInYears(new Date(), parseISO(iso));
}
