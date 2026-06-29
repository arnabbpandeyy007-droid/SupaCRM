"use client"

import * as React from "react"
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis, Legend,
} from "recharts"
import {
  FolderOpen, Trophy, Target, Clock, TrendingUp, Flame, MapPin, Package,
  Building2, Layers, Activity, ArrowUpRight,
} from "lucide-react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { StatCard } from "@/components/ui/stat-card"
import { StatusBadge } from "@/components/ui/status-badge"
import { Progress } from "@/components/ui/progress"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { getExecutiveKPIs, getSalesAnalytics } from "@/lib/bi-data"
import { formatCurrency, initials, colorFromString } from "@/lib/format"
import { cn } from "@/lib/utils"
import {
  PIE_COLORS, CHART_COLORS, GRID_STROKE, AXIS_STROKE, TOOLTIP_STYLE,
  inrTickFormatter, inrTooltipFormatter, heatColor, ChartCard,
} from "./shared"

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
const FUNNEL_GRADIENTS = [
  "from-emerald-500 to-teal-500",
  "from-teal-500 to-cyan-500",
  "from-amber-500 to-orange-500",
  "from-violet-500 to-fuchsia-500",
  "from-rose-500 to-pink-500",
]

export function SalesAnalytics() {
  const kpis = getExecutiveKPIs()
  const s = getSalesAnalytics()

  return (
    <div className="space-y-5">
      {/* 4 KPI cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="Open Deals" value={kpis.openDeals} icon={FolderOpen} change={8.2} changeLabel="vs last month" gradient="brand" delay={0} />
        <StatCard title="Won Deals" value={kpis.wonDeals} icon={Trophy} change={12.5} changeLabel={`${kpis.winRate}% win rate`} gradient="amber" delay={0.05} />
        <StatCard title="Win Rate" value={`${kpis.winRate}%`} icon={Target} change={3.1} changeLabel="vs team avg" gradient="violet" delay={0.1} />
        <StatCard title="Avg Sales Cycle" value={`${kpis.avgSalesCycle}d`} icon={Clock} change={-6.4} changeLabel="faster vs Q3" gradient="teal" delay={0.15} />
      </div>

      {/* Sales Funnel + Leaderboard */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Sales Funnel */}
        <ChartCard title="Sales Funnel" description="Pipeline conversion by stage">
          <div className="space-y-2.5 py-1">
            {s.funnel.map((f, i) => {
              const widthPct = (f.count / s.funnel[0].count) * 100
              const prevCount = i === 0 ? f.count : s.funnel[i - 1].count
              const stepConv = i === 0 ? 100 : (f.count / prevCount) * 100
              return (
                <motion.div
                  key={f.stage}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className="space-y-1"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium">{f.stage}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-muted-foreground tabular-nums">{f.count} deals</span>
                      <span className="font-semibold tabular-nums">{formatCurrency(f.value, "INR", true)}</span>
                      <span className="text-muted-foreground tabular-nums w-12 text-right">{f.conversion}%</span>
                    </div>
                  </div>
                  <div className="relative h-9 overflow-hidden rounded-lg bg-muted/40">
                    <div
                      className={cn("h-full rounded-lg bg-gradient-to-r flex items-center justify-end pr-2 transition-all duration-500", FUNNEL_GRADIENTS[i])}
                      style={{ width: `${widthPct}%` }}
                    >
                      <span className="text-[10px] font-semibold text-white">{stepConv.toFixed(0)}% step</span>
                    </div>
                  </div>
                </motion.div>
              )
            })}
            <div className="mt-2 pt-2 border-t flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Overall conversion</span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400">
                {((s.funnel[s.funnel.length - 1].count / s.funnel[0].count) * 100).toFixed(1)}%
              </span>
            </div>
          </div>
        </ChartCard>

        {/* Salesperson Leaderboard */}
        <ChartCard title="Salesperson Leaderboard" description="Revenue vs target attainment">
          <div className="space-y-2.5 py-1">
            {s.leaderboard.map((m, i) => (
              <motion.div
                key={m.name}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="rounded-xl border border-border/40 p-3 hover:bg-muted/30 transition-colors"
              >
                <div className="flex items-center gap-2.5 mb-2">
                  <span className={cn(
                    "flex h-6 w-6 items-center justify-center rounded-md text-[11px] font-bold",
                    i === 0 ? "bg-amber-500/20 text-amber-600 dark:text-amber-400" :
                    i === 1 ? "bg-slate-400/20 text-slate-600 dark:text-slate-300" :
                    i === 2 ? "bg-orange-600/15 text-orange-700 dark:text-orange-300" :
                    "bg-muted text-muted-foreground"
                  )}>
                    {i + 1}
                  </span>
                  <Avatar className="h-7 w-7">
                    <AvatarFallback className={cn("text-[10px] font-semibold", colorFromString(m.name))}>{initials(m.name)}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium truncate">{m.name}</p>
                    <p className="text-[10px] text-muted-foreground">{m.deals} deals · target {formatCurrency(m.target, "INR", true)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold tabular-nums">{formatCurrency(m.revenue, "INR", true)}</p>
                    <p className={cn("text-[10px] font-medium tabular-nums", m.attainment >= 100 ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400")}>
                      {m.attainment}% attainment
                    </p>
                  </div>
                </div>
                <Progress value={Math.min(m.attainment, 100)} className="h-1.5" />
              </motion.div>
            ))}
          </div>
        </ChartCard>
      </div>

      {/* Deal Stage + Revenue by Product + Revenue by Industry */}
      <div className="grid gap-4 lg:grid-cols-3">
        <ChartCard title="Deal Stage Analysis" description="Open deals by stage">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={s.dealStages} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
              <XAxis dataKey="stage" tick={{ fontSize: 10 }} stroke={AXIS_STROKE} axisLine={false} tickLine={false} interval={0} angle={-15} textAnchor="end" height={50} />
              <YAxis tick={{ fontSize: 11 }} stroke={AXIS_STROKE} axisLine={false} tickLine={false} tickFormatter={inrTickFormatter} />
              <Tooltip contentStyle={TOOLTIP_STYLE} formatter={inrTooltipFormatter} />
              <Bar dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={56} name="Value">
                {s.dealStages.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Revenue by Product" description="Top revenue generators">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart layout="vertical" data={s.revenueByProduct} margin={{ top: 5, right: 10, left: 10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 10 }} stroke={AXIS_STROKE} axisLine={false} tickLine={false} tickFormatter={inrTickFormatter} />
              <YAxis type="category" dataKey="product" tick={{ fontSize: 10 }} stroke={AXIS_STROKE} axisLine={false} tickLine={false} width={80} />
              <Tooltip contentStyle={TOOLTIP_STYLE} formatter={inrTooltipFormatter} />
              <Bar dataKey="revenue" radius={[0, 6, 6, 0]} maxBarSize={22}>
                {s.revenueByProduct.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Revenue by Industry" description="Vertical distribution">
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={s.revenueByIndustry} dataKey="revenue" nameKey="industry" cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={2} stroke="none">
                {s.revenueByIndustry.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={TOOLTIP_STYLE} formatter={inrTooltipFormatter} />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-1 grid grid-cols-2 gap-x-2 gap-y-1">
            {s.revenueByIndustry.slice(0, 6).map((d, i) => (
              <div key={d.industry} className="flex items-center gap-1.5 text-[10px]">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                <span className="text-muted-foreground truncate">{d.industry}</span>
                <span className="ml-auto font-medium tabular-nums">{formatCurrency(d.revenue, "INR", true)}</span>
              </div>
            ))}
          </div>
        </ChartCard>
      </div>

      {/* Revenue by Region + Deal Aging */}
      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard
          title="Revenue by Region"
          description="Geographic revenue distribution"
          action={<MapPin className="h-4 w-4 text-muted-foreground" />}
        >
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={s.revenueByRegion} margin={{ top: 5, right: 5, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
              <XAxis dataKey="region" tick={{ fontSize: 10 }} stroke={AXIS_STROKE} axisLine={false} tickLine={false} interval={0} angle={-15} textAnchor="end" height={55} />
              <YAxis tick={{ fontSize: 11 }} stroke={AXIS_STROKE} axisLine={false} tickLine={false} tickFormatter={inrTickFormatter} />
              <Tooltip contentStyle={TOOLTIP_STYLE} formatter={inrTooltipFormatter} />
              <Bar dataKey="revenue" fill={CHART_COLORS.teal} radius={[6, 6, 0, 0]} maxBarSize={48} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Deal Aging"
          description="Open deals by age"
          action={<Clock className="h-4 w-4 text-muted-foreground" />}
        >
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={s.dealAging} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
              <XAxis dataKey="range" tick={{ fontSize: 10 }} stroke={AXIS_STROKE} axisLine={false} tickLine={false} interval={0} angle={-15} textAnchor="end" height={55} />
              <YAxis yAxisId="left" tick={{ fontSize: 11 }} stroke={AXIS_STROKE} axisLine={false} tickLine={false} />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} stroke={AXIS_STROKE} axisLine={false} tickLine={false} tickFormatter={inrTickFormatter} />
              <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v: number, n: string) => n === "value" ? inrTooltipFormatter(v) : `${v} deals`} />
              <Bar yAxisId="left" dataKey="count" name="count" radius={[6, 6, 0, 0]} maxBarSize={36}>
                {s.dealAging.map((_, i) => <Cell key={i} fill={i >= 3 ? CHART_COLORS.coral : CHART_COLORS.amber} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Sales Velocity */}
      <ChartCard
        title="Sales Velocity Trend"
        description="Revenue velocity per week (12 months)"
        action={
          <div className="flex items-center gap-2 text-xs">
            <TrendingUp className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">+82% YoY</span>
          </div>
        }
      >
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={s.salesVelocity} margin={{ top: 5, right: 10, left: -5, bottom: 0 }}>
            <defs>
              <linearGradient id="velGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={CHART_COLORS.violet} stopOpacity={0.4} />
                <stop offset="95%" stopColor={CHART_COLORS.violet} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
            <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke={AXIS_STROKE} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11 }} stroke={AXIS_STROKE} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}K`} />
            <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v: number) => [formatCurrency(v, "INR", true), "Velocity"]} />
            <Area type="monotone" dataKey="velocity" stroke={CHART_COLORS.violet} strokeWidth={2.5} fill="url(#velGrad)" />
          </AreaChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* Sales Heatmap 7×24 */}
      <ChartCard
        title="Sales Activity Heatmap"
        description="Deal creation intensity by day & hour"
        action={<Flame className="h-4 w-4 text-amber-500" />}
      >
        <div className="space-y-1.5">
          {/* Hour labels */}
          <div className="flex items-center gap-1 pl-10">
            {Array.from({ length: 24 }).map((_, h) => (
              <div key={h} className="flex-1 text-center text-[8px] text-muted-foreground tabular-nums">
                {h % 3 === 0 ? h.toString().padStart(2, "0") : ""}
              </div>
            ))}
          </div>
          {/* Day rows */}
          {DAYS.map((day, d) => (
            <div key={day} className="flex items-center gap-1">
              <div className="w-9 text-[10px] font-medium text-muted-foreground">{day}</div>
              <div className="flex-1 flex gap-1">
                {s.salesHeatmap[d].map((val, h) => (
                  <motion.div
                    key={h}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: d * 0.02 + h * 0.005 }}
                    whileHover={{ scale: 1.2 }}
                    className="flex-1 aspect-square rounded-sm transition-all cursor-pointer"
                    style={{ backgroundColor: heatColor(val) }}
                    title={`${day} ${h.toString().padStart(2, "0")}:00 — ${val}% activity`}
                  />
                ))}
              </div>
            </div>
          ))}
          {/* Legend */}
          <div className="flex items-center justify-end gap-2 pt-2 text-[10px] text-muted-foreground">
            <span>Less</span>
            <div className="flex gap-0.5">
              {[10, 30, 50, 70, 90].map((v) => (
                <div key={v} className="h-3 w-3 rounded-sm" style={{ backgroundColor: heatColor(v) }} />
              ))}
            </div>
            <span>More</span>
          </div>
          <div className="flex items-center gap-4 pt-1 text-xs">
            <span className="text-muted-foreground">Peak window:</span>
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">Wed 14:00–16:00</span>
            <span className="text-muted-foreground ml-auto">Avg activity:</span>
            <span className="font-semibold tabular-nums">
              {Math.round(s.salesHeatmap.flat().reduce((a, b) => a + b, 0) / (7 * 24))}%
            </span>
          </div>
        </div>
      </ChartCard>
    </div>
  )
}
