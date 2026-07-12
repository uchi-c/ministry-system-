import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() ?? "")
    .join("");
}

/** Deterministic color pick from a small warm palette based on a string. */
const AVATAR_COLORS = [
  "bg-primary/15 text-primary",
  "bg-sage/15 text-sage",
  "bg-gold/20 text-gold",
  "bg-[hsl(210_40%_45%)]/15 text-[hsl(210_40%_45%)]",
  "bg-[hsl(280_30%_50%)]/15 text-[hsl(280_30%_50%)]",
];

export function avatarColor(seed: string): string {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return AVATAR_COLORS[h % AVATAR_COLORS.length];
}

export function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}
