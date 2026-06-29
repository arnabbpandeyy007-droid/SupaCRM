"use client"

import * as React from "react"
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts"
import {
  DollarSign, CalendarDays, TrendingUp, PiggyBank, Target, Trophy,
  Hash, Percent, HeartHandshake, Repeat, Smile, Users, Activity,
  ArrowUpRight, ShieldCheck,
} from "lucide-react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { StatCard } from "@/components/ui/stat-card"
import { StatusBadge } from "@/components/ui/status-badge"
import { getExecutiveKPIs, getRevenueTrends, getAIInsights, getSalesAnalytics } from "@/lib/bi-data"
import { formatCurrency, formatPercent } from "@/lib/format"
import { cn } from "@/lib/utils"
import {
  PIE_COLORS, CHART_COLORS, GRID_STROKE, AXIS_STROKE, TOOLTIP_STYLE,
  inrTickFormatter, inrTooltipFormatter, ChartCard,
} from "./shared"

export function ExecutiveDashboard() {
  const kpis = getExecutiveKPIs()
  const rev = getRevenueTrends()
  const ai = getAIInsights()
  const sales = getSalesAnalytics()

  return (
    <div className="space-y-5">
      {/* Hero gradient-brand banner with Business Health Score */}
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
            <span className="text-xs font-semibold uppercase tracking-wider text-white/80">
              Enterprise Command Center · FY 2024
            </span>
            <h2 className="text-xl sm:text-2xl font-bold">Executive Business Overview</h2>
            <p className="text-sm text-white/90 max-w-2xl">
              <span className="font-semibold text-white">{formatCurrency(kpis.totalRevenue, "INR", true)}</span> annual revenue ·
              <span className="font-semibold text-white"> +{kpis.salesGrowth}% YoY</span> ·
              <span className="font-semibold text-white"> {kpis.wonDeals} deals won</span> at
              <span className="font-semibold text-white"> {kpis.winRate}% win rate</span> ·
              <span className="font-semibold text-white"> {formatCurrency(kpis.pipelineValue, "INR", true)} active pipeline</span>
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-semibold backdrop-blur-sm">
                MRR {formatCurrency(kpis.mrr, "INR", true)}
              </span>
              <span className="rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-semibold backdrop-blur-sm">
                ARR {formatCurrency(kpis.arr, "INR", true)}
              </span>
              <span className="rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-semibold backdrop-blur-sm">
                NPS {kpis.nps}
              </span>
              <span className="rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-semibold backdrop-blur-sm">
                CSAT {kpis.csatScore}/5
              </span>
            </div>
          </div>
          {/* Business Health Score gauge */}
          <div className="flex items-center gap-4">
            <div className="relative h-28 w-28 shrink-0">
              <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
                <circle cx="60" cy="60" r="50" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="10" />
                <circle
                  cx="60" cy="60" r="50" fill="none" stroke="white" strokeWidth="10" strokeLinecap="round"
                  strokeDasharray={`${(ai.healthScore / 100) * 314} 314`}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold leading-none">{ai.healthScore}</span>
                <span className="text-[9px] uppercase tracking-wider text-white/80">/ 100</span>
              </div>
            </div>
            <div className="hidden sm:block space-y-0.5">
              <p className="text-[10px] uppercase tracking-wide text-white/70">Business</p>
              <p className="text-sm font-bold">Health Score</p>
              <StatusBadge tone="success" size="sm" className="bg-white/20 text-white border-white/30">
                <ShieldCheck className="h-3 w-3 mr-0.5" /> Strong
              </StatusBadge>
            </div>
          </div>
        </div>
      </motion.div>

      {/* 12 KPI cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="Total Revenue" value={formatCurrency(kpis.totalRevenue, "INR", true)} icon={DollarSign} change={kpis.salesGrowth} changeLabel="YoY growth" gradient="brand" delay={0} />
        <StatCard title="Monthly Revenue" value={formatCurrency(kpis.monthlyRevenue, "INR", true)} icon={CalendarDays} change={4.2} changeLabel="vs last month" gradient="teal" delay={0.04} />
        <StatCard title="Sales Growth" value={`+${kpis.salesGrowth}%`} icon={TrendingUp} change={2.1} changeLabel="vs last quarter" gradient="amber" delay={0.08} />
        <StatCard title="Gross Profit" value={formatCurrency(kpis.grossProfit, "INR", true)} icon={PiggyBank} change={8.5} changeLabel="margin 61.1%" gradient="violet" delay={0.12} />
        <StatCard title="Pipeline Value" value={formatCurrency(kpis.pipelineValue, "INR", true)} icon={Target} change={6.8} changeLabel={`${kpis.openDeals} open deals`} gradient="info" delay={0.16} />
        <StatCard title="Win Rate" value={formatPercent(kpis.winRate, 0)} icon={Trophy} change={3.1} changeLabel={`${kpis.wonDeals}/${kpis.wonDeals + kpis.lostDeals} deals`} gradient="brand" delay={0.2} />
        <StatCard title="Avg Deal Size" value={formatCurrency(kpis.avgDealSize, "INR", true)} icon={Hash} change={5.4} changeLabel="vs last quarter" gradient="teal" delay={0.24} />
        <StatCard title="Lead Conversion" value={`${kpis.leadConversionRate}%`} icon={Percent} change={1.2} changeLabel="leads → won" gradient="amber" delay={0.28} />
        <StatCard title="Customer LTV" value={formatCurrency(kpis.clv, "INR", true)} icon={HeartHandshake} change={9.1} changeLabel="vs last year" gradient="violet" delay={0.32} />
        <StatCard title="MRR" value={formatCurrency(kpis.mrr, "INR", true)} icon={Repeat} change={5.7} changeLabel="monthly recurring" gradient="info" delay={0.36} />
        <StatCard title="NPS Score" value={kpis.nps} icon={Smile} change={4} changeLabel="customer advocacy" gradient="brand" delay={0.4} />
        <StatCard title="Active Customers" value={kpis.activeCustomers} icon={Users} change={5.4} changeLabel={`${kpis.newCustomers} new`} gradient="teal" delay={0.44} />
      </div>

      {/* Charts row 1: Revenue vs Target + Win/Loss donut */}
      <div className="grid gap-4 lg:grid-cols-3">
        <ChartCard
          title="Revenue vs Target"
          description="12-month actual vs target"
          className="lg:col-span-2"
          action={
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: CHART_COLORS.emerald }} />Revenue</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: CHART_COLORS.amber }} />Target</span>
            </div>
          }
        >
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={rev.monthly} margin={{ top: 5, right: 5, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="execRevGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={CHART_COLORS.emerald} stopOpacity={0.4} />
                  <stop offset="95%" stopColor={CHART_COLORS.emerald} stopOpacity={0} />
                </linearGradient>
                <linearGradient id="execTgtGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={CHART_COLORS.amber} stopOpacity={0.25} />
                  <stop offset="95%" stopColor={CHART_COLORS.amber} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke={AXIS_STROKE} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11 }} stroke={AXIS_STROKE} axisLine={false} tickLine={false} tickFormatter={inrTickFormatter} />
              <Tooltip contentStyle={TOOLTIP_STYLE} formatter={inrTooltipFormatter} />
              <Area type="monotone" dataKey="target" stroke={CHART_COLORS.amber} strokeWidth={2} strokeDasharray="5 5" fill="url(#execTgtGrad)" name="Target" />
              <Area type="monotone" dataKey="revenue" stroke={CHART_COLORS.emerald} strokeWidth={2.5} fill="url(#execRevGrad)" name="Revenue" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Win / Loss / Open" description="Deal outcome distribution">
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={sales.winLoss} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={48} outerRadius={72} paddingAngle={3} stroke="none">
                {sales.winLoss.map((d, i) => <Cell key={i} fill={d.color} />)}
              </Pie>
              <Tooltip contentStyle={TOOLTIP_STYLE} />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-2 space-y-1.5">
            {sales.winLoss.map((w) => (
              <div key={w.name} className="flex items-center gap-2 text-xs">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: w.color }} />
                <span className="text-muted-foreground">{w.name}</span>
                <span className="ml-auto font-semibold tabular-nums">{w.value}</span>
                <span className="text-muted-foreground tabular-nums w-10 text-right">
                  {((w.value / sales.winLoss.reduce((s, x) => s + x.value, 0)) * 100).toFixed(0)}%
                </span>
              </div>
            ))}
          </div>
        </ChartCard>
      </div>

      {/* Charts row 2: Quarterly + Yearly trend */}
      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard
          title="Quarterly Performance"
          description="Revenue & deal count by quarter"
          action={
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: CHART_COLORS.violet }} />Revenue</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: CHART_COLORS.amber }} />Deals</span>
            </div>
          }
        >
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={rev.quarterly} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
              <XAxis dataKey="quarter" tick={{ fontSize: 11 }} stroke={AXIS_STROKE} axisLine={false} tickLine={false} />
              <YAxis yAxisId="left" tick={{ fontSize: 11 }} stroke={AXIS_STROKE} axisLine={false} tickLine={false} tickFormatter={inrTickFormatter} />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} stroke={AXIS_STROKE} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v: number, n: string) => n === "revenue" ? inrTooltipFormatter(v) : `${v} deals`} />
              <Bar yAxisId="left" dataKey="revenue" fill={CHART_COLORS.violet} name="revenue" radius={[6, 6, 0, 0]} maxBarSize={56} />
              <Bar yAxisId="right" dataKey="deals" fill={CHART_COLORS.amber} name="deals" radius={[6, 6, 0, 0]} maxBarSize={36} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Yearly Revenue Trend"
          description="5-year revenue trajectory"
          action={
            <span className="flex items-center gap-1.5 text-xs">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: CHART_COLORS.emerald }} />Revenue
            </span>
          }
        >
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={rev.yearly} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="execLineGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={CHART_COLORS.emerald} stopOpacity={0.3} />
                  <stop offset="100%" stopColor={CHART_COLORS.emerald} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
              <XAxis dataKey="year" tick={{ fontSize: 11 }} stroke={AXIS_STROKE} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11 }} stroke={AXIS_STROKE} axisLine={false} tickLine={false} tickFormatter={inrTickFormatter} />
              <Tooltip contentStyle={TOOLTIP_STYLE} formatter={inrTooltipFormatter} />
              <Line type="monotone" dataKey="revenue" stroke={CHART_COLORS.emerald} strokeWidth={3} dot={{ r: 5, fill: CHART_COLORS.emerald, strokeWidth: 0 }} activeDot={{ r: 7 }} name="Revenue" />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Key metrics summary grid */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <Activity className="h-4 w-4 text-primary" /> Key Metrics Summary
          </CardTitle>
          <CardDescription className="text-xs">Real-time business indicators</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <SummaryTile label="Net Profit" value={formatCurrency(kpis.netProfit, "INR", true)} tone="success" sub="34.7% margin" />
            <SummaryTile label="ARR" value={formatCurrency(kpis.arr, "INR", true)} tone="brand" sub="annualized" />
            <SummaryTile label="CAC" value={formatCurrency(kpis.cac, "INR", true)} tone="info" sub="acquisition cost" />
            <SummaryTile label="Churn Rate" value={`${kpis.churnRate}%`} tone="warning" sub="monthly" />
            <SummaryTile label="Avg Response" value={`${kpis.avgResponseTime}h`} tone="info" sub="support SLA" />
            <SummaryTile label="Outstanding" value={formatCurrency(kpis.outstandingPayments, "INR", true)} tone="danger" sub={`${kpis.openTickets} tickets`} />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function SummaryTile({ label, value, tone, sub }: { label: string; value: string; tone: "success" | "warning" | "danger" | "info" | "brand"; sub: string }) {
  const toneMap: Record<string, string> = {
    success: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    warning: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    danger: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
    info: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
    brand: "bg-primary/10 text-primary",
  }
  return (
    <div className={cn("rounded-xl border border-border/40 p-3", toneMap[tone])}>
      <p className="text-[10px] uppercase tracking-wide opacity-80">{label}</p>
      <p className="text-lg font-bold tabular-nums leading-tight mt-0.5">{value}</p>
      <p className="text-[10px] opacity-70 mt-0.5">{sub}</p>
    </div>
  )
}
