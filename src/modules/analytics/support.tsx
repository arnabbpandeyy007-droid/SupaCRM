"use client"

import * as React from "react"
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis, Legend,
} from "recharts"
import {
  Ticket, ShieldCheck, Clock, Star, Activity, TrendingDown,
  TrendingUp, ChevronRight, Users,
} from "lucide-react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { StatCard } from "@/components/ui/stat-card"
import { StatusBadge } from "@/components/ui/status-badge"
import { Progress } from "@/components/ui/progress"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { getSupportAnalytics, getExecutiveKPIs } from "@/lib/bi-data"
import { initials, colorFromString } from "@/lib/format"
import { cn } from "@/lib/utils"
import {
  PIE_COLORS, CHART_COLORS, GRID_STROKE, AXIS_STROKE, TOOLTIP_STYLE,
  ChartCard,
} from "./shared"

export function SupportAnalytics() {
  const s = getSupportAnalytics()
  const k = getExecutiveKPIs()
  const totalTickets = s.categories.reduce((sum, c) => sum + c.value, 0)

  return (
    <div className="space-y-5">
      {/* 4 KPI cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="Open Tickets" value={k.openTickets} icon={Ticket} change={-12.5} changeLabel="vs last week" gradient="amber" delay={0} />
        <StatCard title="SLA Compliance" value={`${s.slaCompliance}%`} icon={ShieldCheck} change={2.1} changeLabel="target 95%" gradient="brand" delay={0.05} />
        <StatCard title="Avg Resolution" value={`${s.avgResolutionTime}h`} icon={Clock} change={-8.4} changeLabel="faster than Q3" gradient="teal" delay={0.1} />
        <StatCard title="CSAT" value={`${k.csatScore}/5`} icon={Star} change={0.2} changeLabel="customer rating" gradient="violet" delay={0.15} />
      </div>

      {/* Ticket Trend + Categories */}
      <div className="grid gap-4 lg:grid-cols-3">
        <ChartCard
          title="Ticket Trend"
          description="Opened vs closed (7 days)"
          className="lg:col-span-2"
          action={
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: CHART_COLORS.coral }} />Opened</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: CHART_COLORS.emerald }} />Closed</span>
            </div>
          }
        >
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={s.ticketTrend} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
              <defs>
                <linearGradient id="openedGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={CHART_COLORS.coral} stopOpacity={0.4} />
                  <stop offset="95%" stopColor={CHART_COLORS.coral} stopOpacity={0} />
                </linearGradient>
                <linearGradient id="closedGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={CHART_COLORS.emerald} stopOpacity={0.4} />
                  <stop offset="95%" stopColor={CHART_COLORS.emerald} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 11 }} stroke={AXIS_STROKE} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11 }} stroke={AXIS_STROKE} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v: number) => [`${v} tickets`, ""]} />
              <Area type="monotone" dataKey="opened" stroke={CHART_COLORS.coral} strokeWidth={2.5} fill="url(#openedGrad)" name="Opened" />
              <Area type="monotone" dataKey="closed" stroke={CHART_COLORS.emerald} strokeWidth={2.5} fill="url(#closedGrad)" name="Closed" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Ticket Categories" description="By type">
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={s.categories} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} stroke="none">
                {s.categories.map((d, i) => <Cell key={i} fill={d.color || PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v: number) => [`${v} tickets`, "Count"]} />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-2 space-y-1">
            {s.categories.map((c, i) => (
              <div key={c.name} className="flex items-center gap-2 text-xs">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: c.color || PIE_COLORS[i % PIE_COLORS.length] }} />
                <span className="text-muted-foreground">{c.name}</span>
                <span className="ml-auto font-medium tabular-nums">{c.value}</span>
                <span className="text-muted-foreground tabular-nums w-10 text-right">{((c.value / totalTickets) * 100).toFixed(0)}%</span>
              </div>
            ))}
          </div>
        </ChartCard>
      </div>

      {/* Agent Performance table */}
      <Card>
        <CardHeader className="pb-2 flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base flex items-center gap-2"><Users className="h-4 w-4 text-primary" /> Agent Performance</CardTitle>
            <CardDescription className="text-xs">Resolution volume, speed & satisfaction</CardDescription>
          </div>
          <button className="text-xs text-primary hover:underline flex items-center gap-0.5">
            View all <ChevronRight className="h-3 w-3" />
          </button>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-4">Agent</TableHead>
                <TableHead className="text-right">Resolved</TableHead>
                <TableHead className="text-right">Avg Time</TableHead>
                <TableHead>Satisfaction</TableHead>
                <TableHead className="pr-4 text-right">Rating</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {s.agentPerformance.map((a, i) => (
                <TableRow key={a.name}>
                  <TableCell className="pl-4">
                    <div className="flex items-center gap-2.5">
                      <span className={cn(
                        "flex h-6 w-6 items-center justify-center rounded-md text-[10px] font-bold shrink-0",
                        i === 0 ? "bg-amber-500/20 text-amber-600 dark:text-amber-400" : "bg-muted text-muted-foreground"
                      )}>
                        {i + 1}
                      </span>
                      <Avatar className="h-7 w-7">
                        <AvatarFallback className={cn("text-[10px] font-semibold", colorFromString(a.name))}>{initials(a.name)}</AvatarFallback>
                      </Avatar>
                      <span className="font-medium">{a.name}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right font-semibold tabular-nums">{a.resolved}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    <span className={cn(a.avgTime <= 2.5 ? "text-emerald-600 dark:text-emerald-400" : a.avgTime <= 3 ? "text-amber-600 dark:text-amber-400" : "text-rose-600 dark:text-rose-400")}>
                      {a.avgTime}h
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="w-20">
                        <Progress value={(a.satisfaction / 5) * 100} className="h-1.5" />
                      </div>
                      <span className="text-xs text-muted-foreground tabular-nums">{a.satisfaction}/5</span>
                    </div>
                  </TableCell>
                  <TableCell className="pr-4 text-right">
                    <div className="flex items-center justify-end gap-0.5">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star key={idx} className={cn("h-3 w-3", idx < Math.round(a.satisfaction) ? "text-amber-500 fill-amber-500" : "text-muted-foreground/30")} />
                      ))}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Support health summary tiles */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <SummaryTile label="First Response" value={`${s.firstResponseTime}h`} tone="info" sub="avg time" />
        <SummaryTile label="Backlog" value={k.openTickets} tone="warning" sub="open tickets" />
        <SummaryTile label="Resolution Rate" value="94.2%" tone="success" sub="this week" />
        <SummaryTile label="Reopened" value="2" tone="danger" sub="needs follow-up" />
      </div>
    </div>
  )
}

function SummaryTile({ label, value, tone, sub }: { label: string; value: string | number; tone: "success" | "warning" | "danger" | "info"; sub: string }) {
  const toneMap: Record<string, string> = {
    success: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    warning: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    danger: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
    info: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
  }
  return (
    <div className={cn("rounded-xl border border-border/40 p-3", toneMap[tone])}>
      <p className="text-[10px] uppercase tracking-wide opacity-80">{label}</p>
      <p className="text-lg font-bold tabular-nums leading-tight mt-0.5">{value}</p>
      <p className="text-[10px] opacity-70 mt-0.5">{sub}</p>
    </div>
  )
}
