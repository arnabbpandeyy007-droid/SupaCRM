"use client"

import * as React from "react"
import { motion } from "framer-motion"
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ComposedChart,
  Line, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts"
import {
  HeartHandshake, Users, ShieldCheck, AlertTriangle, Activity, DollarSign,
  TrendingUp, Star, Brain, ChevronRight, ArrowUpRight,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { StatCard } from "@/components/ui/stat-card"
import { StatusBadge } from "@/components/ui/status-badge"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  getCSKPIs, getCSCharts, getCSInsights, CUSTOMER_ACCOUNTS,
} from "@/lib/cs-data"
import { formatCurrency, healthTone } from "@/lib/format"
import { cn } from "@/lib/utils"
import {
  PIE_COLORS, AI_ICON_MAP, AI_TONE_MAP, RiskBadge, inrCompact,
  healthProgressClass, CHART_TOOLTIP_STYLE, AXIS_STROKE, GRID_STROKE,
  ChartSkeleton,
} from "./cs-shared"

export function CSDashboard({ onAskAI }: { onAskAI: () => void }) {
  const [loading, setLoading] = React.useState(true)
  React.useEffect(() => {
    const t = setTimeout(() => setLoading(false), 300)
    return () => clearTimeout(t)
  }, [])

  const kpis = getCSKPIs()
  const charts = getCSCharts()
  const insights = getCSInsights()

  // At-risk accounts — sorted by health asc
  const atRisk = React.useMemo(
    () => CUSTOMER_ACCOUNTS
      .filter(a => a.status === "At Risk" || a.renewalRisk === "High" || a.renewalRisk === "Critical")
      .sort((a, b) => a.healthScore - b.healthScore),
    [],
  )

  return (
    <div className="space-y-5">
      {/* Hero banner */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="relative overflow-hidden rounded-2xl gradient-brand p-5 text-white shadow-brand"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.25),transparent_55%)]" />
        <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-amber-400/20 blur-2xl" />
        <div className="absolute -bottom-12 -left-8 h-32 w-32 rounded-full bg-teal-300/15 blur-2xl" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-white/80">
              <HeartHandshake className="h-3.5 w-3.5" /> Customer Success Center
            </span>
            <h2 className="text-xl sm:text-2xl font-bold">Protect &amp; Grow Customer Revenue</h2>
            <p className="text-sm text-white/80 max-w-xl">
              <span className="font-semibold text-white">{formatCurrency(kpis.totalMRR, "INR", true)}</span> MRR ·
              <span className="font-semibold text-white"> {formatCurrency(kpis.totalARR, "INR", true)}</span> ARR ·
              <span className="font-semibold text-white"> {kpis.avgHealth}/100</span> avg health ·
              <span className="font-semibold text-white"> NPS {kpis.avgNPS}</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="rounded-xl bg-white/15 px-4 py-2 backdrop-blur-sm">
              <p className="text-[10px] uppercase tracking-wide text-white/70">Active</p>
              <p className="text-2xl font-bold tabular-nums">{kpis.active}</p>
            </div>
            <div className="rounded-xl bg-white/15 px-4 py-2 backdrop-blur-sm">
              <p className="text-[10px] uppercase tracking-wide text-white/70">At Risk</p>
              <p className="text-2xl font-bold tabular-nums text-amber-200">{kpis.atRisk}</p>
            </div>
            <div className="rounded-xl bg-white/15 px-4 py-2 backdrop-blur-sm">
              <p className="text-[10px] uppercase tracking-wide text-white/70">Churn Risk</p>
              <p className="text-2xl font-bold tabular-nums text-rose-200">{kpis.churnRisk}</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* KPI Row 1 — Account counts */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="Total Accounts" value={kpis.total} icon={Users} gradient="brand" subtitle="Across all segments" delay={0} />
        <StatCard title="Active Customers" value={kpis.active} icon={ShieldCheck} change={5.2} changeLabel="vs last quarter" gradient="teal" delay={0.05} />
        <StatCard title="At Risk" value={kpis.atRisk} icon={AlertTriangle} gradient="rose" subtitle="Need intervention" delay={0.1} />
        <StatCard title="Onboarding" value={kpis.onboarding} icon={Activity} gradient="info" subtitle="In progress" delay={0.15} />
      </div>

      {/* KPI Row 2 — Revenue & scores */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="Total MRR" value={formatCurrency(kpis.totalMRR, "INR", true)} icon={DollarSign} change={8.4} changeLabel="vs last month" gradient="brand" delay={0.2} />
        <StatCard title="Total ARR" value={formatCurrency(kpis.totalARR, "INR", true)} icon={TrendingUp} change={12.1} changeLabel="vs last year" gradient="violet" delay={0.25} />
        <StatCard title="Avg Health Score" value={`${kpis.avgHealth}/100`} icon={HeartHandshake} change={2.3} changeLabel="vs last month" gradient="teal" delay={0.3} />
        <StatCard title="Avg NPS" value={kpis.avgNPS} icon={Star} change={5.9} changeLabel="promoter uplift" gradient="amber" delay={0.35} />
      </div>

      {/* Charts Row 1 — adoption trend + health dist */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2 flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">Adoption &amp; Health Trend</CardTitle>
              <CardDescription className="text-xs">6-month average scores</CardDescription>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-primary" />Adoption</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-amber-400" />Health</span>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? <ChartSkeleton height={260} /> : (
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart data={charts.adoptionTrend} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
                  <defs>
                    <linearGradient id="adoptGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="oklch(0.62 0.15 162)" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="oklch(0.62 0.15 162)" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="healthGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="oklch(0.75 0.16 80)" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="oklch(0.75 0.16 80)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke={AXIS_STROKE} axisLine={false} tickLine={false} />
                  <YAxis domain={[40, 100]} tick={{ fontSize: 11 }} stroke={AXIS_STROKE} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                  <Area type="monotone" dataKey="adoption" stroke="oklch(0.62 0.15 162)" strokeWidth={2.5} fill="url(#adoptGrad)" name="Adoption" />
                  <Area type="monotone" dataKey="health" stroke="oklch(0.75 0.16 80)" strokeWidth={2.5} fill="url(#healthGrad)" name="Health" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Health Score Distribution</CardTitle>
            <CardDescription className="text-xs">Accounts by health band</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? <ChartSkeleton height={180} /> : (
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={charts.healthDist} dataKey="count" nameKey="range" cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} stroke="none">
                    {charts.healthDist.map((d, i) => <Cell key={i} fill={d.color} />)}
                  </Pie>
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                </PieChart>
              </ResponsiveContainer>
            )}
            <div className="mt-2 grid grid-cols-2 gap-1">
              {charts.healthDist.map((d) => (
                <div key={d.range} className="flex items-center gap-1.5 text-[10px]">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: d.color }} />
                  <span className="text-muted-foreground">{d.range}</span>
                  <span className="ml-auto font-semibold tabular-nums">{d.count}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 — feature adoption + segment dist + renewal timeline */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Feature Adoption</CardTitle>
            <CardDescription className="text-xs">% of accounts using each feature</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? <ChartSkeleton height={220} /> : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={charts.featureAdoption} layout="vertical" margin={{ top: 0, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} horizontal={false} />
                  <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 10 }} stroke={AXIS_STROKE} axisLine={false} tickLine={false} unit="%" />
                  <YAxis type="category" dataKey="feature" tick={{ fontSize: 10 }} stroke={AXIS_STROKE} axisLine={false} tickLine={false} width={70} />
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} formatter={(v: number) => `${v}%`} />
                  <Bar dataKey="adoption" radius={[0, 4, 4, 0]} barSize={14}>
                    {charts.featureAdoption.map((d, i) => {
                      const color = d.adoption >= 75 ? "oklch(0.62 0.15 162)" : d.adoption >= 50 ? "oklch(0.75 0.16 80)" : "oklch(0.72 0.21 350)"
                      return <Cell key={i} fill={color} />
                    })}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Segment Distribution</CardTitle>
            <CardDescription className="text-xs">Accounts by segment</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? <ChartSkeleton height={180} /> : (
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={charts.segmentDist} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={2} stroke="none">
                    {charts.segmentDist.map((d, i) => <Cell key={i} fill={d.color} />)}
                  </Pie>
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                </PieChart>
              </ResponsiveContainer>
            )}
            <div className="mt-2 space-y-1">
              {charts.segmentDist.map((d) => (
                <div key={d.name} className="flex items-center gap-2 text-xs">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: d.color }} />
                  <span className="text-muted-foreground">{d.name}</span>
                  <span className="ml-auto font-semibold tabular-nums">{d.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Renewal Timeline</CardTitle>
            <CardDescription className="text-xs">Renewals &amp; value by month</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? <ChartSkeleton height={220} /> : (
              <ResponsiveContainer width="100%" height={220}>
                <ComposedChart data={charts.renewalTimeline} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 10 }} stroke={AXIS_STROKE} axisLine={false} tickLine={false} />
                  <YAxis yAxisId="l" tick={{ fontSize: 10 }} stroke={AXIS_STROKE} axisLine={false} tickLine={false} />
                  <YAxis yAxisId="r" orientation="right" tick={{ fontSize: 10 }} stroke={AXIS_STROKE} axisLine={false} tickLine={false}
                    tickFormatter={(v) => v >= 100000 ? `₹${(v / 100000).toFixed(0)}L` : `₹${v}`} />
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE}
                    formatter={(v: number, n: string) => n === "value" ? formatCurrency(v, "INR", true) : v} />
                  <Bar yAxisId="l" dataKey="renewals" fill="oklch(0.7 0.17 195)" name="Renewals" radius={[4, 4, 0, 0]} barSize={18} />
                  <Line yAxisId="r" type="monotone" dataKey="value" stroke="oklch(0.75 0.16 80)" strokeWidth={2.5} dot={{ r: 3 }} name="Value" />
                </ComposedChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* At-Risk Accounts + AI Insights */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader className="pb-2 flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">At-Risk Accounts</CardTitle>
              <CardDescription className="text-xs">{atRisk.length} need attention</CardDescription>
            </div>
            <AlertTriangle className="h-4 w-4 text-rose-500" />
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[340px] px-4">
              <div className="space-y-2 py-2">
                {atRisk.map(a => (
                  <div key={a.id} className="rounded-xl border border-border/50 bg-muted/20 p-3 hover:border-primary/40 hover:bg-primary/5 transition-colors">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate">{a.name}</p>
                        <p className="text-[10px] text-muted-foreground">{a.industry} · {a.segment}</p>
                      </div>
                      <RiskBadge risk={a.renewalRisk} />
                    </div>
                    <div className="mt-2 flex items-center gap-2">
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-0.5">
                          <span className="text-[10px] text-muted-foreground">Health</span>
                          <span className="text-[10px] font-semibold tabular-nums">{a.healthScore}</span>
                        </div>
                        <Progress value={a.healthScore} className={cn("h-1.5", healthProgressClass(a.healthScore))} />
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-[10px] text-muted-foreground">MRR</p>
                        <p className="text-xs font-bold tabular-nums">{inrCompact(a.mrr)}</p>
                      </div>
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="text-[10px] text-muted-foreground">NPS {a.npsScore} · {a.csOwner}</span>
                      <Button size="sm" variant="ghost" className="h-7 px-2 text-[11px] text-primary hover:text-primary">
                        Act <ChevronRight className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* AI Insights */}
        <Card className="lg:col-span-2 relative overflow-hidden border-primary/30">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-amber-500/5 to-transparent" />
          <CardHeader className="relative pb-2 flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg gradient-brand"><Brain className="h-4 w-4 text-white" /></span>
                AI Customer Intelligence
                <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-300 border-0 text-[9px]">GPT-5.5</Badge>
              </CardTitle>
              <CardDescription className="text-xs">Predictive churn signals &amp; growth opportunities</CardDescription>
            </div>
            <Button size="sm" variant="outline" className="gap-1.5 h-7 text-xs" onClick={onAskAI}>
              <Brain className="h-3.5 w-3.5" /> Ask AI
            </Button>
          </CardHeader>
          <CardContent className="relative">
            {loading ? (
              <div className="grid gap-3 md:grid-cols-2">{Array.from({ length: 6 }).map((_, i) => <ChartSkeleton key={i} height={90} />)}</div>
            ) : (
              <div className="grid gap-3 md:grid-cols-2">
                {insights.map((ins, i) => {
                  const Icon = AI_ICON_MAP[ins.icon] || Brain
                  return (
                    <motion.div
                      key={ins.title}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className={cn("rounded-xl border p-3", AI_TONE_MAP[ins.tone])}
                    >
                      <div className="flex items-center gap-2 mb-1.5">
                        <Icon className="h-4 w-4 shrink-0" />
                        <p className="text-xs font-semibold leading-tight">{ins.title}</p>
                      </div>
                      <p className="text-[11px] text-muted-foreground leading-relaxed mb-2">{ins.desc}</p>
                      <button className="text-[11px] font-medium text-primary hover:underline flex items-center gap-0.5">
                        {ins.action} <ArrowUpRight className="h-3 w-3" />
                      </button>
                    </motion.div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
