"use client"

import * as React from "react"
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Line, ComposedChart,
  Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts"
import {
  Users, UserPlus, HeartHandshake, TrendingDown, Activity,
  Crown, AlertTriangle, ChevronRight, Sparkles,
} from "lucide-react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { StatCard } from "@/components/ui/stat-card"
import { StatusBadge } from "@/components/ui/status-badge"
import { Progress } from "@/components/ui/progress"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { getCustomerAnalytics, getExecutiveKPIs } from "@/lib/bi-data"
import { formatCurrency, healthTone, initials, colorFromString } from "@/lib/format"
import { cn } from "@/lib/utils"
import {
  PIE_COLORS, CHART_COLORS, GRID_STROKE, AXIS_STROKE, TOOLTIP_STYLE,
  ChartCard,
} from "./shared"

export function CustomerAnalytics() {
  const c = getCustomerAnalytics()
  const kpis = getExecutiveKPIs()

  return (
    <div className="space-y-5">
      {/* 4 KPI cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="Active Customers" value={kpis.activeCustomers} icon={Users} change={5.4} changeLabel="vs last month" gradient="brand" delay={0} />
        <StatCard title="New (Month)" value={kpis.newCustomers} icon={UserPlus} change={12.5} changeLabel="acquired" gradient="teal" delay={0.05} />
        <StatCard title="Customer LTV" value={formatCurrency(kpis.clv, "INR", true)} icon={HeartHandshake} change={9.1} changeLabel="avg lifetime" gradient="violet" delay={0.1} />
        <StatCard title="Churn Rate" value={`${kpis.churnRate}%`} icon={TrendingDown} change={-0.4} changeLabel="vs last month" gradient="amber" delay={0.15} />
      </div>

      {/* Customer Growth + Segmentation */}
      <div className="grid gap-4 lg:grid-cols-3">
        <ChartCard
          title="Customer Growth"
          description="New vs churned vs total (12 months)"
          className="lg:col-span-2"
          action={
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: CHART_COLORS.emerald }} />New</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: CHART_COLORS.coral }} />Churned</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: CHART_COLORS.violet }} />Total</span>
            </div>
          }
        >
          <ResponsiveContainer width="100%" height={260}>
            <ComposedChart data={c.growth} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
              <defs>
                <linearGradient id="newGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={CHART_COLORS.emerald} stopOpacity={0.4} />
                  <stop offset="95%" stopColor={CHART_COLORS.emerald} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke={AXIS_STROKE} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11 }} stroke={AXIS_STROKE} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Area type="monotone" dataKey="new" stroke={CHART_COLORS.emerald} strokeWidth={2} fill="url(#newGrad)" name="New" />
              <Bar dataKey="churned" fill={CHART_COLORS.coral} name="Churned" radius={[3, 3, 0, 0]} maxBarSize={20} />
              <Line type="monotone" dataKey="total" stroke={CHART_COLORS.violet} strokeWidth={2.5} dot={{ r: 3 }} name="Total" />
            </ComposedChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Customer Segmentation" description="Revenue by segment">
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={c.segmentation} dataKey="revenue" nameKey="segment" cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} stroke="none">
                {c.segmentation.map((d, i) => <Cell key={i} fill={d.color || PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v: number) => formatCurrency(v, "INR", true)} />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-2 space-y-1">
            {c.segmentation.map((s, i) => (
              <div key={s.segment} className="flex items-center gap-2 text-xs">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: s.color || PIE_COLORS[i % PIE_COLORS.length] }} />
                <span className="text-muted-foreground">{s.segment}</span>
                <span className="ml-auto font-medium tabular-nums">{s.count}</span>
                <span className="text-muted-foreground tabular-nums w-16 text-right">{formatCurrency(s.revenue, "INR", true)}</span>
              </div>
            ))}
          </div>
        </ChartCard>
      </div>

      {/* Health Score Distribution + Purchase Frequency */}
      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="Health Score Distribution" description="Customers by health bucket">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={c.healthScores} layout="vertical" margin={{ top: 5, right: 10, left: 10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11 }} stroke={AXIS_STROKE} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="range" tick={{ fontSize: 9 }} stroke={AXIS_STROKE} axisLine={false} tickLine={false} width={110} />
              <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v: number) => [`${v} customers`, "Count"]} />
              <Bar dataKey="count" radius={[0, 6, 6, 0]} maxBarSize={24}>
                {c.healthScores.map((d, i) => <Cell key={i} fill={d.color || PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Purchase Frequency" description="How often customers buy">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={c.purchaseFrequency} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
              <XAxis dataKey="range" tick={{ fontSize: 11 }} stroke={AXIS_STROKE} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11 }} stroke={AXIS_STROKE} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v: number) => [`${v} customers`, "Count"]} />
              <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={56}>
                {c.purchaseFrequency.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Top Customers table */}
      <Card>
        <CardHeader className="pb-2 flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base flex items-center gap-2"><Crown className="h-4 w-4 text-amber-500" /> Top Customers</CardTitle>
            <CardDescription className="text-xs">By lifetime value</CardDescription>
          </div>
          <button className="text-xs text-primary hover:underline flex items-center gap-0.5">
            View all <ChevronRight className="h-3 w-3" />
          </button>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-4">Customer</TableHead>
                <TableHead className="text-right">LTV</TableHead>
                <TableHead>Health</TableHead>
                <TableHead className="pr-4">Segment</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {c.topCustomers.map((cust) => (
                <TableRow key={cust.name}>
                  <TableCell className="pl-4">
                    <div className="flex items-center gap-2.5">
                      <Avatar className="h-7 w-7">
                        <AvatarFallback className={cn("text-[10px] font-semibold", colorFromString(cust.name))}>{initials(cust.name)}</AvatarFallback>
                      </Avatar>
                      <span className="font-medium">{cust.name}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right font-semibold tabular-nums">{formatCurrency(cust.ltv, "INR", true)}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="w-16">
                        <Progress value={cust.health} className="h-1.5" />
                      </div>
                      <StatusBadge tone={healthTone(cust.health)} size="sm">{cust.health}</StatusBadge>
                    </div>
                  </TableCell>
                  <TableCell className="pr-4">
                    <StatusBadge
                      tone={cust.segment === "VIP" ? "brand" : cust.segment === "Enterprise" ? "success" : cust.segment === "SMB" ? "info" : "neutral"}
                      size="sm"
                    >
                      {cust.segment}
                    </StatusBadge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Churn Prediction card */}
      <Card className="relative overflow-hidden border-amber-500/30">
        <div className="absolute inset-0 bg-gradient-to-r from-amber-500/5 via-rose-500/5 to-transparent" />
        <CardHeader className="relative pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400">
              <AlertTriangle className="h-4 w-4" />
            </div>
            Churn Prediction
            <StatusBadge tone="warning" size="sm">AI Risk Model</StatusBadge>
          </CardTitle>
          <CardDescription className="text-xs">Customers at risk of churning (next 30 days)</CardDescription>
        </CardHeader>
        <CardContent className="relative">
          <div className="grid gap-3 md:grid-cols-3 mb-3">
            <div className="rounded-lg bg-amber-500/10 border border-amber-500/20 p-3">
              <p className="text-[10px] uppercase tracking-wide text-amber-700 dark:text-amber-300">High Risk</p>
              <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">3</p>
              <p className="text-[10px] text-muted-foreground">₹85L revenue at stake</p>
            </div>
            <div className="rounded-lg bg-sky-500/10 border border-sky-500/20 p-3">
              <p className="text-[10px] uppercase tracking-wide text-sky-700 dark:text-sky-300">Medium Risk</p>
              <p className="text-2xl font-bold text-sky-600 dark:text-sky-400">5</p>
              <p className="text-[10px] text-muted-foreground">Monitor engagement</p>
            </div>
            <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/20 p-3">
              <p className="text-[10px] uppercase tracking-wide text-emerald-700 dark:text-emerald-300">Healthy</p>
              <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{kpis.activeCustomers - 8}</p>
              <p className="text-[10px] text-muted-foreground">Stable accounts</p>
            </div>
          </div>
          <div className="space-y-2">
            {[
              { name: "Cobalt Manufacturing", risk: 82, reason: "Login activity down 65% · 2 support escalations", action: "Schedule call" },
              { name: "Horizon Systems", risk: 71, reason: "License renewal in 14 days · no engagement", action: "Send offer" },
              { name: "Pioneer Group", risk: 68, reason: "Downgraded plan · low NPS response", action: "Escalate" },
            ].map((cust, i) => (
              <motion.div
                key={cust.name}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center gap-3 rounded-lg border border-border/50 p-2.5 hover:bg-muted/30 transition-colors"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 shrink-0">
                  <AlertTriangle className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-medium truncate">{cust.name}</p>
                    <StatusBadge tone="danger" size="sm">{cust.risk}% risk</StatusBadge>
                  </div>
                  <p className="text-[11px] text-muted-foreground truncate">{cust.reason}</p>
                </div>
                <button className="text-[11px] font-medium text-primary hover:underline shrink-0 flex items-center gap-0.5">
                  {cust.action} <ChevronRight className="h-3 w-3" />
                </button>
              </motion.div>
            ))}
          </div>
          <div className="mt-3 pt-3 border-t flex items-center justify-between text-xs">
            <span className="text-muted-foreground flex items-center gap-1.5"><Sparkles className="h-3.5 w-3.5" /> Model accuracy: 89.2%</span>
            <button className="text-primary font-medium hover:underline flex items-center gap-1">
              Export retention plan <ChevronRight className="h-3 w-3" />
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
