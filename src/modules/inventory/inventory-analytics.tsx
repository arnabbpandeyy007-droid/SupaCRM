"use client"

import * as React from "react"
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ComposedChart, Legend, Line,
  Pie, PieChart, PolarAngleAxis, PolarGrid, Radar, RadarChart, ResponsiveContainer,
  Tooltip, XAxis, YAxis,
} from "recharts"
import {
  DollarSign, TrendingUp, Clock, Target, BarChart3, PieChart as PieIcon,
  Activity, Boxes, Warehouse as WHIcon, Truck, Flame, Sparkles, Gauge,
} from "lucide-react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { StatCard } from "@/components/ui/stat-card"
import { StatusBadge } from "@/components/ui/status-badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { getInventoryKPIs, getInventoryCharts } from "@/lib/inventory-data"
import { formatCurrency, formatNumber } from "@/lib/format"
import { cn } from "@/lib/utils"

const PIE_COLORS = [
  "oklch(0.62 0.15 162)", "oklch(0.75 0.16 80)", "oklch(0.6 0.18 300)",
  "oklch(0.65 0.2 30)", "oklch(0.6 0.13 230)", "oklch(0.7 0.17 195)",
  "oklch(0.72 0.21 350)", "oklch(0.68 0.14 145)",
]

const AGING_COLORS = ["oklch(0.62 0.15 162)", "oklch(0.7 0.16 80)", "oklch(0.7 0.18 50)", "oklch(0.65 0.22 20)"]

// 7 days x 24 hours activity heatmap (mock)
const HEATMAP_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
const HEATMAP_DATA = HEATMAP_DAYS.map((day, di) =>
  Array.from({ length: 24 }).map((_, h) => {
    // Higher activity during 9-18h weekdays, lower on weekends
    const peak = h >= 9 && h <= 18 ? 0.6 : h >= 7 && h <= 21 ? 0.3 : 0.1
    const weekend = di >= 5 ? 0.3 : 1
    const noise = Math.sin(h * 0.7 + di) * 0.15 + Math.random() * 0.15
    return Math.min(1, Math.max(0, peak * weekend + noise))
  })
)

function heatColor(v: number): string {
  // emerald → amber → rose for intensity (no indigo/blue)
  if (v < 0.15) return "oklch(0.96 0.01 162 / 0.4)"
  if (v < 0.35) return "oklch(0.85 0.10 162 / 0.6)"
  if (v < 0.55) return "oklch(0.72 0.14 162 / 0.8)"
  if (v < 0.75) return "oklch(0.78 0.16 80 / 0.85)"
  return "oklch(0.7 0.2 30 / 0.9)"
}

export function InventoryAnalytics() {
  const kpis = getInventoryKPIs()
  const charts = getInventoryCharts()
  const [loading, setLoading] = React.useState(true)
  const [range, setRange] = React.useState("12m")

  React.useEffect(() => {
    const t = setTimeout(() => setLoading(false), 600)
    return () => clearTimeout(t)
  }, [])

  const roi = kpis.inventoryProfit / kpis.inventoryCost * 100
  const roiChange = 6.4

  if (loading) {
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          <Skeleton className="h-[300px] rounded-xl lg:col-span-2" />
          <Skeleton className="h-[300px] rounded-xl" />
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <Skeleton className="h-[300px] rounded-xl" />
          <Skeleton className="h-[300px] rounded-xl" />
        </div>
        <Skeleton className="h-[400px] rounded-xl" />
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {/* Header bar */}
      <motion.div
        initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}
        className="relative overflow-hidden rounded-2xl gradient-brand p-5 text-white shadow-brand"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.25),transparent_55%)]" />
        <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-amber-400/20 blur-2xl" />
        <div className="relative flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-white/80 flex items-center gap-1.5">
              <BarChart3 className="h-3.5 w-3.5" /> Power BI Inventory Analytics
            </span>
            <h2 className="text-xl sm:text-2xl font-bold">Advanced Analytics & Insights</h2>
            <p className="text-sm text-white/80 max-w-xl">
              Deep-dive into inventory performance, classifications, aging, supplier KPIs & operational heatmaps.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="rounded-xl bg-white/15 px-4 py-2 backdrop-blur-sm">
              <p className="text-[10px] uppercase tracking-wide text-white/70">Inventory ROI</p>
              <p className="text-2xl font-bold">{roi.toFixed(1)}%</p>
            </div>
            <div className="rounded-xl bg-white/15 px-4 py-2 backdrop-blur-sm">
              <p className="text-[10px] uppercase tracking-wide text-white/70">Health Score</p>
              <p className="text-2xl font-bold">82<span className="text-sm text-white/70">/100</span></p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Filter row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 mr-1" /> Live data · synced 2 min ago
          </Badge>
          <Badge variant="outline" className="bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20">
            <Sparkles className="h-3 w-3 mr-1" /> AI-powered
          </Badge>
        </div>
        <Select value={range} onValueChange={setRange}>
          <SelectTrigger size="sm" className="w-32">
            <SelectValue placeholder="Range" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="3m">Last 3 months</SelectItem>
            <SelectItem value="6m">Last 6 months</SelectItem>
            <SelectItem value="12m">Last 12 months</SelectItem>
            <SelectItem value="ytd">Year to date</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="Inventory Value" value={formatCurrency(kpis.inventoryValue, "INR", true)} icon={DollarSign} change={12.5} changeLabel="vs last month" gradient="brand" delay={0} />
        <StatCard title="Turnover Ratio" value={`${kpis.inventoryTurnover}x`} icon={TrendingUp} change={3.2} changeLabel="annualised" gradient="amber" delay={0.05} />
        <StatCard title="Days Inventory (DIO)" value={`${kpis.dio}d`} icon={Clock} change={-4.8} changeLabel="faster turnover" gradient="violet" delay={0.1} />
        <StatCard title="Forecast Accuracy" value={`${kpis.forecastAccuracy}%`} icon={Target} change={1.5} changeLabel="AI model v3.2" gradient="teal" delay={0.15} />
      </div>

      {/* Row 1: Inventory Value Trend + ABC Analysis */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2 flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <Activity className="h-4 w-4 text-primary" /> Inventory Value Trend
              </CardTitle>
              <CardDescription className="text-xs">12-month inventory value & cost</CardDescription>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-primary" />Value</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-amber-400" />Cost</span>
            </div>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={charts.valueTrend} margin={{ top: 5, right: 5, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="anaValGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="oklch(0.62 0.15 162)" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="oklch(0.62 0.15 162)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="anaCostGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="oklch(0.75 0.16 80)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="oklch(0.75 0.16 80)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0 0 / 0.5)" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} tickFormatter={(v) => v >= 10000000 ? `₹${(v / 10000000).toFixed(0)}Cr` : `₹${(v / 100000).toFixed(0)}L`} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.9 0 0)", fontSize: 12 }} formatter={(v: number) => formatCurrency(v, "INR", true)} />
                <Area type="monotone" dataKey="value" stroke="oklch(0.62 0.15 162)" strokeWidth={2.5} fill="url(#anaValGrad)" name="Inventory Value" />
                <Area type="monotone" dataKey="cost" stroke="oklch(0.75 0.16 80)" strokeWidth={2} fill="url(#anaCostGrad)" name="Cost" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <PieIcon className="h-4 w-4 text-primary" /> ABC Analysis
            </CardTitle>
            <CardDescription className="text-xs">Pareto value classification</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={charts.abcAnalysis} dataKey="value" nameKey="class" cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={3} stroke="none" label={(e) => `${e.class}`}>
                  {charts.abcAnalysis.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.9 0 0)", fontSize: 12 }} formatter={(v: number) => formatCurrency(v, "INR", true)} />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-2 space-y-1.5">
              {charts.abcAnalysis.map((a, i) => (
                <div key={a.class} className="flex items-center gap-2 text-xs">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: PIE_COLORS[i] }} />
                  <span className="text-muted-foreground">Class {a.class} — {a.class === "A" ? "High value" : a.class === "B" ? "Medium" : "Low value"}</span>
                  <span className="ml-auto font-medium">{a.count} items</span>
                  <span className="text-muted-foreground tabular-nums w-16 text-right">{formatCurrency(a.value, "INR", true)}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Row 2: FSN + Aging */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-2 flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <Boxes className="h-4 w-4 text-primary" /> FSN Analysis
              </CardTitle>
              <CardDescription className="text-xs">Fast / Slow / Non-moving classification</CardDescription>
            </div>
            <StatusBadge tone="brand" size="sm">By movement</StatusBadge>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={charts.fsnAnalysis} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0 0 / 0.5)" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="class" tick={{ fontSize: 11 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} width={90} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.9 0 0)", fontSize: 12 }} />
                <Bar dataKey="count" radius={[0, 6, 6, 0]}>
                  {charts.fsnAnalysis.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" /> Inventory Aging
            </CardTitle>
            <CardDescription className="text-xs">Stock value by age bucket</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={charts.aging} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0 0 / 0.5)" vertical={false} />
                <XAxis dataKey="range" tick={{ fontSize: 10 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} tickFormatter={(v) => v >= 10000000 ? `₹${(v / 10000000).toFixed(0)}Cr` : `₹${(v / 100000).toFixed(0)}L`} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.9 0 0)", fontSize: 12 }} formatter={(v: number) => formatCurrency(v, "INR", true)} />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {charts.aging.map((_, i) => <Cell key={i} fill={AGING_COLORS[i]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <div className="mt-2 grid grid-cols-4 gap-2">
              {charts.aging.map((a, i) => (
                <div key={a.range} className="rounded-lg bg-muted/40 p-2">
                  <div className="flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: AGING_COLORS[i] }} />
                    <span className="text-[9px] text-muted-foreground">{a.range}</span>
                  </div>
                  <p className="text-xs font-bold tabular-nums mt-0.5">{formatCurrency(a.value, "INR", true)}</p>
                  <p className="text-[10px] text-muted-foreground">{a.count} items</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Row 3: Warehouse Comparison + Supplier Performance */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <WHIcon className="h-4 w-4 text-primary" /> Warehouse Comparison
            </CardTitle>
            <CardDescription className="text-xs">Capacity utilization by warehouse</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={charts.warehouseUtil} layout="vertical" margin={{ top: 5, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0 0 / 0.5)" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} unit="%" />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} width={70} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.9 0 0)", fontSize: 12 }} formatter={(v: number) => `${v}% utilized`} />
                <Bar dataKey="utilized" radius={[0, 6, 6, 0]} barSize={18}>
                  {charts.warehouseUtil.map((w, i) => (
                    <Cell key={i} fill={w.utilized > 90 ? "oklch(0.65 0.22 20)" : w.utilized > 80 ? "oklch(0.75 0.16 80)" : "oklch(0.62 0.15 162)"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2 flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <Gauge className="h-4 w-4 text-primary" /> Supplier Performance
              </CardTitle>
              <CardDescription className="text-xs">On-time delivery vs quality rate (%)</CardDescription>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-primary" />On-time</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-amber-400" />Quality</span>
            </div>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <RadarChart data={charts.supplierPerf} outerRadius={90}>
                <PolarGrid stroke="oklch(0.9 0 0 / 0.6)" />
                <PolarAngleAxis dataKey="name" tick={{ fontSize: 10 }} stroke="oklch(0.5 0 0)" />
                <Radar name="On-time %" dataKey="onTime" stroke="oklch(0.62 0.15 162)" fill="oklch(0.62 0.15 162)" fillOpacity={0.4} strokeWidth={2} />
                <Radar name="Quality %" dataKey="quality" stroke="oklch(0.75 0.16 80)" fill="oklch(0.75 0.16 80)" fillOpacity={0.3} strokeWidth={2} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.9 0 0)", fontSize: 12 }} />
              </RadarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Row 4: Purchase Trend + Category Analysis */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-2 flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <Truck className="h-4 w-4 text-primary" /> Purchase Trend
              </CardTitle>
              <CardDescription className="text-xs">PO count vs value (6 months)</CardDescription>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-primary" />Count</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-amber-400" />Value</span>
            </div>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <ComposedChart data={charts.purchaseTrend} margin={{ top: 5, right: 5, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0 0 / 0.5)" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} />
                <YAxis yAxisId="left" tick={{ fontSize: 11 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} tickFormatter={(v) => v >= 10000000 ? `₹${(v / 10000000).toFixed(0)}Cr` : `₹${(v / 100000).toFixed(0)}L`} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.9 0 0)", fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar yAxisId="left" dataKey="count" fill="oklch(0.62 0.15 162)" name="PO Count" radius={[6, 6, 0, 0]} barSize={22} />
                <Line yAxisId="right" type="monotone" dataKey="value" stroke="oklch(0.75 0.16 80)" strokeWidth={2.5} dot={{ r: 4 }} name="PO Value" />
              </ComposedChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-primary" /> Category Analysis
            </CardTitle>
            <CardDescription className="text-xs">Product count by category</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={charts.categoryDist} margin={{ top: 5, right: 10, left: -15, bottom: 30 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0 0 / 0.5)" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 9 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} angle={-30} textAnchor="end" interval={0} />
                <YAxis tick={{ fontSize: 11 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.9 0 0)", fontSize: 12 }} />
                <Bar dataKey="value" radius={[6, 6, 0, 0]} barSize={26}>
                  {charts.categoryDist.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Row 5: Activity Heatmap + ROI card */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2 flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <Flame className="h-4 w-4 text-primary" /> Activity Heatmap
              </CardTitle>
              <CardDescription className="text-xs">Stock movement intensity · 7 days × 24 hours</CardDescription>
            </div>
            <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
              Less
              <div className="flex items-center gap-0.5">
                {[0.1, 0.3, 0.5, 0.7, 0.9].map((v) => (
                  <span key={v} className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: heatColor(v) }} />
                ))}
              </div>
              More
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              <div className="flex items-center pl-10">
                <div className="grid grid-cols-24 gap-0.5 flex-1" style={{ gridTemplateColumns: "repeat(24, minmax(0, 1fr))" }}>
                  {[0, 3, 6, 9, 12, 15, 18, 21].map(h => (
                    <div key={h} className="text-[8px] text-muted-foreground col-span-3 text-center">{h}h</div>
                  ))}
                </div>
              </div>
              {HEATMAP_DATA.map((row, di) => (
                <div key={di} className="flex items-center gap-1">
                  <div className="w-8 text-[9px] text-muted-foreground font-medium shrink-0">{HEATMAP_DAYS[di]}</div>
                  <div className="grid gap-0.5 flex-1" style={{ gridTemplateColumns: "repeat(24, minmax(0, 1fr))" }}>
                    {row.map((v, h) => (
                      <motion.div
                        key={h}
                        initial={{ opacity: 0, scale: 0.6 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: di * 0.04 + h * 0.005, duration: 0.2 }}
                        whileHover={{ scale: 1.4, zIndex: 10 }}
                        title={`${HEATMAP_DAYS[di]} ${h}:00 — ${Math.round(v * 100)}% activity`}
                        className="aspect-square rounded-sm cursor-pointer transition-transform"
                        style={{ backgroundColor: heatColor(v) }}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-3 pt-3 border-t flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-4">
                <div>
                  <span className="text-muted-foreground">Peak: </span>
                  <span className="font-semibold">Fri 14:00</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Avg/day: </span>
                  <span className="font-semibold">187 movements</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Total: </span>
                  <span className="font-semibold">{formatNumber(1312)}</span>
                </div>
              </div>
              <StatusBadge tone="success" size="sm" dot>+18% vs last week</StatusBadge>
            </div>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-amber-500/5 to-transparent" />
          <CardHeader className="relative pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" /> Inventory ROI
            </CardTitle>
            <CardDescription className="text-xs">Return on inventory investment</CardDescription>
          </CardHeader>
          <CardContent className="relative space-y-3">
            <div>
              <p className="text-4xl font-bold tabular-nums">{roi.toFixed(1)}<span className="text-xl text-muted-foreground">%</span></p>
              <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1 flex items-center gap-1">
                <TrendingUp className="h-3 w-3" /> +{roiChange}% vs last quarter
              </p>
            </div>
            <div className="space-y-2">
              <div className="rounded-lg bg-muted/40 p-2.5">
                <p className="text-[10px] uppercase text-muted-foreground">Profit Potential</p>
                <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">{formatCurrency(kpis.inventoryProfit, "INR", true)}</p>
              </div>
              <div className="rounded-lg bg-muted/40 p-2.5">
                <p className="text-[10px] uppercase text-muted-foreground">Holding Cost / Month</p>
                <p className="text-lg font-bold text-rose-600 dark:text-rose-400">{formatCurrency(kpis.avgHoldingCost, "INR", true)}</p>
              </div>
              <div className="rounded-lg bg-muted/40 p-2.5">
                <p className="text-[10px] uppercase text-muted-foreground">Net Annualized ROI</p>
                <p className="text-lg font-bold">{(roi * 1.2).toFixed(1)}%</p>
              </div>
            </div>
            <Button className="w-full" variant="outline" size="sm">
              View detailed ROI report
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
