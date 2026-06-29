"use client"

import * as React from "react"
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Area, AreaChart, RadialBar, RadialBarChart } from "recharts"
import { motion } from "framer-motion"
import { toast } from "sonner"
import {
  Network, Clock, Plane, TrendingUp, Briefcase, Shield, CheckCircle2, XCircle,
  ChevronRight, ChevronDown, Users, Building2, Star, Award, Calendar, Plus,
  Check, UserCheck, UserX, AlertTriangle, GraduationCap, DollarSign, Copy, Trash2, Edit,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { StatCard } from "@/components/ui/stat-card"
import { StatusBadge } from "@/components/ui/status-badge"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Switch } from "@/components/ui/switch"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { KanbanBoard, type KanbanColumn } from "@/components/crm/kanban-board"
import {
  EMPLOYEES, DEPARTMENTS, LEAVE_REQUESTS, PERFORMANCE_REVIEWS, JOB_POSTINGS, APPLICANTS,
  TRAINING_PROGRAMS, ROLES, PERMISSION_MODULES, PERMISSION_ACTIONS, PERMISSION_MATRIX,
  generateTodayAttendance, getWorkforceDistributions, getHRKPIs, type Employee, type Applicant,
} from "@/lib/hrms-data"
import { formatCurrency, formatDate, formatRelative, initials } from "@/lib/format"
import { cn } from "@/lib/utils"

const PIE_COLORS = ["oklch(0.62 0.15 162)", "oklch(0.75 0.16 80)", "oklch(0.6 0.18 300)", "oklch(0.65 0.2 30)", "oklch(0.6 0.13 230)", "oklch(0.7 0.17 195)", "oklch(0.72 0.21 350)", "oklch(0.68 0.14 145)"]

// ============================================================
// ORG CHART
// ============================================================
export function HRMSOrgChart() {
  const [expanded, setExpanded] = React.useState<Set<string>>(new Set(["e1", "e2", "e3", "e4", "e5", "e6"]))
  const [view, setView] = React.useState<"tree" | "dept">("tree")

  const toggle = (id: string) => {
    setExpanded(prev => { const n = new Set(prev); if (n.has(id)) n.delete(id); else n.add(id); return n })
  }

  const ceo = EMPLOYEES.find(e => e.role === "CEO")!

  const getReports = (id: string) => EMPLOYEES.filter(e => e.managerId === id)

  function Node({ emp, depth }: { emp: Employee; depth: number }) {
    const reports = getReports(emp.id)
    const isExpanded = expanded.has(emp.id)
    const dept = DEPARTMENTS.find(d => d.id === emp.departmentId)
    return (
      <div className="relative" style={{ marginLeft: depth > 0 ? 24 : 0 }}>
        {depth > 0 && <div className="absolute -left-3 top-6 h-px w-3 bg-border" />}
        <div className="relative">
          <motion.div initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.2 }}
            className="flex items-center gap-2.5 rounded-xl border border-border/60 bg-card p-2.5 hover:border-primary/30 hover:shadow-sm transition-all">
            {reports.length > 0 && (
              <button onClick={() => toggle(emp.id)} className="flex h-5 w-5 items-center justify-center rounded hover:bg-muted shrink-0">
                <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", !isExpanded && "-rotate-90")} />
              </button>
            )}
            <Avatar className="h-8 w-8 shrink-0">
              <AvatarFallback className={cn("text-[10px] font-semibold", emp.avatarColor)}>{initials(`${emp.firstName} ${emp.lastName}`)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <p className="text-xs font-semibold truncate">{emp.firstName} {emp.lastName}</p>
                {dept && <span className={cn("h-1.5 w-1.5 rounded-full", dept.color)} />}
              </div>
              <p className="text-[10px] text-muted-foreground truncate">{emp.role}</p>
            </div>
            <div className="flex items-center gap-1.5">
              {reports.length > 0 && <Badge variant="secondary" className="text-[9px] h-4 px-1">{reports.length}</Badge>}
              <span className={cn("h-2 w-2 rounded-full", emp.status === "Active" ? "bg-emerald-500" : emp.status === "Remote" ? "bg-sky-500" : "bg-amber-500")} />
            </div>
          </motion.div>
          {isExpanded && reports.length > 0 && (
            <div className="mt-1 space-y-1 border-l border-border/60 ml-4 pl-2">
              {reports.map(r => <Node key={r.id} emp={r} depth={depth + 1} />)}
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold">Organizational Structure</h3>
          <p className="text-xs text-muted-foreground">Interactive reporting hierarchy · {EMPLOYEES.length} employees · {DEPARTMENTS.length} departments</p>
        </div>
        <Tabs value={view} onValueChange={(v) => setView(v as "tree" | "dept")}>
          <TabsList className="h-8">
            <TabsTrigger value="tree" className="text-xs">Tree View</TabsTrigger>
            <TabsTrigger value="dept" className="text-xs">Department View</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {view === "tree" ? (
        <Card>
          <CardContent className="p-4">
            <ScrollArea className="h-[600px] pr-4">
              <Node emp={ceo} depth={0} />
            </ScrollArea>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {DEPARTMENTS.map(dept => {
            const head = EMPLOYEES.find(e => e.id === dept.headId)
            const members = EMPLOYEES.filter(e => e.departmentId === dept.id)
            return (
              <Card key={dept.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className={cn("h-3 w-3 rounded-lg", dept.color)} />
                      <h4 className="text-sm font-semibold">{dept.name}</h4>
                    </div>
                    <Badge variant="secondary" className="text-[10px]">{members.length}</Badge>
                  </div>
                  {head && (
                    <div className="flex items-center gap-2 mb-2 pb-2 border-b">
                      <Avatar className="h-7 w-7"><AvatarFallback className={cn("text-[9px] font-semibold", head.avatarColor)}>{initials(`${head.firstName} ${head.lastName}`)}</AvatarFallback></Avatar>
                      <div><p className="text-xs font-medium">{head.firstName} {head.lastName}</p><p className="text-[10px] text-muted-foreground">Dept Head</p></div>
                    </div>
                  )}
                  <div className="space-y-1 max-h-32 overflow-y-auto">
                    {members.filter(m => m.id !== dept.headId).slice(0, 6).map(m => (
                      <div key={m.id} className="flex items-center gap-2 py-1">
                        <Avatar className="h-5 w-5"><AvatarFallback className={cn("text-[8px] font-semibold", m.avatarColor)}>{initials(`${m.firstName} ${m.lastName}`)}</AvatarFallback></Avatar>
                        <span className="text-[11px] truncate">{m.firstName} {m.lastName}</span>
                        <span className="text-[10px] text-muted-foreground truncate ml-auto">{m.role}</span>
                      </div>
                    ))}
                    {members.length > 7 && <p className="text-[10px] text-muted-foreground text-center pt-1">+{members.length - 7} more</p>}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ============================================================
// ATTENDANCE
// ============================================================
export function HRMSAttendance() {
  const records = React.useMemo(() => generateTodayAttendance(), [])
  const [tab, setTab] = React.useState("today")
  const kpis = getHRKPIs()
  const dist = getWorkforceDistributions()
  const present = records.filter(r => r.status === "Present" || r.status === "WFH").length
  const late = records.filter(r => r.status === "Late").length
  const absent = records.filter(r => r.status === "Absent").length

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard title="Present Today" value={present} icon={UserCheck} gradient="brand" subtitle={`${kpis.attendancePct}% rate`} />
        <StatCard title="Late Arrivals" value={late} icon={Clock} gradient="amber" subtitle="After 9:30 AM" />
        <StatCard title="Absent" value={absent} icon={UserX} gradient="rose" subtitle="No show" />
        <StatCard title="Avg Hours" value="8.2h" icon={Clock} gradient="teal" subtitle="This week" />
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Weekly Attendance Trend</CardTitle>
          <CardDescription className="text-xs">Present vs late vs absent</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={dist.attendanceTrend} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0 0 / 0.5)" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 11 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.9 0 0)", fontSize: 12 }} />
              <Bar dataKey="present" stackId="a" fill="oklch(0.62 0.15 162)" name="Present" radius={[0, 0, 0, 0]} />
              <Bar dataKey="late" stackId="a" fill="oklch(0.75 0.16 80)" name="Late" />
              <Bar dataKey="absent" stackId="a" fill="oklch(0.65 0.2 30)" name="Absent" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2 flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base">Today's Attendance Log</CardTitle>
            <CardDescription className="text-xs">{records.length} employees · Live tracking</CardDescription>
          </div>
          <Button size="sm" variant="outline" className="gap-1.5 h-8" onClick={() => toast.success("Attendance report exported")}><Clock className="h-3.5 w-3.5" /> Export</Button>
        </CardHeader>
        <CardContent className="p-0">
          <div className="max-h-[400px] overflow-y-auto">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-muted/40 backdrop-blur-sm border-b">
                <tr>
                  {["Employee", "Department", "Check In", "Check Out", "Hours", "Status"].map(h => (
                    <th key={h} className="px-4 py-2 text-left text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y">
                {records.map(r => (
                  <tr key={r.id} className="hover:bg-muted/30">
                    <td className="px-4 py-2">
                      <div className="flex items-center gap-2">
                        <Avatar className="h-6 w-6"><AvatarFallback className={cn("text-[8px] font-semibold", r.avatarColor)}>{initials(r.employeeName)}</AvatarFallback></Avatar>
                        <span className="text-xs font-medium">{r.employeeName}</span>
                      </div>
                    </td>
                    <td className="px-4 py-2 text-xs text-muted-foreground">{r.department}</td>
                    <td className="px-4 py-2 text-xs font-mono">{r.checkIn || "—"}</td>
                    <td className="px-4 py-2 text-xs font-mono">{r.checkOut || "—"}</td>
                    <td className="px-4 py-2 text-xs tabular-nums">{r.hours > 0 ? `${r.hours.toFixed(1)}h` : "—"}</td>
                    <td className="px-4 py-2">
                      <StatusBadge tone={r.status === "Present" ? "success" : r.status === "Late" ? "warning" : r.status === "WFH" ? "info" : r.status === "Absent" ? "danger" : "neutral"} size="sm">{r.status}</StatusBadge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// ============================================================
// LEAVE MANAGEMENT
// ============================================================
export function HRMSLeave() {
  const [requests, setRequests] = React.useState(LEAVE_REQUESTS)
  const [filter, setFilter] = React.useState("all")

  const act = (id: string, approve: boolean) => {
    setRequests(prev => prev.map(r => r.id === id ? { ...r, status: approve ? "Approved" : "Rejected" } : r))
    toast.success(`Leave ${approve ? "approved" : "rejected"}`)
  }

  const filtered = filter === "all" ? requests : requests.filter(r => r.status.toLowerCase() === filter)
  const pending = requests.filter(r => r.status === "Pending").length

  // Sample leave balance (for logged-in employee)
  const myBalance = { casual: 8, sick: 6, earned: 15, wfh: 5 }
  const balanceData = [
    { name: "Casual", balance: myBalance.casual, total: 12, fill: "oklch(0.62 0.15 162)" },
    { name: "Sick", balance: myBalance.sick, total: 12, fill: "oklch(0.65 0.2 30)" },
    { name: "Earned", balance: myBalance.earned, total: 21, fill: "oklch(0.75 0.16 80)" },
    { name: "WFH", balance: myBalance.wfh, total: 10, fill: "oklch(0.6 0.13 230)" },
  ]

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard title="Pending Approvals" value={pending} icon={Clock} gradient="amber" subtitle="Awaiting review" />
        <StatCard title="Approved (Month)" value={requests.filter(r => r.status === "Approved").length} icon={CheckCircle2} gradient="brand" subtitle="Leave requests" />
        <StatCard title="On Leave Today" value={3} icon={Plane} gradient="violet" subtitle="Active leave" />
        <StatCard title="Avg Leave/Employee" value="6.2 days" icon={Calendar} gradient="teal" subtitle="This year" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* My leave balance */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">My Leave Balance</CardTitle>
            <CardDescription className="text-xs">Available days by type</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {balanceData.map(b => (
                <div key={b.name}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium">{b.name} Leave</span>
                    <span className="text-xs tabular-nums"><span className="font-bold">{b.balance}</span> / {b.total} days</span>
                  </div>
                  <Progress value={(b.balance / b.total) * 100} className="h-2" />
                </div>
              ))}
            </div>
            <Button size="sm" className="w-full mt-4 gradient-brand text-white gap-1.5" onClick={() => toast.info("Leave request form opened")}>
              <Plus className="h-3.5 w-3.5" /> Request Leave
            </Button>
          </CardContent>
        </Card>

        {/* Leave requests */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2 flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">Leave Requests</CardTitle>
              <CardDescription className="text-xs">Approval workflow</CardDescription>
            </div>
            <Tabs value={filter} onValueChange={setFilter}>
              <TabsList className="h-8">
                <TabsTrigger value="all" className="text-xs">All</TabsTrigger>
                <TabsTrigger value="pending" className="text-xs">Pending</TabsTrigger>
                <TabsTrigger value="approved" className="text-xs">Approved</TabsTrigger>
                <TabsTrigger value="rejected" className="text-xs">Rejected</TabsTrigger>
              </TabsList>
            </Tabs>
          </CardHeader>
          <CardContent className="p-0">
            <div className="max-h-[400px] overflow-y-auto px-4 pb-4">
              <div className="space-y-2">
                {filtered.map(r => (
                  <div key={r.id} className="rounded-xl border border-border/50 p-3 hover:bg-muted/30 transition-colors">
                    <div className="flex items-start gap-3">
                      <Avatar className="h-8 w-8 shrink-0"><AvatarFallback className={cn("text-[10px] font-semibold", r.avatarColor)}>{initials(r.employeeName)}</AvatarFallback></Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-semibold">{r.employeeName}</p>
                          <StatusBadge tone={r.status === "Approved" ? "success" : r.status === "Rejected" ? "danger" : "warning"} size="sm">{r.status}</StatusBadge>
                        </div>
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          <Badge variant="outline" className="text-[9px] py-0">{r.type}</Badge>
                          <span className="text-[10px] text-muted-foreground">{r.days} day{r.days > 1 ? "s" : ""} · {formatDate(r.startDate, "MMM d")} - {formatDate(r.endDate, "MMM d")}</span>
                        </div>
                        <p className="text-[11px] text-muted-foreground mt-1">{r.reason}</p>
                        {r.status === "Pending" && (
                          <div className="flex gap-2 mt-2">
                            <Button size="sm" variant="outline" className="h-6 gap-1 text-[10px] text-emerald-600 border-emerald-500/30 hover:bg-emerald-500/10" onClick={() => act(r.id, true)}><Check className="h-3 w-3" /> Approve</Button>
                            <Button size="sm" variant="outline" className="h-6 gap-1 text-[10px] text-rose-600 border-rose-500/30 hover:bg-rose-500/10" onClick={() => act(r.id, false)}><XCircle className="h-3 w-3" /> Reject</Button>
                          </div>
                        )}
                        {r.status !== "Pending" && <p className="text-[10px] text-muted-foreground mt-1">Approved by {r.approver}</p>}
                      </div>
                    </div>
                  </div>
                ))}
                {filtered.length === 0 && <p className="text-xs text-muted-foreground text-center py-8">No requests found</p>}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

// ============================================================
// PERFORMANCE
// ============================================================
export function HRMSPerformance() {
  const dist = getWorkforceDistributions()
  const topPerformers = [...EMPLOYEES].sort((a, b) => b.performanceScore - a.performanceScore).slice(0, 8)

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard title="Avg Performance" value="74/100" icon={TrendingUp} gradient="brand" subtitle="Company-wide" />
        <StatCard title="Top Performers" value={EMPLOYEES.filter(e => e.performanceScore > 80).length} icon={Award} gradient="amber" subtitle="Score > 80" />
        <StatCard title="Reviews Pending" value={PERFORMANCE_REVIEWS.filter(r => r.status === "Pending").length} icon={Clock} gradient="violet" subtitle="Awaiting review" />
        <StatCard title="Promotion Candidates" value={EMPLOYEES.filter(e => e.performanceScore > 80).length} icon={Star} gradient="teal" subtitle="Recommended" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">Performance Distribution</CardTitle><CardDescription className="text-xs">Score ranges across workforce</CardDescription></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={[
                { range: "0-40", count: EMPLOYEES.filter(e => e.performanceScore < 40).length },
                { range: "40-60", count: EMPLOYEES.filter(e => e.performanceScore >= 40 && e.performanceScore < 60).length },
                { range: "60-75", count: EMPLOYEES.filter(e => e.performanceScore >= 60 && e.performanceScore < 75).length },
                { range: "75-85", count: EMPLOYEES.filter(e => e.performanceScore >= 75 && e.performanceScore < 85).length },
                { range: "85+", count: EMPLOYEES.filter(e => e.performanceScore >= 85).length },
              ]} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0 0 / 0.5)" vertical={false} />
                <XAxis dataKey="range" tick={{ fontSize: 11 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.9 0 0)", fontSize: 12 }} />
                <Bar dataKey="count" fill="oklch(0.62 0.15 162)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">Top Performers</CardTitle><CardDescription className="text-xs">Highest performance scores</CardDescription></CardHeader>
          <CardContent className="p-0">
            <div className="px-4 pb-3 space-y-1.5 max-h-[240px] overflow-y-auto">
              {topPerformers.map((e, i) => (
                <div key={e.id} className="flex items-center gap-2 py-1.5 border-b border-border/40 last:border-0">
                  <span className={cn("flex h-5 w-5 items-center justify-center rounded text-[10px] font-bold", i === 0 ? "bg-amber-500/20 text-amber-600 dark:text-amber-400" : "bg-muted text-muted-foreground")}>{i + 1}</span>
                  <Avatar className="h-6 w-6"><AvatarFallback className={cn("text-[8px] font-semibold", e.avatarColor)}>{initials(`${e.firstName} ${e.lastName}`)}</AvatarFallback></Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium truncate">{e.firstName} {e.lastName}</p>
                    <p className="text-[10px] text-muted-foreground truncate">{e.role}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold tabular-nums">{e.performanceScore}</p>
                    <div className="flex">{[1,2,3,4,5].map(n => <Star key={n} className={cn("h-2.5 w-2.5", n <= Math.round(e.rating) ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30")} />)}</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-2 flex-row items-center justify-between">
          <div><CardTitle className="text-base">Performance Reviews</CardTitle><CardDescription className="text-xs">Quarterly & annual review cycle</CardDescription></div>
          <Button size="sm" className="gradient-brand text-white gap-1.5 h-8" onClick={() => toast.info("New review cycle")}><Plus className="h-3.5 w-3.5" /> New Review</Button>
        </CardHeader>
        <CardContent className="p-0">
          <div className="max-h-[300px] overflow-y-auto">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-muted/40 border-b">
                <tr>{["Employee", "Period", "Score", "Goals", "Reviewer", "Status", "Action"].map(h => <th key={h} className="px-4 py-2 text-left text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y">
                {PERFORMANCE_REVIEWS.map(r => (
                  <tr key={r.id} className="hover:bg-muted/30">
                    <td className="px-4 py-2">
                      <div className="flex items-center gap-2">
                        <Avatar className="h-6 w-6"><AvatarFallback className={cn("text-[8px] font-semibold", r.avatarColor)}>{initials(r.employeeName)}</AvatarFallback></Avatar>
                        <span className="text-xs font-medium">{r.employeeName}</span>
                      </div>
                    </td>
                    <td className="px-4 py-2 text-xs">{r.period}</td>
                    <td className="px-4 py-2"><span className={cn("text-xs font-bold", r.score > 80 ? "text-emerald-600 dark:text-emerald-400" : r.score > 60 ? "text-amber-600 dark:text-amber-400" : "text-rose-600 dark:text-rose-400")}>{r.score}</span></td>
                    <td className="px-4 py-2 text-xs tabular-nums">{r.goalsAchieved}/{r.goalsTotal}</td>
                    <td className="px-4 py-2 text-xs text-muted-foreground">{r.reviewer}</td>
                    <td className="px-4 py-2"><StatusBadge tone={r.status === "Completed" ? "success" : r.status === "In Progress" ? "warning" : "neutral"} size="sm">{r.status}</StatusBadge></td>
                    <td className="px-4 py-2"><Button size="sm" variant="ghost" className="h-6 text-[10px]" onClick={() => toast.info("Opening review")}>View</Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// ============================================================
// RECRUITMENT
// ============================================================
export function HRMSRecruitment() {
  const stages = ["Applied", "Screening", "Interview", "Offer", "Hired", "Rejected"]
  const stageColors: Record<string, string> = {
    Applied: "bg-muted-foreground", Screening: "bg-sky-500", Interview: "bg-amber-500", Offer: "bg-violet-500", Hired: "bg-emerald-500", Rejected: "bg-rose-500",
  }
  const [applicants, setApplicants] = React.useState<Applicant[]>(APPLICANTS)

  const moveApplicant = (id: string, _from: string, to: string) => {
    setApplicants(aps => aps.map(a => a.id === id ? { ...a, stage: to as Applicant["stage"] } : a))
    const ap = applicants.find(a => a.id === id)
    toast.success(`${ap?.name || "Applicant"} moved to ${to}`)
  }

  const columns: KanbanColumn<Applicant>[] = stages.map(stage => ({
    id: stage,
    title: stage,
    color: stageColors[stage],
    items: applicants.filter(a => a.stage === stage),
  }))

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard title="Open Positions" value={JOB_POSTINGS.filter(j => j.status === "Open").length} icon={Briefcase} gradient="brand" subtitle="Active hiring" />
        <StatCard title="Total Applicants" value={applicants.length} icon={Users} gradient="amber" subtitle="All positions" />
        <StatCard title="Interviews" value={applicants.filter(a => a.stage === "Interview").length} icon={UserCheck} gradient="violet" subtitle="In progress" />
        <StatCard title="Offers Made" value={applicants.filter(a => a.stage === "Offer" || a.stage === "Hired").length} icon={Award} gradient="teal" subtitle="This quarter" />
      </div>

      {/* Hiring funnel — drag & drop Kanban */}
      <Card>
        <CardHeader className="pb-2 flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base">Hiring Pipeline</CardTitle>
            <CardDescription className="text-xs">Drag applicants across stages to update their status</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <KanbanBoard
            columns={columns}
            onMove={moveApplicant}
            renderItem={(a) => (
              <div className="group cursor-grab active:cursor-grabbing rounded-lg border border-border/60 bg-card p-2.5 shadow-sm transition-all hover:shadow-md hover:border-primary/30">
                <div className="flex items-center gap-2">
                  <Avatar className="h-6 w-6 shrink-0"><AvatarFallback className={cn("text-[8px] font-semibold", a.avatarColor)}>{initials(a.name)}</AvatarFallback></Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-semibold truncate">{a.name}</p>
                    <p className="text-[9px] text-muted-foreground truncate">{a.position}</p>
                  </div>
                </div>
                <div className="mt-1.5 flex items-center justify-between">
                  <span className="text-[9px] text-muted-foreground">{a.experience}y exp</span>
                  <div className="flex">{[1,2,3,4,5].map(n => <Star key={n} className={cn("h-2 w-2", n <= Math.round(a.rating) ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30")} />)}</div>
                </div>
                <div className="mt-1.5 flex items-center gap-1.5 pt-1.5 border-t border-border/40">
                  <Badge variant="outline" className="text-[8px] py-0 px-1">{a.source}</Badge>
                  <span className="text-[8px] text-muted-foreground ml-auto">{formatRelative(a.appliedOn)}</span>
                </div>
              </div>
            )}
            renderColumnHeader={(col) => (
              <div className="flex items-center justify-between px-3 py-2.5 border-b border-border/50 bg-muted/30">
                <div className="flex items-center gap-2">
                  <span className={cn("h-2 w-2 rounded-full", col.color)} />
                  <span className="text-sm font-semibold">{col.title}</span>
                  <Badge variant="secondary" className="text-[10px] h-4 px-1.5">{col.items.length}</Badge>
                </div>
              </div>
            )}
          />
        </CardContent>
      </Card>

      {/* Job postings */}
      <Card>
        <CardHeader className="pb-2 flex-row items-center justify-between">
          <div><CardTitle className="text-base">Job Postings</CardTitle><CardDescription className="text-xs">Active and on-hold positions</CardDescription></div>
          <Button size="sm" className="gradient-brand text-white gap-1.5 h-8" onClick={() => toast.info("New job posting")}><Plus className="h-3.5 w-3.5" /> Post Job</Button>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y">
            {JOB_POSTINGS.map(job => (
              <div key={job.id} className="flex items-center gap-3 px-4 py-3 hover:bg-muted/30">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10"><Briefcase className="h-4 w-4 text-primary" /></div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-semibold truncate">{job.title}</p>
                    <StatusBadge tone={job.urgency === "Critical" ? "danger" : job.urgency === "High" ? "warning" : "neutral"} size="sm">{job.urgency}</StatusBadge>
                  </div>
                  <p className="text-[10px] text-muted-foreground">{job.department} · {job.location} · {job.type}</p>
                </div>
                <div className="hidden sm:flex items-center gap-4 text-[10px] text-muted-foreground">
                  <div className="text-center"><p className="font-bold text-foreground">{job.applicants}</p><p>applied</p></div>
                  <div className="text-center"><p className="font-bold text-foreground">{job.shortlisted}</p><p>shortlisted</p></div>
                  <div className="text-center"><p className="font-bold text-foreground">{job.interviewed}</p><p>interviewed</p></div>
                  <div className="text-center"><p className="font-bold text-emerald-600 dark:text-emerald-400">{job.offered}</p><p>offered</p></div>
                </div>
                <StatusBadge tone={job.status === "Open" ? "success" : job.status === "On Hold" ? "warning" : "neutral"} size="sm">{job.status}</StatusBadge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// ============================================================
// HR ANALYTICS
// ============================================================
export function HRMSAnalytics() {
  const dist = getWorkforceDistributions()
  const kpis = getHRKPIs()

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard title="Headcount" value={kpis.total} icon={Users} gradient="brand" change={5.1} changeLabel="vs last year" />
        <StatCard title="Attrition Rate" value={`${kpis.attritionRate}%`} icon={UserX} gradient="rose" change={-2.3} changeLabel="vs last quarter" />
        <StatCard title="Avg Tenure" value="3.2 yrs" icon={Clock} gradient="amber" subtitle="Employee retention" />
        <StatCard title="Diversity" value="38%" icon={Users} gradient="violet" subtitle="Female workforce" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">Gender Distribution</CardTitle><CardDescription className="text-xs">Workforce diversity</CardDescription></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={dist.genderDist} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={3} stroke="none">
                  {dist.genderDist.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.9 0 0)", fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex justify-center gap-4">
              {dist.genderDist.map((g, i) => (
                <div key={g.name} className="flex items-center gap-1.5 text-xs">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: PIE_COLORS[i] }} />
                  <span className="text-muted-foreground">{g.name}</span>
                  <span className="font-semibold">{g.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">Age Distribution</CardTitle><CardDescription className="text-xs">By age group</CardDescription></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={dist.ageBuckets} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0 0 / 0.5)" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.9 0 0)", fontSize: 12 }} />
                <Bar dataKey="value" fill="oklch(0.75 0.16 80)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">Salary by Department</CardTitle><CardDescription className="text-xs">Average annual CTC</CardDescription></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={dist.salaryByDept} layout="vertical" margin={{ top: 5, right: 5, left: 20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0 0 / 0.5)" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 10 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} tickFormatter={(v) => v >= 100000 ? `₹${(v / 100000).toFixed(0)}L` : `₹${v}`} />
                <YAxis type="category" dataKey="dept" tick={{ fontSize: 10 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} width={80} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.9 0 0)", fontSize: 12 }} formatter={(v: number) => formatCurrency(v, "INR")} />
                <Bar dataKey="avg" fill="oklch(0.62 0.15 162)" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">Experience Distribution</CardTitle><CardDescription className="text-xs">Years of experience</CardDescription></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={dist.expBuckets} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0 0 / 0.5)" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.9 0 0)", fontSize: 12 }} />
                <Bar dataKey="value" fill="oklch(0.6 0.18 300)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Training programs */}
      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-base">Training & Development</CardTitle><CardDescription className="text-xs">Active learning programs</CardDescription></CardHeader>
        <CardContent className="p-0">
          <div className="divide-y">
            {TRAINING_PROGRAMS.map(t => (
              <div key={t.id} className="flex items-center gap-3 px-4 py-3 hover:bg-muted/30">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-500/10"><GraduationCap className="h-4 w-4 text-violet-500" /></div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold truncate">{t.title}</p>
                  <p className="text-[10px] text-muted-foreground">{t.category} · {t.instructor} · {t.hours}h · ⭐ {t.rating}</p>
                </div>
                <div className="hidden sm:flex items-center gap-3 text-[10px] text-muted-foreground">
                  <div className="text-center"><p className="font-bold text-foreground">{t.enrolled}</p><p>enrolled</p></div>
                  <div className="text-center"><p className="font-bold text-emerald-600 dark:text-emerald-400">{t.completed}</p><p>completed</p></div>
                </div>
                <div className="w-20"><Progress value={(t.completed / t.enrolled) * 100} className="h-1.5" /></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// ============================================================
// ROLES & ACCESS (RBAC)
// ============================================================
export function HRMSRoles() {
  const [matrix, setMatrix] = React.useState(PERMISSION_MATRIX)
  const [selectedRole, setSelectedRole] = React.useState("r3")

  const togglePermission = (roleId: string, module: string, action: string) => {
    setMatrix(prev => {
      const copy = { ...prev }
      const modulePerms = copy[roleId][module] || []
      if (modulePerms.includes(action)) {
        copy[roleId] = { ...copy[roleId], [module]: modulePerms.filter(a => a !== action) }
      } else {
        copy[roleId] = { ...copy[roleId], [module]: [...modulePerms, action] }
      }
      return copy
    })
    toast.success(`Permission updated`)
  }

  const role = ROLES.find(r => r.id === selectedRole)!

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard title="Total Roles" value={ROLES.length} icon={Shield} gradient="brand" subtitle={`${ROLES.filter(r => r.system).length} system roles`} />
        <StatCard title="Total Users" value={ROLES.reduce((s, r) => s + r.users, 0)} icon={Users} gradient="amber" subtitle="Assigned roles" />
        <StatCard title="Permission Modules" value={PERMISSION_MODULES.length} icon={Network} gradient="violet" subtitle="Across ecosystem" />
        <StatCard title="Custom Roles" value={ROLES.filter(r => !r.system).length} icon={Shield} gradient="teal" subtitle="User-defined" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Roles list */}
        <Card>
          <CardHeader className="pb-2 flex-row items-center justify-between">
            <CardTitle className="text-base">Roles</CardTitle>
            <Button size="sm" variant="outline" className="h-7 gap-1 text-xs" onClick={() => toast.info("New role dialog")}><Plus className="h-3 w-3" /> New</Button>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[400px]">
              <div className="px-2 pb-2 space-y-1">
                {ROLES.map(r => (
                  <button key={r.id} onClick={() => setSelectedRole(r.id)}
                    className={cn("w-full flex items-center gap-2 rounded-lg p-2 text-left transition-colors", selectedRole === r.id ? "bg-primary/10 ring-1 ring-primary/30" : "hover:bg-muted/40")}>
                    <div className={cn("flex h-7 w-7 items-center justify-center rounded-lg", r.color)}><Shield className="h-3.5 w-3.5" /></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold truncate">{r.name}</p>
                      <p className="text-[10px] text-muted-foreground truncate">{r.users} users</p>
                    </div>
                    {r.system && <Badge variant="outline" className="text-[8px] py-0 px-1">SYSTEM</Badge>}
                  </button>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Permission matrix */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2 flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <span className={cn("flex h-6 w-6 items-center justify-center rounded", role.color)}><Shield className="h-3 w-3" /></span>
                {role.name} — Permissions
              </CardTitle>
              <CardDescription className="text-xs">{role.description} · {role.users} users assigned</CardDescription>
            </div>
            <div className="flex gap-1">
              <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => toast.info("Duplicate role")}><Copy className="h-3.5 w-3.5" /></Button>
              <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => toast.info("Edit role")}><Edit className="h-3.5 w-3.5" /></Button>
              {!role.system && <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-rose-600" onClick={() => toast.warning("Delete role?")}><Trash2 className="h-3.5 w-3.5" /></Button>}
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="border-b bg-muted/30">
                  <tr>
                    <th className="px-3 py-2 text-left text-[10px] font-semibold uppercase tracking-wide text-muted-foreground sticky left-0 bg-muted/30">Module</th>
                    {PERMISSION_ACTIONS.map(a => <th key={a} className="px-2 py-2 text-center text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">{a}</th>)}
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {PERMISSION_MODULES.map(mod => (
                    <tr key={mod} className="hover:bg-muted/20">
                      <td className="px-3 py-2 font-medium sticky left-0 bg-card">{mod}</td>
                      {PERMISSION_ACTIONS.map(action => {
                        const has = (matrix[selectedRole]?.[mod] || []).includes(action)
                        return (
                          <td key={action} className="px-2 py-2 text-center">
                            <button onClick={() => togglePermission(selectedRole, mod, action)}
                              className={cn("inline-flex h-5 w-5 items-center justify-center rounded transition-colors",
                                has ? "bg-emerald-500 text-white" : "bg-muted hover:bg-muted-foreground/20")}>
                              {has && <Check className="h-3 w-3" />}
                            </button>
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="p-3 border-t flex items-center justify-between">
              <p className="text-[10px] text-muted-foreground">Click cells to toggle permissions · Changes apply to {role.users} users</p>
              <Button size="sm" className="gradient-brand text-white h-7 text-xs" onClick={() => toast.success("Permissions saved")}>Save Changes</Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* SupaBuyer ecosystem integration */}
      <Card className="relative overflow-hidden border-primary/20">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent" />
        <CardHeader className="relative pb-2">
          <CardTitle className="text-base flex items-center gap-2"><Network className="h-4 w-4 text-primary" /> SupaBuyer Ecosystem Access</CardTitle>
          <CardDescription className="text-xs">Single Sign-On (SSO) across SupaBuyer platform modules</CardDescription>
        </CardHeader>
        <CardContent className="relative">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
            {[
              { name: "CRM", icon: Users, connected: true },
              { name: "Invoice", icon: DollarSign, connected: true },
              { name: "Inventory", icon: Briefcase, connected: true },
              { name: "B2B Market", icon: Network, connected: true },
              { name: "Analytics", icon: TrendingUp, connected: true },
              { name: "Reports", icon: Award, connected: true },
              { name: "Admin", icon: Shield, connected: selectedRole === "r1" || selectedRole === "r2" },
            ].map(m => (
              <div key={m.name} className={cn("rounded-xl border p-3 text-center transition-colors", m.connected ? "border-primary/30 bg-primary/5" : "border-border/40 opacity-50")}>
                <m.icon className={cn("h-5 w-5 mx-auto mb-1", m.connected ? "text-primary" : "text-muted-foreground")} />
                <p className="text-[10px] font-medium">{m.name}</p>
                {m.connected ? <StatusBadge tone="success" size="sm">SSO</StatusBadge> : <StatusBadge tone="neutral" size="sm">Off</StatusBadge>}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
