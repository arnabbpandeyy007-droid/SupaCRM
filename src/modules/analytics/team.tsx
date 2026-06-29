"use client"

import * as React from "react"
import {
  Bar, BarChart, CartesianGrid, Cell, Legend,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts"
import {
  Trophy, DollarSign, Target, Activity, Crown,
  Phone, Calendar, Mail, RotateCcw, Star, ChevronRight,
} from "lucide-react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { StatCard } from "@/components/ui/stat-card"
import { StatusBadge } from "@/components/ui/status-badge"
import { Progress } from "@/components/ui/progress"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { getTeamPerformance } from "@/lib/bi-data"
import { formatCurrency, initials, colorFromString, scoreTone } from "@/lib/format"
import { cn } from "@/lib/utils"
import {
  PIE_COLORS, CHART_COLORS, GRID_STROKE, AXIS_STROKE, TOOLTIP_STYLE,
  inrTickFormatter, ChartCard,
} from "./shared"

export function TeamPerformance() {
  const t = getTeamPerformance()
  const totalRevenue = t.leaderboard.reduce((s, x) => s + x.revenue, 0)
  const avgGoal = Math.round(t.leaderboard.reduce((s, x) => s + x.goal, 0) / t.leaderboard.length)
  const avgScore = Math.round(t.leaderboard.reduce((s, x) => s + x.score, 0) / t.leaderboard.length)
  const top = t.leaderboard[0]

  return (
    <div className="space-y-5">
      {/* 4 KPI cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="Top Performer" value={top.name.split(" ")[0]} icon={Crown} subtitle={`${top.score} score`} gradient="amber" delay={0} />
        <StatCard title="Total Revenue" value={formatCurrency(totalRevenue, "INR", true)} icon={DollarSign} change={11.8} changeLabel="team contribution" gradient="brand" delay={0.05} />
        <StatCard title="Avg Goal Attainment" value={`${avgGoal}%`} icon={Target} change={6.2} changeLabel="vs last quarter" gradient="violet" delay={0.1} />
        <StatCard title="Productivity Score" value={avgScore} icon={Activity} change={4.5} changeLabel="out of 100" gradient="teal" delay={0.15} />
      </div>

      {/* Employee Leaderboard table */}
      <Card>
        <CardHeader className="pb-2 flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base flex items-center gap-2"><Trophy className="h-4 w-4 text-amber-500" /> Employee Leaderboard</CardTitle>
            <CardDescription className="text-xs">Revenue, activity & goal attainment</CardDescription>
          </div>
          <button className="text-xs text-primary hover:underline flex items-center gap-0.5">
            Full report <ChevronRight className="h-3 w-3" />
          </button>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-4">#</TableHead>
                  <TableHead>Employee</TableHead>
                  <TableHead className="text-right">Revenue</TableHead>
                  <TableHead className="text-center">Deals</TableHead>
                  <TableHead className="text-center"><Phone className="h-3.5 w-3.5 mx-auto" /></TableHead>
                  <TableHead className="text-center"><Calendar className="h-3.5 w-3.5 mx-auto" /></TableHead>
                  <TableHead className="text-center"><Mail className="h-3.5 w-3.5 mx-auto" /></TableHead>
                  <TableHead className="text-center"><RotateCcw className="h-3.5 w-3.5 mx-auto" /></TableHead>
                  <TableHead className="text-center">Goal %</TableHead>
                  <TableHead className="pr-4 text-center">Score</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {t.leaderboard.map((m, i) => (
                  <TableRow key={m.name}>
                    <TableCell className="pl-4">
                      <span className={cn(
                        "flex h-6 w-6 items-center justify-center rounded-md text-[11px] font-bold",
                        i === 0 ? "bg-amber-500/20 text-amber-600 dark:text-amber-400" :
                        i === 1 ? "bg-slate-400/20 text-slate-600 dark:text-slate-300" :
                        i === 2 ? "bg-orange-600/15 text-orange-700 dark:text-orange-300" :
                        "bg-muted text-muted-foreground"
                      )}>
                        {i + 1}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <Avatar className="h-7 w-7">
                          <AvatarFallback className={cn("text-[10px] font-semibold", colorFromString(m.name))}>{initials(m.name)}</AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="text-xs font-medium truncate">{m.name}</p>
                          <p className="text-[10px] text-muted-foreground truncate">{m.role}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-semibold tabular-nums">{formatCurrency(m.revenue, "INR", true)}</TableCell>
                    <TableCell className="text-center tabular-nums">{m.deals}</TableCell>
                    <TableCell className="text-center tabular-nums text-muted-foreground">{m.calls}</TableCell>
                    <TableCell className="text-center tabular-nums text-muted-foreground">{m.meetings}</TableCell>
                    <TableCell className="text-center tabular-nums text-muted-foreground">{m.emails}</TableCell>
                    <TableCell className="text-center tabular-nums text-muted-foreground">{m.followups}</TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <div className="w-12">
                          <Progress value={m.goal} className="h-1.5" />
                        </div>
                        <span className={cn("text-[11px] font-semibold tabular-nums", m.goal >= 100 ? "text-emerald-600 dark:text-emerald-400" : m.goal >= 70 ? "text-amber-600 dark:text-amber-400" : "text-rose-600 dark:text-rose-400")}>
                          {m.goal}%
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="pr-4 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <Star className="h-3 w-3 text-amber-500" />
                        <StatusBadge tone={scoreTone(m.score)} size="sm">{m.score}</StatusBadge>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Productivity vs Target grouped BarChart */}
      <ChartCard
        title="Productivity vs Target"
        description="Team activity vs quota"
        action={
          <div className="flex items-center gap-3 text-xs">
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: CHART_COLORS.emerald }} />Actual</span>
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: CHART_COLORS.amber }} />Target</span>
          </div>
        }
      >
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={t.productivity} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
            <XAxis dataKey="metric" tick={{ fontSize: 11 }} stroke={AXIS_STROKE} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11 }} stroke={AXIS_STROKE} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={TOOLTIP_STYLE} />
            <Legend layout="horizontal" align="center" verticalAlign="bottom" iconType="circle" wrapperStyle={{ fontSize: 10 }} />
            <Bar dataKey="value" fill={CHART_COLORS.emerald} name="Actual" radius={[6, 6, 0, 0]} maxBarSize={56} />
            <Bar dataKey="target" fill={CHART_COLORS.amber} name="Target" radius={[6, 6, 0, 0]} maxBarSize={56} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* Productivity summary tiles */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {t.productivity.map((p, i) => {
          const achieved = p.value >= p.target
          const pct = Math.round((p.value / p.target) * 100)
          return (
            <motion.div
              key={p.metric}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card className="overflow-hidden">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs font-medium text-muted-foreground">{p.metric}</p>
                    <StatusBadge tone={achieved ? "success" : "warning"} size="sm">{pct}%</StatusBadge>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold tabular-nums">{p.value}</span>
                    <span className="text-xs text-muted-foreground">/ {p.target}</span>
                  </div>
                  <Progress value={pct} className="h-1.5 mt-2" />
                </CardContent>
              </Card>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
