"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import { formatCurrency } from "@/lib/format"

// ---- Chart palette (oklch — NO indigo/blue) ----
export const PIE_COLORS = [
  "oklch(0.62 0.15 162)", // emerald
  "oklch(0.75 0.16 80)",  // amber
  "oklch(0.6 0.18 300)",  // violet
  "oklch(0.65 0.2 30)",   // coral
  "oklch(0.6 0.13 230)",  // teal
  "oklch(0.7 0.17 195)",  // sky
  "oklch(0.72 0.21 350)", // pink
  "oklch(0.68 0.14 145)", // green
]

export const CHART_COLORS = {
  emerald: "oklch(0.62 0.15 162)",
  amber: "oklch(0.75 0.16 80)",
  violet: "oklch(0.6 0.18 300)",
  coral: "oklch(0.65 0.2 30)",
  teal: "oklch(0.6 0.13 230)",
  sky: "oklch(0.7 0.17 195)",
  pink: "oklch(0.72 0.21 350)",
}

export const GRID_STROKE = "oklch(0.9 0 0 / 0.5)"
export const AXIS_STROKE = "oklch(0.5 0 0)"
export const TOOLTIP_STYLE = {
  borderRadius: 12,
  border: "1px solid oklch(0.9 0 0)",
  fontSize: 12,
  boxShadow: "0 8px 24px -8px rgba(0,0,0,0.15)",
  background: "oklch(0.99 0 0 / 0.95)",
}

// INR compact tick formatter for axes (Cr / L / K)
export function inrTickFormatter(v: number): string {
  if (v >= 10000000) return `₹${(v / 10000000).toFixed(1)}Cr`
  if (v >= 100000) return `₹${(v / 100000).toFixed(0)}L`
  if (v >= 1000) return `₹${(v / 1000).toFixed(0)}K`
  return `₹${v}`
}

export function inrTooltipFormatter(v: number): string {
  return formatCurrency(v, "INR", true)
}

export function compactTickFormatter(v: number): string {
  if (v >= 1000000) return `${(v / 1000000).toFixed(1)}M`
  if (v >= 1000) return `${(v / 1000).toFixed(0)}K`
  return `${v}`
}

// Heatmap intensity → oklch color (emerald ramp)
export function heatColor(value: number): string {
  // value 0-100 → emerald ramp from very pale to deep
  const l = 0.95 - (value / 100) * 0.45 // 0.95 → 0.5
  const c = 0.02 + (value / 100) * 0.16 // 0.02 → 0.18
  return `oklch(${l.toFixed(3)} ${c.toFixed(3)} 162)`
}

// ---- Reusable ChartCard wrapper ----
interface ChartCardProps {
  title: string
  description?: string
  action?: React.ReactNode
  className?: string
  bodyClassName?: string
  children: React.ReactNode
}

export function ChartCard({ title, description, action, className, bodyClassName, children }: ChartCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className={className}
    >
      <Card className="overflow-hidden">
        <CardHeader className="pb-2 flex-row items-center justify-between gap-2">
          <div className="min-w-0">
            <CardTitle className="text-base truncate">{title}</CardTitle>
            {description && <CardDescription className="text-xs truncate">{description}</CardDescription>}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </CardHeader>
        <CardContent className={cn("pt-0", bodyClassName)}>{children}</CardContent>
      </Card>
    </motion.div>
  )
}

// ---- Skeletons ----
export function BISkeleton() {
  return (
    <div className="space-y-5">
      <Skeleton className="h-28 w-full rounded-2xl" />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-28 rounded-xl" />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Skeleton className="lg:col-span-2 h-80 rounded-xl" />
        <Skeleton className="h-80 rounded-xl" />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Skeleton className="h-72 rounded-xl" />
        <Skeleton className="h-72 rounded-xl" />
        <Skeleton className="h-72 rounded-xl" />
      </div>
    </div>
  )
}

// ---- Heatmap cell color helper using inline style ----
export function legendDot(color: string) {
  return <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />
}
