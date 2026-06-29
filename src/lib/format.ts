// SupaBuyer CRM — Formatting & shared helpers
import { format, formatDistanceToNow, isToday, isYesterday, isTomorrow, isPast } from "date-fns";

export function formatCurrency(value: number, currency = "INR", compact = false): string {
  // Indian numbering: ₹1,00,000 (lakh), ₹1,00,00,000 (crore)
  if (compact) {
    const symbols: Record<string, string> = { USD: "$", EUR: "€", GBP: "£", INR: "₹" };
    const sym = symbols[currency] ?? (currency === "INR" ? "₹" : "");
    const abs = Math.abs(value);
    if (currency === "INR") {
      if (abs >= 1_00_00_000) return `${sym}${(value / 1_00_00_000).toFixed(2)}Cr`;
      if (abs >= 1_00_000) return `${sym}${(value / 1_00_000).toFixed(2)}L`;
      if (abs >= 1_000) return `${sym}${(value / 1_000).toFixed(1)}K`;
      return `${sym}${Math.round(value)}`;
    }
    // Western currencies keep M/K
    if (abs >= 1_000_000) return `${sym}${(value / 1_000_000).toFixed(1)}M`;
    if (abs >= 1_000) return `${sym}${(value / 1_000).toFixed(1)}K`;
  }
  const locale = currency === "INR" ? "en-IN" : "en-US";
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatNumber(value: number, compact = false): string {
  return new Intl.NumberFormat("en-US", {
    notation: compact ? "compact" : "standard",
    maximumFractionDigits: 1,
  }).format(value);
}

export function formatPercent(value: number, digits = 1): string {
  return `${value.toFixed(digits)}%`;
}

export function formatDate(date: Date | string | null | undefined, fmt = "MMM d, yyyy"): string {
  if (!date) return "—";
  const d = typeof date === "string" ? new Date(date) : date;
  if (isNaN(d.getTime())) return "—";
  return format(d, fmt);
}

export function formatDateTime(date: Date | string | null | undefined): string {
  if (!date) return "—";
  const d = typeof date === "string" ? new Date(date) : date;
  if (isNaN(d.getTime())) return "—";
  return format(d, "MMM d, yyyy 'at' h:mm a");
}

export function formatRelative(date: Date | string | null | undefined): string {
  if (!date) return "—";
  const d = typeof date === "string" ? new Date(date) : date;
  if (isNaN(d.getTime())) return "—";
  return formatDistanceToNow(d, { addSuffix: true });
}

export function formatSmartDate(date: Date | string | null | undefined): string {
  if (!date) return "—";
  const d = typeof date === "string" ? new Date(date) : date;
  if (isNaN(d.getTime())) return "—";
  if (isToday(d)) return `Today, ${format(d, "h:mm a")}`;
  if (isYesterday(d)) return `Yesterday, ${format(d, "h:mm a")}`;
  if (isTomorrow(d)) return `Tomorrow, ${format(d, "h:mm a")}`;
  return format(d, "MMM d, yyyy");
}

export function isOverdue(date: Date | string | null | undefined): boolean {
  if (!date) return false;
  const d = typeof date === "string" ? new Date(date) : date;
  if (isNaN(d.getTime())) return false;
  return isPast(d) && !isToday(d);
}

export function initials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

// Deterministic color from string — for avatars/badges
const AVATAR_COLORS = [
  "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  "bg-violet-500/15 text-violet-700 dark:text-violet-300",
  "bg-rose-500/15 text-rose-700 dark:text-rose-300",
  "bg-teal-500/15 text-teal-700 dark:text-teal-300",
  "bg-orange-500/15 text-orange-700 dark:text-orange-300",
  "bg-cyan-500/15 text-cyan-700 dark:text-cyan-300",
  "bg-fuchsia-500/15 text-fuchsia-700 dark:text-fuchsia-300",
];

export function colorFromString(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

// Status color mapping
export type StatusTone = "success" | "warning" | "danger" | "info" | "neutral" | "brand";

export function leadStatusTone(status: string): StatusTone {
  switch (status) {
    case "Qualified":
    case "Proposal":
      return "info";
    case "Negotiation":
      return "brand";
    case "Won":
      return "success";
    case "Lost":
      return "danger";
    case "Contacted":
      return "warning";
    default:
      return "neutral";
  }
}

export function dealStageTone(stage: string): StatusTone {
  switch (stage) {
    case "Closed Won":
      return "success";
    case "Closed Lost":
      return "danger";
    case "Negotiation":
      return "brand";
    case "Proposal":
      return "info";
    case "Qualification":
      return "warning";
    default:
      return "neutral";
  }
}

export function priorityTone(priority: string): StatusTone {
  switch (priority) {
    case "Urgent":
      return "danger";
    case "High":
      return "warning";
    case "Medium":
      return "info";
    default:
      return "neutral";
  }
}

export function healthTone(score: number): StatusTone {
  if (score >= 75) return "success";
  if (score >= 50) return "warning";
  return "danger";
}

export function scoreTone(score: number): StatusTone {
  if (score >= 70) return "success";
  if (score >= 40) return "warning";
  return "danger";
}
