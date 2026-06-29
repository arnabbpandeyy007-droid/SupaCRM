"use client"

import * as React from "react"
import {
  Brain, TrendingUp, AlertTriangle, Target, Zap, Lightbulb,
  Sparkles, ChevronRight, ArrowUpRight, ArrowDownRight, ShieldCheck,
  Activity,
} from "lucide-react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { StatusBadge } from "@/components/ui/status-badge"
import { Progress } from "@/components/ui/progress"
import { getAIInsights } from "@/lib/bi-data"
import { formatCurrency } from "@/lib/format"
import { cn } from "@/lib/utils"
import { ChartCard } from "./shared"

const predictionIconMap: Record<string, typeof TrendingUp> = {
  TrendingUp, AlertTriangle, Target, Zap, Lightbulb,
}

const predictionToneMap: Record<string, { card: string; badge: "success" | "warning" | "brand" | "info" }> = {
  success: { card: "bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-300", badge: "success" },
  warning: { card: "bg-amber-500/10 border-amber-500/20 text-amber-700 dark:text-amber-300", badge: "warning" },
  brand: { card: "bg-primary/10 border-primary/20 text-primary", badge: "brand" },
  info: { card: "bg-sky-500/10 border-sky-500/20 text-sky-700 dark:text-sky-300", badge: "info" },
}

const priorityTone: Record<string, "danger" | "warning" | "info"> = {
  High: "danger",
  Medium: "warning",
  Low: "info",
}

export function AIIntelligence() {
  const ai = getAIInsights()

  return (
    <div className="space-y-5">
      {/* Hero gradient-brand banner */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="relative overflow-hidden rounded-2xl gradient-brand p-5 sm:p-6 text-white shadow-brand"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.28),transparent_55%)]" />
        <div className="absolute -right-10 -top-10 h-44 w-44 rounded-full bg-amber-400/25 blur-2xl" />
        <div className="absolute -left-8 bottom-0 h-32 w-32 rounded-full bg-emerald-300/20 blur-2xl" />
        <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2 min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-white/80">AI Business Intelligence</span>
              <span className="rounded-full bg-white/20 px-2 py-0.5 text-[9px] font-bold backdrop-blur-sm">GPT-5.5</span>
              <span className="rounded-full bg-white/20 px-2 py-0.5 text-[9px] font-bold backdrop-blur-sm">ML Active</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold">AI-Powered Business Intelligence</h2>
            <p className="text-sm text-white/90 max-w-2xl">
              Real-time predictions, anomaly detection, and prescriptive recommendations powered by 14 ML models analyzing 1.2M+ data points across your business.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-semibold backdrop-blur-sm">5 predictions</span>
              <span className="rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-semibold backdrop-blur-sm">4 forecasts</span>
              <span className="rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-semibold backdrop-blur-sm">5 next actions</span>
              <span className="rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-semibold backdrop-blur-sm">Model acc. 92.4%</span>
            </div>
          </div>
          {/* Health Score gauge */}
          <div className="flex items-center gap-4">
            <div className="relative h-32 w-32 shrink-0">
              <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
                <circle cx="60" cy="60" r="50" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="10" />
                <circle
                  cx="60" cy="60" r="50" fill="none" stroke="white" strokeWidth="10" strokeLinecap="round"
                  strokeDasharray={`${(ai.healthScore / 100) * 314} 314`}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-bold leading-none">{ai.healthScore}</span>
                <span className="text-[9px] uppercase tracking-wider text-white/80 mt-1">/ 100</span>
                <span className="text-[10px] font-semibold text-white/90 mt-1">Business Health</span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* AI Executive Summary */}
      <Card className="relative overflow-hidden border-primary/30">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-amber-500/5 to-transparent" />
        <CardHeader className="relative pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg gradient-brand"><Brain className="h-4 w-4 text-white" /></div>
            AI Executive Summary
            <StatusBadge tone="brand" size="sm">Auto-generated</StatusBadge>
          </CardTitle>
          <CardDescription className="text-xs">Synthesized from 14 ML models · Updated 2 min ago</CardDescription>
        </CardHeader>
        <CardContent className="relative">
          <p className="text-sm leading-relaxed text-foreground/90">{ai.summary}</p>
          <div className="mt-3 pt-3 border-t flex items-center gap-4 text-xs">
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <Sparkles className="h-3.5 w-3.5 text-primary" /> Confidence: 92%
            </span>
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <Activity className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" /> 5 signals analyzed
            </span>
            <button className="ml-auto text-primary font-medium hover:underline flex items-center gap-0.5">
              Full report <ChevronRight className="h-3 w-3" />
            </button>
          </div>
        </CardContent>
      </Card>

      {/* AI Forecasts grid */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" /> AI Forecasts
            </h3>
            <p className="text-xs text-muted-foreground">Predicted outcomes for next quarter</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {ai.forecasts.map((f, i) => {
            const isUp = f.trend === "up"
            const isCurrency = typeof f.forecast === "number" && f.forecast > 1000
            return (
              <motion.div
                key={f.metric}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card className="overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300">
                  <CardContent className="p-4">
                    <p className="text-[10px] uppercase tracking-wide text-muted-foreground truncate">{f.metric}</p>
                    <p className="text-xl sm:text-2xl font-bold tabular-nums leading-tight mt-1">
                      {isCurrency ? formatCurrency(f.forecast, "INR", true) : f.forecast}
                    </p>
                    <div className="mt-2 flex items-center justify-between">
                      <span className={cn(
                        "inline-flex items-center gap-0.5 text-xs font-semibold",
                        isUp ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
                      )}>
                        {isUp ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                        {isUp ? "Trending up" : "Declining"}
                      </span>
                      <span className="text-[10px] text-muted-foreground tabular-nums">{f.confidence}% conf.</span>
                    </div>
                    <Progress value={f.confidence} className="h-1 mt-2" />
                  </CardContent>
                </Card>
              </motion.div>
            )
          })}
        </div>
      </div>

      {/* AI Predictions grid */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" /> AI Predictions & Insights
            </h3>
            <p className="text-xs text-muted-foreground">5 ML-powered predictions across business functions</p>
          </div>
        </div>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {ai.predictions.map((p, i) => {
            const Icon = predictionIconMap[p.icon] || Brain
            const tone = predictionToneMap[p.tone] || predictionToneMap.info
            return (
              <motion.div
                key={p.type}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                className={cn("rounded-xl border p-4 flex flex-col gap-2", tone.card)}
              >
                <div className="flex items-start gap-2">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-background/60 backdrop-blur-sm">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold leading-snug">{p.title}</p>
                  </div>
                  <StatusBadge tone={tone.badge} size="sm">{p.confidence}%</StatusBadge>
                </div>
                <p className="text-[11px] opacity-90 leading-relaxed">{p.desc}</p>
                <button className="text-[11px] font-medium hover:underline flex items-center gap-0.5 mt-auto">
                  Take action <ChevronRight className="h-3 w-3" />
                </button>
              </motion.div>
            )
          })}
        </div>
      </div>

      {/* Recommended Next Actions */}
      <Card>
        <CardHeader className="pb-2 flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              <Zap className="h-4 w-4 text-amber-500" /> Recommended Next Actions
            </CardTitle>
            <CardDescription className="text-xs">Prioritized by impact · Auto-generated</CardDescription>
          </div>
          <StatusBadge tone="brand" size="sm">5 actions</StatusBadge>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-border/50">
            {ai.nextActions.map((a, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center gap-3 p-3 hover:bg-muted/30 transition-colors"
              >
                <div className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-lg shrink-0",
                  a.priority === "High" ? "bg-rose-500/10 text-rose-600 dark:text-rose-400" :
                  a.priority === "Medium" ? "bg-amber-500/10 text-amber-600 dark:text-amber-400" :
                  "bg-sky-500/10 text-sky-600 dark:text-sky-400"
                )}>
                  <span className="text-xs font-bold">{i + 1}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium leading-snug">{a.action}</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">{a.impact}</p>
                </div>
                <StatusBadge tone={priorityTone[a.priority]} size="sm">{a.priority}</StatusBadge>
                <button className="text-muted-foreground hover:text-primary transition-colors">
                  <ChevronRight className="h-4 w-4" />
                </button>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* AI capability footer */}
      <ChartCard title="AI Model Performance" description="Live model accuracy & status">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {[
            { model: "Revenue Forecast", acc: 88, status: "Active" },
            { model: "Churn Prediction", acc: 89, status: "Active" },
            { model: "Lead Scoring", acc: 92, status: "Active" },
            { model: "Deal Closure", acc: 76, status: "Active" },
            { model: "Anomaly Detection", acc: 82, status: "Active" },
            { model: "Upsell Engine", acc: 79, status: "Active" },
            { model: "Sentiment Analysis", acc: 91, status: "Active" },
            { model: "Demand Forecast", acc: 85, status: "Training" },
          ].map((m) => (
            <div key={m.model} className="rounded-lg border border-border/50 p-2.5">
              <div className="flex items-center justify-between mb-1.5">
                <p className="text-[10px] font-medium truncate">{m.model}</p>
                <span className={cn(
                  "flex items-center gap-1 text-[9px] font-semibold",
                  m.status === "Active" ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"
                )}>
                  <span className={cn("h-1.5 w-1.5 rounded-full", m.status === "Active" ? "bg-emerald-500" : "bg-amber-500")} />
                  {m.status}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Progress value={m.acc} className="h-1.5" />
                <span className="text-[10px] font-semibold tabular-nums">{m.acc}%</span>
              </div>
            </div>
          ))}
        </div>
      </ChartCard>
    </div>
  )
}
