"use client"

import * as React from "react"
import {
  Bar, BarChart, CartesianGrid, Cell, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis, Legend,
} from "recharts"
import {
  Users, CheckCircle2, Percent, Flame, MapPin, Megaphone,
  Target, Brain, ChevronRight, TrendingUp, Clock,
} from "lucide-react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { StatCard } from "@/components/ui/stat-card"
import { StatusBadge } from "@/components/ui/status-badge"
import { Progress } from "@/components/ui/progress"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { getLeadAnalytics, getExecutiveKPIs } from "@/lib/bi-data"
import { formatCurrency } from "@/lib/format"
import { cn } from "@/lib/utils"
import {
  PIE_COLORS, CHART_COLORS, GRID_STROKE, AXIS_STROKE, TOOLTIP_STYLE,
  inrTickFormatter, inrTooltipFormatter, ChartCard,
} from "./shared"

const FUNNEL_GRADIENTS = [
  "from-emerald-500 to-teal-500",
  "from-teal-500 to-cyan-500",
  "from-amber-500 to-orange-500",
  "from-violet-500 to-fuchsia-500",
  "from-rose-500 to-pink-500",
]

export function LeadAnalytics() {
  const l = getLeadAnalytics()
  const kpis = getExecutiveKPIs()
  const totalLeads = l.sources.reduce((s, x) => s + x.value, 0)
  const qualifiedLeads = l.geography.reduce((s, x) => s + x.qualified, 0)
  const hotLeads = 42

  return (
    <div className="space-y-5">
      {/* 4 KPI cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="Total Leads" value={totalLeads} icon={Users} change={14.2} changeLabel="vs last month" gradient="brand" delay={0} />
        <StatCard title="Qualified" value={qualifiedLeads} icon={CheckCircle2} change={9.8} changeLabel="45% qualification" gradient="teal" delay={0.05} />
        <StatCard title="Conversion Rate" value={`${kpis.leadConversionRate}%`} icon={Percent} change={1.2} changeLabel="leads → won" gradient="violet" delay={0.1} />
        <StatCard title="Hot Leads" value={hotLeads} icon={Flame} change={6.5} changeLabel="score > 80" gradient="amber" delay={0.15} />
      </div>

      {/* Lead Sources + Lead Funnel */}
      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="Lead Sources" description="Channel-wise lead distribution">
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={l.sources} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={2} stroke="none">
                {l.sources.map((d, i) => <Cell key={i} fill={d.color || PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Legend layout="horizontal" align="center" verticalAlign="bottom" iconType="circle" wrapperStyle={{ fontSize: 10, marginTop: 8 }} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Lead Funnel */}
        <ChartCard title="Lead Funnel" description="Stage-wise conversion">
          <div className="space-y-2.5 py-1">
            {l.funnel.map((f, i) => {
              const widthPct = (f.count / l.funnel[0].count) * 100
              const prevCount = i === 0 ? f.count : l.funnel[i - 1].count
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
                      <span className="text-muted-foreground tabular-nums">{f.count}</span>
                      <span className="font-semibold tabular-nums w-12 text-right">{f.pct}%</span>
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
          </div>
        </ChartCard>
      </div>

      {/* Lead Aging BarChart */}
      <ChartCard
        title="Lead Aging"
        description="Leads by age bucket"
        action={<Clock className="h-4 w-4 text-muted-foreground" />}
      >
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={l.leadAging} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
            <XAxis dataKey="range" tick={{ fontSize: 10 }} stroke={AXIS_STROKE} axisLine={false} tickLine={false} />
            <YAxis yAxisId="left" tick={{ fontSize: 11 }} stroke={AXIS_STROKE} axisLine={false} tickLine={false} />
            <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} stroke={AXIS_STROKE} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
            <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v: number, n: string) => n === "count" ? `${v} leads` : `${v}%`} />
            <Bar yAxisId="left" dataKey="count" name="count" radius={[6, 6, 0, 0]} maxBarSize={56}>
              {l.leadAging.map((_, i) => <Cell key={i} fill={i >= 3 ? CHART_COLORS.coral : CHART_COLORS.emerald} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* Lead Geography + Campaign ROI tables */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-2 flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base flex items-center gap-2"><MapPin className="h-4 w-4 text-primary" /> Lead Geography</CardTitle>
              <CardDescription className="text-xs">City-wise lead quality</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-4">City</TableHead>
                  <TableHead className="text-right">Leads</TableHead>
                  <TableHead className="text-right">Qualified</TableHead>
                  <TableHead className="text-right pr-4">Conv %</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {l.geography.map((g) => {
                  const conv = (g.qualified / g.leads) * 100
                  return (
                    <TableRow key={g.city}>
                      <TableCell className="pl-4 font-medium">{g.city}</TableCell>
                      <TableCell className="text-right tabular-nums">{g.leads}</TableCell>
                      <TableCell className="text-right tabular-nums">{g.qualified}</TableCell>
                      <TableCell className="text-right pr-4">
                        <div className="flex items-center justify-end gap-2">
                          <div className="w-12">
                            <Progress value={conv} className="h-1.5" />
                          </div>
                          <span className={cn("text-xs font-semibold tabular-nums w-10 text-right", conv >= 50 ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400")}>
                            {conv.toFixed(0)}%
                          </span>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2 flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base flex items-center gap-2"><Megaphone className="h-4 w-4 text-primary" /> Campaign ROI</CardTitle>
              <CardDescription className="text-xs">Spend vs revenue by campaign</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-4">Campaign</TableHead>
                  <TableHead className="text-right">Spend</TableHead>
                  <TableHead className="text-right">Revenue</TableHead>
                  <TableHead className="text-right pr-4">ROI</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {l.campaignROI.map((c) => (
                  <TableRow key={c.campaign}>
                    <TableCell className="pl-4 font-medium max-w-[160px] truncate">{c.campaign}</TableCell>
                    <TableCell className="text-right tabular-nums text-muted-foreground">{formatCurrency(c.spend, "INR", true)}</TableCell>
                    <TableCell className="text-right tabular-nums font-semibold">{formatCurrency(c.revenue, "INR", true)}</TableCell>
                    <TableCell className="text-right pr-4">
                      <StatusBadge tone={c.roi >= 200 ? "success" : c.roi >= 100 ? "brand" : "warning"} size="sm">
                        {c.roi}%
                      </StatusBadge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* AI Lead Prioritization card */}
      <Card className="relative overflow-hidden border-primary/30">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-amber-500/5 to-transparent" />
        <CardHeader className="relative pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg gradient-brand"><Brain className="h-4 w-4 text-white" /></div>
            AI Lead Prioritization
            <StatusBadge tone="brand" size="sm">ML Model</StatusBadge>
          </CardTitle>
          <CardDescription className="text-xs">Top priority leads to contact today</CardDescription>
        </CardHeader>
        <CardContent className="relative">
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {[
              { name: "Rajesh Kumar (Nexus Tech)", score: 94, value: "₹42L", reason: "Visited pricing 3× + downloaded enterprise guide", action: "Call now" },
              { name: "Anjali Mehta (Apex Ind)", score: 91, value: "₹38L", reason: "Opened 5 emails + replied to demo invite", action: "Schedule demo" },
              { name: "Vikram Singh (Vertex)", score: 88, value: "₹28L", reason: "Referred by existing customer + LinkedIn match", action: "Send proposal" },
            ].map((lead, i) => (
              <motion.div
                key={lead.name}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                className="rounded-xl border border-border/60 bg-background/60 backdrop-blur-sm p-3 hover:border-primary/40 transition-colors"
              >
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <p className="text-xs font-semibold truncate">{lead.name}</p>
                  <StatusBadge tone={lead.score >= 90 ? "success" : "brand"} size="sm">{lead.score}</StatusBadge>
                </div>
                <p className="text-[11px] text-muted-foreground leading-snug mb-2">{lead.reason}</p>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">{lead.value}</span>
                  <button className="text-[11px] font-medium text-primary hover:underline flex items-center gap-0.5">
                    {lead.action} <ChevronRight className="h-3 w-3" />
                  </button>
                </div>
                <Progress value={lead.score} className="h-1 mt-2" />
              </motion.div>
            ))}
          </div>
          <div className="mt-3 pt-3 border-t flex items-center justify-between text-xs">
            <span className="text-muted-foreground flex items-center gap-1.5"><TrendingUp className="h-3.5 w-3.5" /> Model accuracy: 92.4%</span>
            <button className="text-primary font-medium hover:underline flex items-center gap-1">
              View all 42 prioritized leads <ChevronRight className="h-3 w-3" />
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
