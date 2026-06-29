"use client"

import * as React from "react"
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Area, AreaChart } from "recharts"
import {
  Users, UserCheck, UserX, Calendar, TrendingUp, GraduationCap, Award,
  Clock, Cake, Briefcase, AlertTriangle, Activity, DollarSign, Heart,
  Star, Building2, Plane, UserPlus, ChevronRight,
} from "lucide-react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { StatCard } from "@/components/ui/stat-card"
import { StatusBadge } from "@/components/ui/status-badge"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import { ScrollArea } from "@/components/ui/scroll-area"
import { getHRKPIs, getWorkforceDistributions, getAIInsights, EMPLOYEES, DEPARTMENTS, JOB_POSTINGS, generateTodayAttendance } from "@/lib/hrms-data"
import { formatCurrency, initials, colorFromString } from "@/lib/format"
import { cn } from "@/lib/utils"

const PIE_COLORS = ["oklch(0.62 0.15 162)", "oklch(0.75 0.16 80)", "oklch(0.6 0.18 300)", "oklch(0.65 0.2 30)", "oklch(0.6 0.13 230)", "oklch(0.7 0.17 195)", "oklch(0.72 0.21 350)", "oklch(0.68 0.14 145)"]

const aiIconMap: Record<string, typeof AlertTriangle> = { AlertTriangle, TrendingUp, Activity, Clock, GraduationCap, Heart }
const aiToneMap: Record<string, string> = {
  danger: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
  success: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  warning: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
  info: "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20",
  brand: "bg-primary/10 text-primary border-primary/20",
}

export function HRMSDashboard() {
  const kpis = getHRKPIs()
  const dist = getWorkforceDistributions()
  const insights = getAIInsights()
  const todayAtt = generateTodayAttendance()
  const today = new Date()

  return (
    <div className="space-y-5">
      {/* Hero banner */}
      <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4 }}
        className="relative overflow-hidden rounded-2xl gradient-brand p-5 text-white shadow-brand">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.25),transparent_55%)]" />
        <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-amber-400/20 blur-2xl" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-white/80">
              {today.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
            </span>
            <h2 className="text-xl sm:text-2xl font-bold">HRMS Command Center</h2>
            <p className="text-sm text-white/80 max-w-lg">
              <span className="font-semibold text-white">{kpis.total} employees</span> across {kpis.departments} departments ·
              <span className="font-semibold text-white"> {kpis.attendancePct}% present today</span> ·
              <span className="font-semibold text-white"> {kpis.pendingLeaves} leave requests</span> pending ·
              <span className="font-semibold text-white"> {kpis.openPositions} open positions</span>
            </p>
          </div>
          <div className="flex gap-2">
            <div className="rounded-xl bg-white/15 px-4 py-2 backdrop-blur-sm">
              <p className="text-[10px] uppercase tracking-wide text-white/70">Health Score</p>
              <p className="text-2xl font-bold">78<span className="text-sm text-white/70">/100</span></p>
            </div>
            <div className="rounded-xl bg-white/15 px-4 py-2 backdrop-blur-sm">
              <p className="text-[10px] uppercase tracking-wide text-white/70">Satisfaction</p>
              <p className="text-2xl font-bold">{kpis.satisfactionScore}<span className="text-sm text-white/70">/5</span></p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* KPI cards row 1 */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="Total Employees" value={kpis.total} icon={Users} gradient="brand" subtitle={`${kpis.active} active`} delay={0} />
        <StatCard title="Present Today" value={`${kpis.attendancePct}%`} icon={UserCheck} gradient="teal" subtitle={`${kpis.presentToday} checked in · ${kpis.lateToday} late`} delay={0.05} />
        <StatCard title="On Leave" value={kpis.onLeave} icon={Plane} gradient="amber" subtitle={`${kpis.pendingLeaves} pending approval`} delay={0.1} />
        <StatCard title="Open Positions" value={kpis.openPositions} icon={Briefcase} gradient="violet" subtitle={`${kpis.totalApplicants} applicants`} delay={0.15} />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="Monthly Payroll" value={formatCurrency(kpis.totalPayroll / 12, "INR", true)} icon={DollarSign} gradient="amber" subtitle="Annual: " delay={0.2} />
        <StatCard title="Avg Performance" value={`${kpis.avgPerfScore}/100`} icon={TrendingUp} gradient="brand" subtitle={`${kpis.promotionCandidates} promotion candidates`} delay={0.25} />
        <StatCard title="Avg Rating" value={`${kpis.avgRating}★`} icon={Star} gradient="violet" subtitle="Employee rating" delay={0.3} />
        <StatCard title="Attrition Rate" value={`${kpis.attritionRate}%`} icon={UserX} gradient="rose" subtitle="vs 12% industry avg" delay={0.35} />
      </div>

      {/* Charts row */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Headcount growth */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Headcount Growth</CardTitle>
            <CardDescription className="text-xs">Hires vs exits over 12 months</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={dist.headcountGrowth} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="hcGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="oklch(0.62 0.15 162)" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="oklch(0.62 0.15 162)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0 0 / 0.5)" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} domain={[60, 90]} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.9 0 0)", fontSize: 12 }} />
                <Area type="monotone" dataKey="count" stroke="oklch(0.62 0.15 162)" strokeWidth={2.5} fill="url(#hcGrad)" name="Headcount" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Department distribution */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">By Department</CardTitle>
            <CardDescription className="text-xs">Workforce distribution</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={dist.deptDist} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={2} stroke="none">
                  {dist.deptDist.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.9 0 0)", fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-2 grid grid-cols-2 gap-1">
              {dist.deptDist.map((d, i) => (
                <div key={d.name} className="flex items-center gap-1.5 text-xs">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                  <span className="text-muted-foreground truncate">{d.name}</span>
                  <span className="ml-auto font-medium tabular-nums">{d.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Today's snapshot + AI insights */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Today's attendance snapshot */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2"><Clock className="h-4 w-4 text-primary" /> Today's Attendance</CardTitle>
            <CardDescription className="text-xs">Live workforce status</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg bg-emerald-500/10 p-2">
                <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">{kpis.presentToday}</p>
                <p className="text-[10px] text-muted-foreground">Present</p>
              </div>
              <div className="rounded-lg bg-amber-500/10 p-2">
                <p className="text-lg font-bold text-amber-600 dark:text-amber-400">{kpis.lateToday}</p>
                <p className="text-[10px] text-muted-foreground">Late</p>
              </div>
              <div className="rounded-lg bg-rose-500/10 p-2">
                <p className="text-lg font-bold text-rose-600 dark:text-rose-400">{kpis.absentToday}</p>
                <p className="text-[10px] text-muted-foreground">Absent</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Progress value={kpis.attendancePct} className="h-2" />
              <span className="text-xs font-semibold tabular-nums">{kpis.attendancePct}%</span>
            </div>
            <ScrollArea className="h-32">
              <div className="space-y-1">
                {todayAtt.slice(0, 8).map((a) => (
                  <div key={a.id} className="flex items-center gap-2 py-1">
                    <Avatar className="h-6 w-6">
                      <AvatarFallback className={cn("text-[8px] font-semibold", a.avatarColor)}>{initials(a.employeeName)}</AvatarFallback>
                    </Avatar>
                    <span className="text-xs truncate flex-1">{a.employeeName}</span>
                    <StatusBadge tone={a.status === "Present" ? "success" : a.status === "Late" ? "warning" : a.status === "WFH" ? "info" : "danger"} size="sm">{a.status}</StatusBadge>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Birthdays & Anniversaries */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2"><Cake className="h-4 w-4 text-amber-500" /> Celebrations Today</CardTitle>
            <CardDescription className="text-xs">Birthdays & work anniversaries</CardDescription>
          </CardHeader>
          <CardContent>
            {kpis.birthdays.length === 0 && kpis.anniversaries.length === 0 ? (
              <div className="py-8 text-center text-sm text-muted-foreground">
                <Cake className="h-8 w-8 mx-auto mb-2 opacity-30" />
                <p>No celebrations today</p>
                <p className="text-xs">Check back tomorrow!</p>
              </div>
            ) : (
              <div className="space-y-2">
                {kpis.birthdays.map(e => (
                  <div key={`bd-${e.id}`} className="flex items-center gap-2 rounded-lg bg-amber-500/5 p-2">
                    <Avatar className="h-7 w-7"><AvatarFallback className={cn("text-[9px] font-semibold", e.avatarColor)}>{initials(`${e.firstName} ${e.lastName}`)}</AvatarFallback></Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium truncate">{e.firstName} {e.lastName}</p>
                      <p className="text-[10px] text-muted-foreground">🎂 Birthday</p>
                    </div>
                    <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-300 border-0 text-[9px]">{e.department}</Badge>
                  </div>
                ))}
                {kpis.anniversaries.map(e => (
                  <div key={`an-${e.id}`} className="flex items-center gap-2 rounded-lg bg-emerald-500/5 p-2">
                    <Avatar className="h-7 w-7"><AvatarFallback className={cn("text-[9px] font-semibold", e.avatarColor)}>{initials(`${e.firstName} ${e.lastName}`)}</AvatarFallback></Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium truncate">{e.firstName} {e.lastName}</p>
                      <p className="text-[10px] text-muted-foreground">🎉 {new Date().getFullYear() - new Date(e.joinDate).getFullYear()} years at SupaBuyer</p>
                    </div>
                    <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-0 text-[9px]">{e.role}</Badge>
                  </div>
                ))}
              </div>
            )}
            <div className="mt-3 pt-3 border-t">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">Upcoming this week</p>
              <div className="space-y-1">
                {EMPLOYEES.filter(e => {
                  const today = new Date()
                  const bd = new Date(today.getFullYear(), parseInt(e.birthday.split("-")[0]) - 1, parseInt(e.birthday.split("-")[1]))
                  const diff = (bd.getTime() - today.getTime()) / 86400000
                  return diff > 0 && diff <= 7
                }).slice(0, 3).map(e => (
                  <div key={`up-${e.id}`} className="flex items-center gap-2 text-xs">
                    <span className="text-muted-foreground">{e.firstName} {e.lastName}</span>
                    <span className="ml-auto text-amber-600 dark:text-amber-400">🎂 {e.birthday}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Open positions */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2"><Briefcase className="h-4 w-4 text-violet-500" /> Open Positions</CardTitle>
            <CardDescription className="text-xs">Active recruitment</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-56">
              <div className="space-y-2">
                {JOB_POSTINGS.filter(j => j.status === "Open").map(job => (
                  <div key={job.id} className="rounded-lg border border-border/50 p-2.5 hover:bg-muted/40 transition-colors">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold truncate">{job.title}</p>
                        <p className="text-[10px] text-muted-foreground">{job.department} · {job.location}</p>
                      </div>
                      <StatusBadge tone={job.urgency === "Critical" ? "danger" : job.urgency === "High" ? "warning" : "neutral"} size="sm">{job.urgency}</StatusBadge>
                    </div>
                    <div className="mt-1.5 flex items-center gap-3 text-[10px] text-muted-foreground">
                      <span>{job.applicants} applicants</span>
                      <span>· {job.shortlisted} shortlisted</span>
                      <span>· {job.interviewed} interviewed</span>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      {/* AI Insights */}
      <Card className="relative overflow-hidden border-primary/30">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-amber-500/5 to-transparent" />
        <CardHeader className="relative pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg gradient-brand"><Award className="h-4 w-4 text-white" /></div>
            AI-Powered HR Insights
            <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-300 border-0 text-[9px]">GPT-5.5</Badge>
          </CardTitle>
          <CardDescription className="text-xs">Predictive analytics & recommendations</CardDescription>
        </CardHeader>
        <CardContent className="relative">
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {insights.map((ins, i) => {
              const Icon = aiIconMap[ins.icon] || Activity
              return (
                <motion.div key={ins.type} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                  className={cn("rounded-xl border p-3", aiToneMap[ins.tone])}>
                  <div className="flex items-center gap-2 mb-1.5">
                    <Icon className="h-4 w-4 shrink-0" />
                    <p className="text-xs font-semibold">{ins.title}</p>
                  </div>
                  <p className="text-[11px] text-muted-foreground leading-relaxed mb-2">{ins.desc}</p>
                  <button className="text-[11px] font-medium text-primary hover:underline flex items-center gap-0.5">
                    {ins.action} <ChevronRight className="h-3 w-3" />
                  </button>
                </motion.div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
