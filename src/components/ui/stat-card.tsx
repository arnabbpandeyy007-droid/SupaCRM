"use client"

import * as React from "react"
import { ArrowDownRight, ArrowUpRight, type LucideIcon } from "lucide-react"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"
import { Card, CardContent } from "@/components/ui/card"

interface StatCardProps {
  title: string
  value: string | number
  icon: LucideIcon
  change?: number // percentage
  changeLabel?: string
  gradient?: "brand" | "amber" | "violet" | "rose" | "teal" | "info" | "none"
  subtitle?: string
  delay?: number
}

const gradientMap: Record<string, string> = {
  brand: "from-emerald-500/20 to-teal-500/5 text-emerald-600 dark:text-emerald-400",
  amber: "from-amber-500/20 to-orange-500/5 text-amber-600 dark:text-amber-400",
  violet: "from-violet-500/20 to-fuchsia-500/5 text-violet-600 dark:text-violet-400",
  rose: "from-rose-500/20 to-pink-500/5 text-rose-600 dark:text-rose-400",
  teal: "from-teal-500/20 to-cyan-500/5 text-teal-600 dark:text-teal-400",
  info: "from-sky-500/20 to-blue-500/5 text-sky-600 dark:text-sky-400",
  none: "from-muted/40 to-muted/5 text-muted-foreground",
}

export function StatCard({
  title,
  value,
  icon: Icon,
  change,
  changeLabel,
  gradient = "brand",
  subtitle,
  delay = 0,
}: StatCardProps) {
  const positive = (change ?? 0) >= 0
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: "easeOut" }}
    >
      <Card className="relative overflow-hidden group hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300">
        <div className={cn("absolute inset-0 bg-gradient-to-br opacity-60", gradientMap[gradient])} />
        <CardContent className="relative p-5">
          <div className="flex items-start justify-between">
            <div className="space-y-1 min-w-0">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide truncate">{title}</p>
              <p className="text-2xl font-bold tracking-tight tabular-nums">{value}</p>
              {subtitle && <p className="text-xs text-muted-foreground truncate">{subtitle}</p>}
            </div>
            <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-background/60 backdrop-blur-sm border border-border/50", (gradientMap[gradient] || gradientMap.none).split(" ").slice(-2).join(" "))}>
              <Icon className="h-5 w-5" />
            </div>
          </div>
          {(change !== undefined || changeLabel) && (
            <div className="mt-3 flex items-center gap-2">
              {change !== undefined && (
                <span
                  className={cn(
                    "inline-flex items-center gap-0.5 text-xs font-semibold",
                    positive ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
                  )}
                >
                  {positive ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                  {Math.abs(change)}%
                </span>
              )}
              {changeLabel && <span className="text-xs text-muted-foreground">{changeLabel}</span>}
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  )
}
