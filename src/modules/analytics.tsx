"use client"

import * as React from "react"
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis, Legend,
} from "recharts"
import {
  BarChart3, DollarSign, Percent, Clock, TrendingUp, Sparkles,
  ArrowRight, Target, Zap, AlertTriangle, Lightbulb,
} from "lucide-react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { StatCard } from "@/components/ui/stat-card"
import { StatusBadge } from "@/components/ui/status-badge"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ModuleContainer } from "@/components/crm/module-container"
import { PageHeader } from "@/components/ui/page-header"
import { useUIStore } from "@/lib/store"
import { formatCurrency, formatNumber, formatPercent } from "@/lib/format"
import { cn } from "@/lib/utils"

const PIE_COLORS = [
  "oklch(0.62 0.15 162)",
  "oklch(0.75 0.16 80)",
  "oklch(0.6 0.18 300)",
  "oklch(0.65 0.2 30)",
  "oklch(0.6 0.13 230)",
  "oklch(0.7 0.17 195)",
  "oklch(0.7 0.15 150)",
]

const FUNNEL_COLORS = [
  "from-emerald-500 to-teal-500",
  "from-teal-500 to-cyan-500",
  "from-amber-500 to-orange-500",
  "from-violet-500 to-fuchsia-500",
  "from-rose-500 to-pink-500",
]

interface AnalyticsData {
  range: string
  kpis: {
    totalRevenue: number
    conversionRate: number
    avgDealCycle: number
    customerGrowthPct: number
    totalLeads: number
    wonDeals: number
    totalDeals: number
    activeCustomers: number
    totalCustomers: number
    activeCampaigns: number
    openTickets: number
    totalOrders: number
  }
  revenueTrend: { label: string; revenue: number; target: number; deals: number; pipeline: number }[]
  funnel: { stage: string; count: number; value: number }[]
  dealsByStage: { stage: string; count: number; value: number }[]
  leadsBySource: { name: string; value: number }[]
  customerSegments: { name: string; value: number }[]
  customerGrowth: { label: string; total: number; new: number; churned: number }[]
  teamPerformance: { id: string; name: string; role: string; deals: number; wonDeals: number; revenue: number; quota: number; attainment: number }[]
  productSales: { id: string; name: string; category: string; units: number; revenue: number; share: number }[]
  campaignROI: { id: string; name: string; type: string; spent: number; revenue: number; roi: number; leads: number; conversions: number }[]
  heatmap: { day: string; hour: number; value: number }[]
  recommendations: { type: string; title: string; description: string; impact: string; action: string }[]
}

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
const HOURS = Array.from({ length: 24 }, (_, i) => i)

export function AnalyticsModule() {
  const [data, setData] = React.useState<AnalyticsData | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [range, setRange] = React.useState("365")

  React.useEffect(() => {
    setLoading(true)
    fetch(`/api/analytics?range=${range}`)
      .then((r) => r.json())
      .then((d) => setData(d))
      .finally(() => setLoading(false))
  }, [range])

  if (loading || !data) return <AnalyticsSkeleton />

  const { kpis } = data
  const maxFunnel = Math.max(...data.funnel.map((f) => f.count), 1)

  return (
    <ModuleContainer>
      <PageHeader
        title="Analytics"
        description="Deep-dive metrics across revenue, funnel, team & customers"
        icon={BarChart3}
        actions={
          <Select value={range} onValueChange={setRange}>
            <SelectTrigger className="h-9 w-[160px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="30">Last 30 days</SelectItem>
              <SelectItem value="90">Last 90 days</SelectItem>
              <SelectItem value="365">Last 12 months</SelectItem>
            </SelectContent>
          </Select>
        }
      />

      {/* KPI row */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="Total Revenue" value={formatCurrency(kpis.totalRevenue, "INR", true)} icon={DollarSign} change={12.5} changeLabel="vs prior period" gradient="brand" delay={0} />
        <StatCard title="Conversion Rate" value={formatPercent(kpis.conversionRate)} icon={Percent} change={2.4} changeLabel={`${kpis.wonDeals}/${kpis.totalDeals} deals`} gradient="amber" delay={0.05} />
        <StatCard title="Avg Deal Cycle" value={`${kpis.avgDealCycle} days`} icon={Clock} change={-8.1} changeLabel="3 days faster" gradient="violet" delay={0.1} />
        <StatCard title="Customer Growth" value={formatPercent(kpis.customerGrowthPct)} icon={TrendingUp} change={5.4} changeLabel={`${kpis.totalCustomers} total`} gradient="teal" delay={0.15} />
      </div>

      {/* Revenue trend */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <div>
            <CardTitle className="text-base">Revenue vs Target</CardTitle>
            <CardDescription className="text-xs">12-month performance trend</CardDescription>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-primary" />Revenue</span>
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-amber-400" />Target</span>
          </div>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={data.revenueTrend} margin={{ top: 5, right: 5, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="aRevGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="oklch(0.62 0.15 162)" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="oklch(0.62 0.15 162)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="aTgtGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="oklch(0.75 0.16 80)" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="oklch(0.75 0.16 80)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0 0 / 0.5)" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} tickFormatter={(v) => v >= 100000 ? `₹${(v/100000).toFixed(0)}L` : v >= 1000 ? `₹${(v/1000).toFixed(0)}K` : `₹${v}`} />
              <Tooltip
                contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.9 0 0)", fontSize: 12, boxShadow: "0 8px 24px -8px rgba(0,0,0,0.15)" }}
                formatter={(v: number) => formatCurrency(v)}
              />
              <Area type="monotone" dataKey="target" stroke="oklch(0.75 0.16 80)" strokeWidth={2} strokeDasharray="5 5" fill="url(#aTgtGrad)" />
              <Area type="monotone" dataKey="revenue" stroke="oklch(0.62 0.15 162)" strokeWidth={2.5} fill="url(#aRevGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Sales Funnel (custom) + Lead Sources */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Sales Funnel</CardTitle>
            <CardDescription className="text-xs">Lead-to-customer conversion across stages</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {data.funnel.map((stage, i) => {
              const pct = Math.round((stage.count / maxFunnel) * 100)
              const prev = i > 0 ? data.funnel[i - 1].count : stage.count
              const conversion = prev > 0 ? Math.round((stage.count / prev) * 100) : 100
              return (
                <div key={stage.stage} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium">{stage.stage}</span>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <span className="font-semibold text-foreground tabular-nums">{formatNumber(stage.count)}</span>
                      {i > 0 && (
                        <Badge variant="secondary" className="text-[10px] h-4 px-1.5">
                          {conversion}%
                        </Badge>
                      )}
                      {stage.value > 0 && <span>· {formatCurrency(stage.value, "INR", true)}</span>}
                    </div>
                  </div>
                  <div className="relative h-9 w-full rounded-lg bg-muted/40 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.6, delay: i * 0.08, ease: "easeOut" }}
                      className={cn("h-full rounded-lg bg-gradient-to-r", FUNNEL_COLORS[i % FUNNEL_COLORS.length])}
                    />
                    <div className="absolute inset-0 flex items-center px-3">
                      <span className="text-[11px] font-medium text-white/90 tabular-nums">{pct}% of top</span>
                    </div>
                  </div>
                </div>
              )
            })}
          </CardContent>
        </Card>

        {/* Lead Sources */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Lead Sources</CardTitle>
            <CardDescription className="text-xs">Distribution by acquisition channel</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={data.leadsBySource}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={70}
                  paddingAngle={2}
                  stroke="none"
                >
                  {data.leadsBySource.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.9 0 0)", fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              {data.leadsBySource.slice(0, 6).map((s, i) => (
                <div key={s.name} className="flex items-center gap-1.5 text-xs">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                  <span className="text-muted-foreground truncate">{s.name}</span>
                  <span className="ml-auto font-medium tabular-nums">{s.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Customer Segments + Deal Stage Distribution */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Customer Segments</CardTitle>
            <CardDescription className="text-xs">Distribution by segment tier</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center gap-4 sm:flex-row">
              <ResponsiveContainer width="100%" height={180} className="sm:max-w-[60%]">
                <PieChart>
                  <Pie
                    data={data.customerSegments}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={70}
                    paddingAngle={2}
                    stroke="none"
                  >
                    {data.customerSegments.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.9 0 0)", fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1 w-full space-y-1.5">
                {data.customerSegments.map((s, i) => {
                  const total = data.customerSegments.reduce((sum, x) => sum + x.value, 0) || 1
                  const pct = Math.round((s.value / total) * 100)
                  return (
                    <div key={s.name} className="flex items-center gap-2 text-xs">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                      <span className="font-medium">{s.name}</span>
                      <span className="ml-auto text-muted-foreground tabular-nums">{s.value} · {pct}%</span>
                    </div>
                  )
                })}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Deal Stage Distribution</CardTitle>
            <CardDescription className="text-xs">Open + closed deals by stage</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={data.dealsByStage} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0 0 / 0.5)" vertical={false} />
                <XAxis dataKey="stage" tick={{ fontSize: 10 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} interval={0} angle={-15} textAnchor="end" height={50} />
                <YAxis tick={{ fontSize: 11 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.9 0 0)", fontSize: 12 }}
                  formatter={(v: number, name: string) => (name === "value" ? formatCurrency(v) : v)}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={50}>
                  {data.dealsByStage.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Team Performance + Product Sales */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Team Performance</CardTitle>
            <CardDescription className="text-xs">Revenue by sales rep</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart
                layout="vertical"
                data={[...data.teamPerformance].sort((a, b) => b.revenue - a.revenue)}
                margin={{ top: 5, right: 10, left: 30, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0 0 / 0.5)" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} tickFormatter={(v) => v >= 100000 ? `₹${(v/100000).toFixed(0)}L` : v >= 1000 ? `₹${(v/1000).toFixed(0)}K` : `₹${v}`} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} width={80} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.9 0 0)", fontSize: 12 }}
                  formatter={(v: number) => formatCurrency(v)}
                />
                <Bar dataKey="revenue" radius={[0, 6, 6, 0]} maxBarSize={28}>
                  {data.teamPerformance.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-base">Top Products</CardTitle>
              <CardDescription className="text-xs">By revenue contribution</CardDescription>
            </div>
            <Badge variant="secondary" className="text-[10px]">{data.productSales.length} products</Badge>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {data.productSales.slice(0, 6).map((p, i) => (
              <div key={p.id} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded text-[10px] font-bold bg-muted text-muted-foreground">
                      {i + 1}
                    </span>
                    <span className="font-medium truncate">{p.name}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-semibold tabular-nums">{formatCurrency(p.revenue, "INR", true)}</span>
                    <span className="text-muted-foreground text-[10px]">{p.share}%</span>
                  </div>
                </div>
                <div className="h-1.5 w-full rounded-full bg-muted/50 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${p.share}%` }}
                    transition={{ duration: 0.5, delay: i * 0.05 }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Activity Heatmap */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <div>
            <CardTitle className="text-base">Activity Heatmap</CardTitle>
            <CardDescription className="text-xs">Engagement by day of week × hour</CardDescription>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
            <span>Less</span>
            <div className="flex items-center gap-0.5">
              {[0.15, 0.35, 0.55, 0.75, 0.95].map((o) => (
                <span key={o} className="h-3 w-3 rounded-sm bg-primary" style={{ opacity: o }} />
              ))}
            </div>
            <span>More</span>
          </div>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <div className="min-w-[640px]">
            {/* Hour labels */}
            <div className="flex pl-10 mb-1">
              {HOURS.map((h) => (
                <div key={h} className="flex-1 text-center text-[9px] text-muted-foreground tabular-nums">
                  {h % 3 === 0 ? `${h}` : ""}
                </div>
              ))}
            </div>
            {/* Day rows */}
            {DAYS.map((day) => {
              const cells = HOURS.map((h) => data.heatmap.find((c) => c.day === day && c.hour === h))
              return (
                <div key={day} className="flex items-center gap-1 mb-1">
                  <div className="w-9 text-[10px] font-medium text-muted-foreground">{day}</div>
                  <div className="flex flex-1 gap-0.5">
                    {cells.map((c, h) => {
                      const v = c?.value || 0
                      const opacity = v === 0 ? 0.08 : 0.15 + (v / 100) * 0.85
                      return (
                        <div
                          key={h}
                          title={`${day} ${h}:00 — ${v} activities`}
                          className="h-5 flex-1 rounded-sm bg-primary transition-transform hover:scale-125 hover:ring-1 hover:ring-primary cursor-pointer"
                          style={{ opacity }}
                        />
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Campaign ROI */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Campaign ROI</CardTitle>
          <CardDescription className="text-xs">Top campaigns by return on investment</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.campaignROI.slice(0, 6).map((c, i) => (
              <motion.div
                key={c.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.05 }}
                className="rounded-lg border border-border/60 bg-card p-3 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold truncate">{c.name}</p>
                    <p className="text-[10px] text-muted-foreground">{c.type} · {c.leads} leads</p>
                  </div>
                  <StatusBadge tone={c.roi >= 100 ? "success" : c.roi >= 0 ? "warning" : "danger"} size="sm">
                    {c.roi >= 0 ? "+" : ""}{c.roi}%
                  </StatusBadge>
                </div>
                <div className="mt-2 flex items-center justify-between text-[10px] text-muted-foreground">
                  <span>Spent {formatCurrency(c.spent, "INR", true)}</span>
                  <span>Rev {formatCurrency(c.revenue, "INR", true)}</span>
                </div>
                <div className="mt-1.5 h-1.5 w-full rounded-full bg-muted/50 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500"
                    style={{ width: `${Math.min(100, Math.max(0, c.roi))}%` }}
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* AI Recommendations */}
      <Card className="relative overflow-hidden border-primary/30">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-amber-500/5 to-transparent" />
        <CardHeader className="relative pb-2">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-brand shadow-brand">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                AI Recommendations
                <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-300 border-0 text-[9px]">BETA</Badge>
              </CardTitle>
              <CardDescription className="text-xs">Insights generated from your analytics data</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="relative space-y-2.5">
          {data.recommendations.map((r, i) => {
            const Icon =
              r.type === "opportunity" ? Target :
              r.type === "lead" ? Zap :
              r.type === "campaign" ? TrendingUp : Lightbulb
            const impactTone = r.impact === "high" ? "danger" : r.impact === "medium" ? "warning" : "info"
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: i * 0.05 }}
                className="flex items-start gap-3 rounded-lg border border-border/50 bg-card/60 p-3 hover:bg-card transition-colors"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-semibold">{r.title}</p>
                    <StatusBadge tone={impactTone} size="sm">{r.impact}</StatusBadge>
                  </div>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">{r.description}</p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-7 text-xs shrink-0"
                  onClick={() => useUIStore.getState().setAiOpen(true)}
                >
                  {r.action} <ArrowRight className="h-3 w-3 ml-1" />
                </Button>
              </motion.div>
            )
          })}
        </CardContent>
      </Card>
    </ModuleContainer>
  )
}

function AnalyticsSkeleton() {
  return (
    <ModuleContainer>
      <div className="flex items-center justify-between">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-9 w-40" />
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
      </div>
      <Skeleton className="h-80 rounded-xl" />
      <div className="grid gap-4 lg:grid-cols-3">
        <Skeleton className="lg:col-span-2 h-80 rounded-xl" />
        <Skeleton className="h-80 rounded-xl" />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Skeleton className="h-72 rounded-xl" />
        <Skeleton className="h-72 rounded-xl" />
      </div>
    </ModuleContainer>
  )
}
