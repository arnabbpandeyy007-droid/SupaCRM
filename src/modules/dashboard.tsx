"use client"

import * as React from "react"
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis, Legend,
} from "recharts"
import {
  DollarSign, Target, Users, TrendingUp, Activity, CheckCircle2,
  AlertCircle, Sparkles, ArrowUpRight, Phone, Mail, Calendar,
  MessageSquare, FileText, UserPlus, Zap, Trophy, Clock, Star,
} from "lucide-react"
import { motion } from "framer-motion"
import { formatDistanceToNow, isToday, isTomorrow, isPast } from "date-fns"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { StatCard } from "@/components/ui/stat-card"
import { StatusBadge } from "@/components/ui/status-badge"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Skeleton } from "@/components/ui/skeleton"
import { ScrollArea } from "@/components/ui/scroll-area"
import { ModuleContainer } from "@/components/crm/module-container"
import { PageHeader } from "@/components/ui/page-header"
import { useUIStore } from "@/lib/store"
import {
  formatCurrency, formatNumber, formatPercent, formatRelative,
  initials, colorFromString, priorityTone, scoreTone,
} from "@/lib/format"
import { cn } from "@/lib/utils"

interface DashboardData {
  kpis: {
    totalRevenue: number
    pipelineValue: number
    winRate: number
    wonDeals: number
    totalDeals: number
    newLeads: number
    qualifiedLeads: number
    activeCustomers: number
    openTickets: number
    openTasks: number
    avgLeadScore: number
    monthlyAttainment: number
    monthlyTarget: number
    monthRevenue: number
    campaignROI: number
  }
  revenueTrend: { label: string; revenue: number; target: number; deals: number }[]
  funnel: { stage: string; count: number; value: number }[]
  pipelineByStage: { stage: string; count: number; value: number }[]
  leadsBySource: { name: string; value: number }[]
  customersBySegment: { name: string; value: number }[]
  teamPerformance: { id: string; name: string; role: string; deals: number; wonDeals: number; revenue: number; quota: number; attainment: number }[]
  activities: { id: string; type: string; title: string; description: string | null; performedBy: string | null; occurredAt: string; direction: string | null }[]
  upcomingTasks: { id: string; title: string; priority: string; dueDate: string | null; type: string; status: string }[]
  activeCampaigns: number
  lowStockCount: number
}

const PIE_COLORS = ["oklch(0.62 0.15 162)", "oklch(0.75 0.16 80)", "oklch(0.6 0.18 300)", "oklch(0.65 0.2 30)", "oklch(0.6 0.13 230)", "oklch(0.7 0.17 195)"]

const activityIcons: Record<string, typeof Phone> = {
  Call: Phone, Email: Mail, Meeting: Calendar, WhatsApp: MessageSquare, Note: FileText, Visit: UserPlus,
}

export function DashboardModule() {
  const { setRoute } = useUIStore()
  const [data, setData] = React.useState<DashboardData | null>(null)
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then((d) => setData(d))
      .finally(() => setLoading(false))
  }, [])

  if (loading || !data) return <DashboardSkeleton />

  const { kpis } = data

  return (
    <ModuleContainer>
      {/* Welcome banner */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="relative overflow-hidden rounded-2xl gradient-brand p-5 sm:p-6 text-white shadow-brand"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.25),transparent_55%)]" />
        <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-amber-400/20 blur-2xl" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-white/80">
                {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold">Good morning, Sarah</h2>
            <p className="text-sm text-white/90 max-w-lg">
              You have <span className="font-bold text-white">{kpis.openTasks} open tasks</span>,{" "}
              <span className="font-bold text-white">{kpis.newLeads} new leads</span>, and{" "}
              <span className="font-bold text-white">{formatCurrency(kpis.pipelineValue, "INR", true)} in pipeline</span> today.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" className="bg-white/20 text-white border border-white/20 hover:bg-white/30 backdrop-blur-sm font-medium" onClick={() => setRoute("ai-assistant")}>
              <Sparkles className="h-4 w-4 mr-1.5" /> AI Insights
            </Button>
            <Button size="sm" className="bg-white text-emerald-700 hover:bg-white/90 font-semibold shadow-sm" onClick={() => setRoute("leads")}>
              <UserPlus className="h-4 w-4 mr-1.5" /> Add Lead
            </Button>
          </div>
        </div>
      </motion.div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="Total Revenue" value={formatCurrency(kpis.totalRevenue, "INR", true)} icon={DollarSign} change={12.5} changeLabel="vs last quarter" gradient="brand" delay={0} />
        <StatCard title="Pipeline Value" value={formatCurrency(kpis.pipelineValue, "INR", true)} icon={Target} change={8.2} changeLabel="vs last month" gradient="amber" delay={0.05} />
        <StatCard title="Win Rate" value={formatPercent(kpis.winRate, 0)} icon={Trophy} change={3.1} changeLabel={`${kpis.wonDeals}/${kpis.totalDeals} deals`} gradient="violet" delay={0.1} />
        <StatCard title="Active Customers" value={formatNumber(kpis.activeCustomers)} icon={Users} change={5.4} changeLabel="vs last month" gradient="teal" delay={0.15} />
      </div>

      {/* Secondary KPIs */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="New Leads" value={kpis.newLeads} icon={UserPlus} subtitle={`${kpis.qualifiedLeads} qualified`} gradient="info" delay={0.2} />
        <StatCard title="Open Tasks" value={kpis.openTasks} icon={CheckCircle2} subtitle="Due this week" gradient="amber" delay={0.25} />
        <StatCard title="Open Tickets" value={kpis.openTickets} icon={AlertCircle} subtitle="Needs attention" gradient="rose" delay={0.3} />
        <StatCard title="Avg Lead Score" value={kpis.avgLeadScore} icon={Star} subtitle="out of 100" gradient="brand" delay={0.35} />
      </div>

      {/* Charts row */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Revenue trend */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-base">Revenue vs Target</CardTitle>
              <CardDescription className="text-xs">Last 8 months performance</CardDescription>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-primary" />Revenue</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-amber-400" />Target</span>
            </div>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={data.revenueTrend} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="oklch(0.62 0.15 162)" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="oklch(0.62 0.15 162)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="tgtGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="oklch(0.75 0.16 80)" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="oklch(0.75 0.16 80)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0 0 / 0.5)" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} tickFormatter={(v) => v >= 100000 ? `₹${(v/100000).toFixed(0)}L` : v >= 1000 ? `₹${(v/1000).toFixed(0)}K` : `₹${v}`} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.9 0 0)", fontSize: 12, boxShadow: "0 8px 24px -8px rgba(0,0,0,0.15)" }}
                  formatter={(v: number) => formatCurrency(v, "INR", true)}
                />
                <Area type="monotone" dataKey="target" stroke="oklch(0.75 0.16 80)" strokeWidth={2} strokeDasharray="5 5" fill="url(#tgtGrad)" />
                <Area type="monotone" dataKey="revenue" stroke="oklch(0.62 0.15 162)" strokeWidth={2.5} fill="url(#revGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Monthly target */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Monthly Target</CardTitle>
            <CardDescription className="text-xs">Current month attainment</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center pt-2">
            <div className="relative h-40 w-40">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[{ value: kpis.monthlyAttainment }, { value: 100 - kpis.monthlyAttainment }]}
                    dataKey="value"
                    cx="50%" cy="50%"
                    innerRadius={58} outerRadius={75}
                    startAngle={90} endAngle={-270}
                    stroke="none"
                  >
                    <Cell fill={kpis.monthlyAttainment >= 100 ? "oklch(0.62 0.15 162)" : "oklch(0.75 0.16 80)"} />
                    <Cell fill="oklch(0.9 0 0 / 0.3)" />
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-foreground">{kpis.monthlyAttainment}%</span>
                <span className="text-[10px] text-muted-foreground/80 uppercase tracking-wide font-medium">attained</span>
              </div>
            </div>
            <div className="mt-3 w-full space-y-1 text-center">
              <p className="text-sm font-semibold">{formatCurrency(kpis.monthRevenue, "INR", true)} / {formatCurrency(kpis.monthlyTarget, "INR", true)}</p>
              <p className="text-xs text-muted-foreground">
                {kpis.monthlyAttainment >= 100 ? "🎉 Target exceeded!" : `${formatCurrency(kpis.monthlyTarget - kpis.monthRevenue, "INR", true)} to go`}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pipeline + Funnel + Sources */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Pipeline by stage */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Pipeline by Stage</CardTitle>
            <CardDescription className="text-xs">Deal value distribution across stages</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={data.pipelineByStage} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0 0 / 0.5)" vertical={false} />
                <XAxis dataKey="stage" tick={{ fontSize: 10 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} interval={0} angle={-15} textAnchor="end" height={50} />
                <YAxis tick={{ fontSize: 11 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} tickFormatter={(v) => v >= 100000 ? `₹${(v/100000).toFixed(0)}L` : v >= 1000 ? `₹${(v/1000).toFixed(0)}K` : `₹${v}`} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.9 0 0)", fontSize: 12 }}
                  formatter={(v: number) => formatCurrency(v, "INR", true)}
                />
                <Bar dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={60}>
                  {data.pipelineByStage.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Leads by source */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Leads by Source</CardTitle>
            <CardDescription className="text-xs">Where leads come from</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={data.leadsBySource} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={2} stroke="none">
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

      {/* Activities + Tasks + Team */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Recent activities */}
        <Card className="lg:col-span-1">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-base">Recent Activity</CardTitle>
              <CardDescription className="text-xs">Latest CRM events</CardDescription>
            </div>
            <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => setRoute("activities")}>
              View all <ArrowUpRight className="h-3 w-3 ml-1" />
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[320px] px-4">
              <div className="space-y-1 py-1">
                {data.activities.map((a, i) => {
                  const Icon = activityIcons[a.type] || Activity
                  return (
                    <div key={a.id} className="flex gap-3 py-2">
                      <div className="relative flex flex-col items-center">
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                          <Icon className="h-3.5 w-3.5" />
                        </div>
                        {i < data.activities.length - 1 && <div className="w-px flex-1 bg-border/60 mt-1" />}
                      </div>
                      <div className="min-w-0 flex-1 pb-2">
                        <p className="text-xs font-medium leading-snug">{a.title}</p>
                        {a.description && <p className="text-[11px] text-muted-foreground line-clamp-1 mt-0.5">{a.description}</p>}
                        <div className="flex items-center gap-2 mt-1">
                          {a.performedBy && <span className="text-[10px] text-muted-foreground">{a.performedBy}</span>}
                          <span className="text-[10px] text-muted-foreground">· {formatRelative(a.occurredAt)}</span>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Upcoming tasks */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-base">Upcoming Tasks</CardTitle>
              <CardDescription className="text-xs">Due soon</CardDescription>
            </div>
            <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => setRoute("tasks")}>
              All tasks <ArrowUpRight className="h-3 w-3 ml-1" />
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[320px] px-4">
              <div className="space-y-2 py-2">
                {data.upcomingTasks.map((t) => {
                  const overdue = t.dueDate && isPast(new Date(t.dueDate)) && !isToday(new Date(t.dueDate))
                  return (
                    <div key={t.id} className="flex items-start gap-3 rounded-lg border border-border/50 p-2.5 transition-colors hover:bg-muted/40">
                      <div className={cn("mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md", overdue ? "bg-rose-500/10 text-rose-500" : "bg-primary/10 text-primary")}>
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium leading-snug line-clamp-1">{t.title}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <StatusBadge tone={priorityTone(t.priority)} size="sm">{t.priority}</StatusBadge>
                          <span className={cn("text-[10px] flex items-center gap-0.5", overdue ? "text-rose-500 font-medium" : "text-muted-foreground")}>
                            <Clock className="h-2.5 w-2.5" />
                            {t.dueDate ? (isToday(new Date(t.dueDate)) ? "Today" : isTomorrow(new Date(t.dueDate)) ? "Tomorrow" : formatRelative(t.dueDate)) : "No date"}
                          </span>
                        </div>
                      </div>
                    </div>
                  )
                })}
                {data.upcomingTasks.length === 0 && (
                  <p className="text-xs text-muted-foreground text-center py-8">No upcoming tasks 🎉</p>
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Team performance */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-base">Team Performance</CardTitle>
              <CardDescription className="text-xs">Revenue vs quota</CardDescription>
            </div>
            <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => setRoute("users")}>
              Team <ArrowUpRight className="h-3 w-3 ml-1" />
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[320px] px-4">
              <div className="space-y-3 py-2">
                {data.teamPerformance.sort((a, b) => b.revenue - a.revenue).map((m, idx) => (
                  <div key={m.id} className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className={cn("flex h-5 w-5 items-center justify-center rounded text-[10px] font-bold", idx === 0 ? "bg-amber-500/20 text-amber-600 dark:text-amber-400" : "bg-muted text-muted-foreground")}>
                        {idx + 1}
                      </span>
                      <Avatar className="h-6 w-6">
                        <AvatarFallback className={cn("text-[9px] font-semibold", colorFromString(m.name))}>{initials(m.name)}</AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium truncate">{m.name}</p>
                        <p className="text-[10px] text-muted-foreground truncate">{m.role}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-semibold tabular-nums">{formatCurrency(m.revenue, "INR", true)}</p>
                        <p className="text-[10px] text-muted-foreground">{m.attainment}% of quota</p>
                      </div>
                    </div>
                    <Progress value={Math.min(m.attainment, 100)} className="h-1.5" />
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      {/* AI Insights banner */}
      <Card className="relative overflow-hidden border-primary/30">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-amber-500/5 to-transparent" />
        <CardContent className="relative p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl gradient-brand shadow-brand">
                <Sparkles className="h-5 w-5 text-white" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold">AI Insights & Recommendations</h3>
                  <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-300 border-0 text-[9px]">BETA</Badge>
                </div>
                <p className="text-xs text-muted-foreground max-w-xl">
                  3 deals in Negotiation stage are stalled for 7+ days. 2 high-value leads haven't been contacted this week. Q4 campaign is trending 23% above target.
                </p>
              </div>
            </div>
            <Button size="sm" className="gradient-brand text-white shadow-brand shrink-0" onClick={() => useUIStore.getState().setAiOpen(true)}>
              <Sparkles className="h-4 w-4 mr-1.5" /> Ask AI
            </Button>
          </div>
        </CardContent>
      </Card>
    </ModuleContainer>
  )
}

function DashboardSkeleton() {
  return (
    <ModuleContainer>
      <Skeleton className="h-28 w-full rounded-2xl" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Skeleton className="lg:col-span-2 h-80 rounded-xl" />
        <Skeleton className="h-80 rounded-xl" />
      </div>
    </ModuleContainer>
  )
}
