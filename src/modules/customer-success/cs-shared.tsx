"use client"

import * as React from "react"
import {
  AlertTriangle, TrendingUp, Lightbulb, Users, Award, Activity, Brain,
  Crown, Star, ThumbsUp, User, Ban, type LucideIcon,
} from "lucide-react"
import { StatusBadge } from "@/components/ui/status-badge"
import { cn } from "@/lib/utils"
import { formatCurrency } from "@/lib/format"
import type { CustomerAccount, Stakeholder } from "@/lib/cs-data"

// OKLCH palette — never indigo/blue (rule)
export const PIE_COLORS = [
  "oklch(0.62 0.15 162)", // emerald
  "oklch(0.75 0.16 80)",  // amber/gold
  "oklch(0.7 0.17 195)",  // teal
  "oklch(0.6 0.18 300)",  // violet
  "oklch(0.72 0.21 350)", // rose
  "oklch(0.65 0.2 30)",   // orange
  "oklch(0.68 0.14 145)", // green
  "oklch(0.6 0.13 230)",  // cyan-ish (used sparingly for segment dist only)
]

// ---- AI Insight icon map (static, satisfies React Compiler) ----
export const AI_ICON_MAP: Record<string, LucideIcon> = {
  AlertTriangle,
  TrendingUp,
  Lightbulb,
  Users,
  Award,
  Activity,
  Brain,
}

export const AI_TONE_MAP: Record<string, string> = {
  danger: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
  success: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  warning: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
  info: "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20",
  brand: "bg-primary/10 text-primary border-primary/20",
}

// ---- Renewal risk tone helper ----
export function riskTone(risk: string): "success" | "info" | "warning" | "danger" {
  switch (risk) {
    case "Low": return "success"
    case "Medium": return "info"
    case "High": return "warning"
    case "Critical": return "danger"
    default: return "info"
  }
}

// ---- Status tone helper ----
export function csStatusTone(status: string): "success" | "warning" | "danger" | "info" | "brand" | "neutral" {
  switch (status) {
    case "Active": return "success"
    case "Renewed": return "brand"
    case "Onboarding": return "info"
    case "At Risk": return "warning"
    case "Churned": return "danger"
    default: return "neutral"
  }
}

// ---- Segment tone helper ----
export function segmentTone(segment: string): "brand" | "warning" | "info" | "neutral" {
  switch (segment) {
    case "Enterprise": return "brand"
    case "VIP": return "warning"
    case "SMB": return "info"
    case "Startup": return "neutral"
    default: return "neutral"
  }
}

// ---- Influence tone + icon (Decision Maker / Influencer / Champion / User / Blocker) ----
export const INFLUENCE_ICON_MAP: Record<Stakeholder["influence"], LucideIcon> = {
  "Decision Maker": Crown,
  Influencer: Star,
  Champion: ThumbsUp,
  User: User,
  Blocker: Ban,
}

export function influenceTone(inf: Stakeholder["influence"]): "brand" | "warning" | "success" | "info" | "danger" {
  switch (inf) {
    case "Decision Maker": return "brand"
    case "Influencer": return "warning"
    case "Champion": return "success"
    case "User": return "info"
    case "Blocker": return "danger"
  }
}

export function relationshipTone(rel: string): "success" | "info" | "warning" | "danger" {
  switch (rel) {
    case "Strong": return "success"
    case "Good": return "info"
    case "Neutral": return "warning"
    case "Weak": return "danger"
    default: return "info"
  }
}

// ---- Days to renewal from today ----
export function daysToRenewal(contractEnd: string): number {
  const ms = new Date(contractEnd).getTime() - Date.now()
  return Math.ceil(ms / 86400000)
}

// ---- Recommended renewal action based on risk + days ----
export function renewalAction(risk: string, days: number): string {
  if (risk === "Critical") return "Executive escalation + retention offer"
  if (risk === "High") return "Schedule QBR + value review this week"
  if (days < 30) return "Send renewal proposal immediately"
  if (days < 90) return "Begin renewal conversation + upsell"
  if (days < 180) return "Plan QBR + adoption review"
  return "Monitor — no action needed yet"
}

// ---- Health score → color classes for progress bars ----
export function healthProgressClass(score: number): string {
  if (score >= 75) return "[&>div]:bg-emerald-500"
  if (score >= 50) return "[&>div]:bg-amber-500"
  return "[&>div]:bg-rose-500"
}

// ---- Compact risk badge ----
export function RiskBadge({ risk, size = "sm" }: { risk: string; size?: "sm" | "md" }) {
  return (
    <StatusBadge tone={riskTone(risk)} size={size} dot>
      {risk}
    </StatusBadge>
  )
}

// ---- Avatar with initials (from format.ts colorFromString) ----
import { initials, colorFromString } from "@/lib/format"
export function Avatar({ name, className }: { name: string; className?: string }) {
  return (
    <div className={cn(
      "flex items-center justify-center rounded-full font-semibold ring-1 ring-border/40",
      colorFromString(name),
      className || "h-8 w-8 text-xs"
    )}>
      {initials(name)}
    </div>
  )
}

// ---- At-risk / total MRR formatter ----
export function inrCompact(v: number): string {
  return formatCurrency(v, "INR", true)
}

// ---- Loading skeleton (matches dashboard style) ----
export function ChartSkeleton({ height = 240 }: { height?: number }) {
  return (
    <div className="w-full animate-pulse rounded-xl bg-muted/40" style={{ height }} />
  )
}

// ---- Score Pill (compact, for inline scores) ----
export function ScorePill({ value, max = 100 }: { value: number; max?: number }) {
  const tone =
    value / max >= 0.75 ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
    : value / max >= 0.5 ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
    : "bg-rose-500/15 text-rose-700 dark:text-rose-300"
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-semibold tabular-nums", tone)}>
      {value}
      <span className="text-[9px] opacity-60">/{max}</span>
    </span>
  )
}

// ---- Common tooltip style for recharts ----
export const CHART_TOOLTIP_STYLE = {
  borderRadius: 12,
  border: "1px solid oklch(0.9 0 0)",
  fontSize: 12,
  background: "oklch(0.99 0 0)",
  color: "oklch(0.2 0 0)",
}

export const AXIS_STROKE = "oklch(0.5 0 0)"
export const GRID_STROKE = "oklch(0.9 0 0 / 0.5)"

// ---- Type re-export for convenience ----
export type { CustomerAccount, Stakeholder }
