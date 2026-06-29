"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { toast } from "sonner"
import {
  Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts"
import {
  CalendarClock, AlertCircle, ShieldAlert, DollarSign, ChevronRight, TrendingUp,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { StatCard } from "@/components/ui/stat-card"
import { StatusBadge } from "@/components/ui/status-badge"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import { ScrollArea } from "@/components/ui/scroll-area"
import { KanbanBoard, type KanbanColumn } from "@/components/crm/kanban-board"
import {
  CUSTOMER_ACCOUNTS, getCSCharts, type CustomerAccount,
} from "@/lib/cs-data"
import { formatCurrency, formatDate, healthTone } from "@/lib/format"
import { cn } from "@/lib/utils"
import {
  RiskBadge, riskTone, Avatar, healthProgressClass, inrCompact,
  daysToRenewal, renewalAction, CHART_TOOLTIP_STYLE, AXIS_STROKE,
  GRID_STROKE, ChartSkeleton,
} from "./cs-shared"

// Column bucket config
const RENEWAL_BUCKETS = [
  { id: "lt30", title: "Due < 30 days", color: "bg-rose-500", min: -Infinity, max: 30 },
  { id: "30-90", title: "Due 30-90 days", color: "bg-amber-500", min: 30, max: 90 },
  { id: "90-180", title: "Due 90-180 days", color: "bg-teal-500", min: 90, max: 180 },
  { id: "gt180", title: "Beyond 180 days", color: "bg-emerald-500", min: 180, max: Infinity },
] as const

interface RenewalItem extends CustomerAccount {
  days: number
}

export function CSRenewals() {
  const [loading, setLoading] = React.useState(true)
  const charts = getCSCharts()

  // Build renewal items with days-to-renewal
  const [items, setItems] = React.useState<RenewalItem[]>(() =>
    CUSTOMER_ACCOUNTS.map(a => ({ ...a, days: daysToRenewal(a.contractEndDate) })),
  )

  React.useEffect(() => {
    const t = setTimeout(() => setLoading(false), 300)
    return () => clearTimeout(t)
  }, [])

  // ---- KPIs ----
  const due30 = items.filter(a => a.days <= 30 && a.days >= -30).length
  const due90 = items.filter(a => a.days <= 90 && a.days > 0).length
  const atRiskRenewals = items.filter(a => a.renewalRisk === "High" || a.renewalRisk === "Critical").length
  const renewalValue = items.filter(a => a.days <= 90 && a.days > 0).reduce((s, a) => s + a.mrr, 0)

  // ---- Kanban columns from bucket config ----
  const columns: KanbanColumn<RenewalItem>[] = React.useMemo(() =>
    RENEWAL_BUCKETS.map(b => ({
      id: b.id,
      title: b.title,
      color: b.color,
      items: items.filter(a => a.days >= b.min && a.days < b.max),
    })), [items])

  function handleMove(itemId: string, _fromColumn: string, toColumn: string) {
    const account = items.find(a => a.id === itemId)
    if (!account) return
    const bucket = RENEWAL_BUCKETS.find(b => b.id === toColumn)
    if (!bucket) return
    // For demo: keep contract date logic simple — adjust to mid-bucket day
    const targetDays = bucket.id === "lt30" ? 15 : bucket.id === "30-90" ? 60 : bucket.id === "90-180" ? 135 : 240
    const newDate = new Date(Date.now() + targetDays * 86400000).toISOString().split("T")[0]
    setItems(prev => prev.map(a => a.id === itemId ? { ...a, days: targetDays, contractEndDate: newDate } : a))
    toast.success(`${account.name} moved to "${bucket.title}"`, {
      description: `Renewal date updated to ${formatDate(newDate)} · ${inrCompact(account.mrr)} MRR`,
    })
  }

  function renderCard(a: RenewalItem) {
    return (
      <div className="rounded-lg border border-border/60 bg-card p-2.5 shadow-sm hover:shadow-md hover:border-primary/40 transition-all cursor-grab active:cursor-grabbing">
        <div className="flex items-start justify-between gap-2">
          <p className="text-xs font-semibold truncate flex-1">{a.name}</p>
          <RiskBadge risk={a.renewalRisk} />
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <div>
            <p className="text-[9px] uppercase text-muted-foreground">MRR</p>
            <p className="text-xs font-bold tabular-nums">{inrCompact(a.mrr)}</p>
          </div>
          <div>
            <p className="text-[9px] uppercase text-muted-foreground">Ends</p>
            <p className="text-xs font-medium">{formatDate(a.contractEndDate, "MMM d, yy")}</p>
          </div>
        </div>
        <div className="mt-2 flex items-center justify-between">
          <span className={cn(
            "text-[10px] font-semibold tabular-nums",
            a.days < 0 ? "text-rose-600 dark:text-rose-400"
            : a.days < 30 ? "text-amber-600 dark:text-amber-400"
            : "text-muted-foreground",
          )}>
            {a.days < 0 ? `${Math.abs(a.days)}d overdue` : `${a.days}d left`}
          </span>
          <div className="flex items-center gap-1">
            <span className={cn(
              "h-1.5 w-1.5 rounded-full",
              a.healthScore >= 75 ? "bg-emerald-500" : a.healthScore >= 50 ? "bg-amber-500" : "bg-rose-500",
            )} />
            <span className="text-[10px] font-semibold tabular-nums">{a.healthScore}</span>
          </div>
        </div>
      </div>
    )
  }

  function renderColumnHeader(col: KanbanColumn<RenewalItem>) {
    const total = col.items.reduce((s, a) => s + a.mrr, 0)
    return (
      <div className="flex items-center justify-between px-3 py-2.5 border-b border-border/50 bg-muted/30">
        <div className="flex items-center gap-2 min-w-0">
          {col.color && <span className={cn("h-2 w-2 rounded-full shrink-0", col.color)} />}
          <span className="text-sm font-semibold truncate">{col.title}</span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[10px] text-muted-foreground tabular-nums">{inrCompact(total)}</span>
          <span className="text-xs font-semibold tabular-nums">{col.items.length}</span>
        </div>
      </div>
    )
  }

  // ---- Risk analysis table (sorted by risk severity, then days) ----
  const riskOrder: Record<string, number> = { Critical: 0, High: 1, Medium: 2, Low: 3 }
  const riskTable = React.useMemo(() => [...items].sort((a, b) => {
    if (riskOrder[a.renewalRisk] !== riskOrder[b.renewalRisk]) return riskOrder[a.renewalRisk] - riskOrder[b.renewalRisk]
    return a.days - b.days
  }), [items])

  // ---- Monthly renewal value chart ----
  const monthlyChart = charts.renewalTimeline

  return (
    <div className="space-y-5">
      {/* StatCards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="Due in 90 days" value={due90} icon={CalendarClock} gradient="amber" subtitle="Renewals pipeline" delay={0} />
        <StatCard title="Due in 30 days" value={due30} icon={AlertCircle} gradient="rose" subtitle="Urgent renewals" delay={0.05} />
        <StatCard title="At-Risk Renewals" value={atRiskRenewals} icon={ShieldAlert} gradient="rose" subtitle="High/Critical risk" delay={0.1} />
        <StatCard title="Renewal Value (90d)" value={formatCurrency(renewalValue, "INR", true)} icon={DollarSign} change={4.2} changeLabel="vs forecast" gradient="brand" delay={0.15} />
      </div>

      {/* Kanban */}
      <Card>
        <CardHeader className="pb-2 flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base">Renewal Pipeline</CardTitle>
            <CardDescription className="text-xs">Drag accounts to forecast buckets · MRR shown per column</CardDescription>
          </div>
          <Badge className="bg-primary/10 text-primary border-0 text-[10px] gap-1">
            <TrendingUp className="h-3 w-3" /> {inrCompact(items.reduce((s, a) => s + a.mrr, 0))} total
          </Badge>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {RENEWAL_BUCKETS.map(b => (
                <div key={b.id} className="w-[280px] shrink-0"><ChartSkeleton height={300} /></div>
              ))}
            </div>
          ) : (
            <KanbanBoard
              columns={columns}
              renderItem={renderCard}
              renderDragOverlay={renderCard}
              onMove={handleMove}
              renderColumnHeader={renderColumnHeader}
            />
          )}
        </CardContent>
      </Card>

      {/* Monthly renewal value chart */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Renewal Value by Month</CardTitle>
          <CardDescription className="text-xs">MRR up for renewal across the year</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? <ChartSkeleton height={220} /> : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={monthlyChart} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke={AXIS_STROKE} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11 }} stroke={AXIS_STROKE} axisLine={false} tickLine={false}
                  tickFormatter={(v) => v >= 100000 ? `₹${(v / 100000).toFixed(0)}L` : `₹${v}`} />
                <Tooltip contentStyle={CHART_TOOLTIP_STYLE} formatter={(v: number) => formatCurrency(v, "INR", true)} />
                <Bar dataKey="value" radius={[4, 4, 0, 0]} barSize={32}>
                  {monthlyChart.map((d, i) => {
                    const color = i < 2 ? "oklch(0.72 0.21 350)" : "oklch(0.62 0.15 162)"
                    return <Cell key={i} fill={color} />
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      {/* Risk analysis table */}
      <Card>
        <CardHeader className="pb-2 flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base">Renewal Risk Analysis</CardTitle>
            <CardDescription className="text-xs">Prioritized by risk severity &amp; time-to-renewal</CardDescription>
          </div>
          <Button size="sm" variant="outline" className="h-7 text-xs gap-1.5">
            Export <ChevronRight className="h-3.5 w-3.5" />
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          <ScrollArea className="max-h-[480px]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[180px]">Customer</TableHead>
                  <TableHead>Risk</TableHead>
                  <TableHead>Health</TableHead>
                  <TableHead className="text-right">MRR</TableHead>
                  <TableHead>Days to Renewal</TableHead>
                  <TableHead className="min-w-[220px]">Recommended Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {riskTable.map(a => (
                  <TableRow key={a.id} className="hover:bg-muted/40">
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Avatar name={a.name} className="h-7 w-7 text-[10px]" />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold truncate">{a.name}</p>
                          <p className="text-[10px] text-muted-foreground truncate">{a.segment} · {a.csOwner}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell><RiskBadge risk={a.renewalRisk} /></TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Progress value={a.healthScore} className={cn("h-1.5 w-16", healthProgressClass(a.healthScore))} />
                        <span className="text-[10px] font-semibold tabular-nums">{a.healthScore}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <p className="text-xs font-bold tabular-nums">{inrCompact(a.mrr)}</p>
                    </TableCell>
                    <TableCell>
                      <span className={cn(
                        "text-xs font-semibold tabular-nums",
                        a.days < 0 ? "text-rose-600 dark:text-rose-400"
                        : a.days < 30 ? "text-amber-600 dark:text-amber-400"
                        : "text-muted-foreground",
                      )}>
                        {a.days < 0 ? `${Math.abs(a.days)}d overdue` : `${a.days}d`}
                      </span>
                    </TableCell>
                    <TableCell>
                      <p className="text-[11px] text-muted-foreground leading-snug">{renewalAction(a.renewalRisk, a.days)}</p>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  )
}
