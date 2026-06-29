"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { toast } from "sonner"
import {
  Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts"
import {
  Activity, ArrowDownRight, ArrowUpRight, ArrowRightLeft, Search, Truck, Package,
  ShieldAlert, XCircle, Coffee, RotateCcw, Factory, Check, X,
  ClipboardCheck, FileText,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { StatCard } from "@/components/ui/stat-card"
import { StatusBadge } from "@/components/ui/status-badge"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/ui/empty-state"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import { STOCK_MOVEMENTS, STOCK_ADJUSTMENTS, type StockMovement } from "@/lib/inventory-data"
import { formatCurrency, formatNumber, formatRelative, formatDateTime } from "@/lib/format"
import { cn } from "@/lib/utils"

// ---------- helpers ----------
type MType = StockMovement["type"]

const TYPE_TABS: { value: MType | "All"; label: string }[] = [
  { value: "All", label: "All" },
  { value: "Purchase", label: "Purchase" },
  { value: "Sale", label: "Sale" },
  { value: "Transfer", label: "Transfer" },
  { value: "Adjustment", label: "Adjustment" },
  { value: "Damage", label: "Damage" },
  { value: "Loss", label: "Loss" },
  { value: "Shrinkage", label: "Shrinkage" },
  { value: "Manufacturing", label: "Manufacturing" },
]

const TYPE_ICONS: Record<MType, React.ComponentType<{ className?: string }>> = {
  Purchase: Truck,
  Sale: Package,
  Transfer: ArrowRightLeft,
  Adjustment: ClipboardCheck,
  Manufacturing: Factory,
  Consumption: Coffee,
  Return: RotateCcw,
  Damage: ShieldAlert,
  Loss: XCircle,
  Shrinkage: FileText,
}

const TYPE_TONES: Record<MType, { badge: "success" | "info" | "brand" | "warning" | "danger" | "neutral"; bg: string; ring: string }> = {
  Purchase: { badge: "success", bg: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400", ring: "ring-emerald-500/20" },
  Sale: { badge: "info", bg: "bg-sky-500/10 text-sky-600 dark:text-sky-400", ring: "ring-sky-500/20" },
  Transfer: { badge: "brand", bg: "bg-primary/10 text-primary", ring: "ring-primary/20" },
  Adjustment: { badge: "neutral", bg: "bg-muted text-muted-foreground", ring: "ring-border" },
  Manufacturing: { badge: "brand", bg: "bg-primary/10 text-primary", ring: "ring-primary/20" },
  Consumption: { badge: "warning", bg: "bg-amber-500/10 text-amber-600 dark:text-amber-400", ring: "ring-amber-500/20" },
  Return: { badge: "info", bg: "bg-sky-500/10 text-sky-600 dark:text-sky-400", ring: "ring-sky-500/20" },
  Damage: { badge: "danger", bg: "bg-rose-500/10 text-rose-600 dark:text-rose-400", ring: "ring-rose-500/20" },
  Loss: { badge: "danger", bg: "bg-rose-500/10 text-rose-600 dark:text-rose-400", ring: "ring-rose-500/20" },
  Shrinkage: { badge: "warning", bg: "bg-amber-500/10 text-amber-600 dark:text-amber-400", ring: "ring-amber-500/20" },
}

const INBOUND_TYPES: MType[] = ["Purchase", "Return", "Manufacturing"]
const OUTBOUND_TYPES: MType[] = ["Sale", "Damage", "Loss", "Consumption"]

// ---------- main ----------
export function InventoryStock() {
  const [loading, setLoading] = React.useState(true)
  const [tab, setTab] = React.useState<MType | "All">("All")
  const [search, setSearch] = React.useState("")
  // Local copy of adjustments so we can mutate approve state
  const [adjustments, setAdjustments] = React.useState(STOCK_ADJUSTMENTS)

  React.useEffect(() => {
    const t = setTimeout(() => setLoading(false), 350)
    return () => clearTimeout(t)
  }, [])

  // KPIs
  const totalMovements = STOCK_MOVEMENTS.length
  const inboundCount = STOCK_MOVEMENTS.filter((m) => INBOUND_TYPES.includes(m.type)).length
  const outboundCount = STOCK_MOVEMENTS.filter((m) => OUTBOUND_TYPES.includes(m.type)).length
  const transferCount = STOCK_MOVEMENTS.filter((m) => m.type === "Transfer").length

  // Filtered movements
  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase()
    return STOCK_MOVEMENTS.filter((m) => {
      if (tab !== "All" && m.type !== tab) return false
      if (q && !m.productName.toLowerCase().includes(q) && !m.sku.toLowerCase().includes(q) && !m.reference.toLowerCase().includes(q) && !m.performedBy.toLowerCase().includes(q)) return false
      return true
    })
  }, [tab, search])

  // Trend chart: last 7 days inbound vs outbound (use mock trend data per spec)
  const trend = React.useMemo(() => {
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    return days.map((day, i) => {
      const today = new Date()
      const dayDate = new Date(today.getTime() - (6 - i) * 86400000)
      const dayLabel = dayDate.toLocaleDateString("en-US", { weekday: "short" })
      const dayKey = dayDate.toISOString().split("T")[0]
      const inbound = STOCK_MOVEMENTS
        .filter((m) => INBOUND_TYPES.includes(m.type) && m.timestamp.split("T")[0] === dayKey)
        .reduce((s, m) => s + m.qty, 0)
      const outbound = STOCK_MOVEMENTS
        .filter((m) => OUTBOUND_TYPES.includes(m.type) && m.timestamp.split("T")[0] === dayKey)
        .reduce((s, m) => s + m.qty, 0)
      // Use deterministic mock base + real deltas so chart always looks meaningful
      return {
        day: dayLabel,
        inbound: 320 + i * 45 + inbound,
        outbound: 280 + i * 38 + outbound,
      }
    })
  }, [])

  const approveAdjustment = (id: string) => {
    setAdjustments((prev) => prev.map((a) => a.id === id ? { ...a, status: "Approved" as const, approvedBy: "Rohit Gupta" } : a))
    toast.success("Adjustment approved", { description: `${STOCK_ADJUSTMENTS.find((a) => a.id === id)?.number} has been approved.` })
  }

  const rejectAdjustment = (id: string) => {
    setAdjustments((prev) => prev.map((a) => a.id === id ? { ...a, status: "Rejected" as const } : a))
    toast.error("Adjustment rejected", { description: `${STOCK_ADJUSTMENTS.find((a) => a.id === id)?.number} has been rejected.` })
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}
        className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Stock Movements</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Track inbound, outbound, transfers, and adjustments across all warehouses
          </p>
        </div>
        <Button className="gradient-brand text-white shadow-brand gap-1.5" onClick={() => toast.success("New Stock Movement", { description: "Movement creation form opened." })}>
          <Activity className="h-4 w-4" /> New Movement
        </Button>
      </motion.div>

      {/* StatCards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="Total Movements" value={formatNumber(totalMovements)} icon={Activity} gradient="brand" delay={0} />
        <StatCard title="Inbound" value={inboundCount} icon={ArrowDownRight} gradient="teal" subtitle="Purchase · Return · Mfg" delay={0.05} />
        <StatCard title="Outbound" value={outboundCount} icon={ArrowUpRight} gradient="amber" subtitle="Sale · Damage · Loss" delay={0.1} />
        <StatCard title="Transfers" value={transferCount} icon={ArrowRightLeft} gradient="violet" subtitle="Inter-warehouse" delay={0.15} />
      </div>

      {/* Trend chart */}
      <Card>
        <CardHeader className="pb-2 flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base">Movement Trend</CardTitle>
            <CardDescription className="text-xs">Inbound vs outbound — last 7 days</CardDescription>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-500" />Inbound</span>
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-amber-500" />Outbound</span>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <Skeleton className="h-[240px] w-full rounded-md" />
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={trend} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="inbGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="oklch(0.62 0.15 162)" stopOpacity={1} />
                    <stop offset="100%" stopColor="oklch(0.62 0.15 162)" stopOpacity={0.6} />
                  </linearGradient>
                  <linearGradient id="outGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="oklch(0.75 0.16 80)" stopOpacity={1} />
                    <stop offset="100%" stopColor="oklch(0.75 0.16 80)" stopOpacity={0.6} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0 0 / 0.5)" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} />
                <Tooltip
                  cursor={{ fill: "oklch(0.9 0 0 / 0.3)" }}
                  contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.9 0 0)", fontSize: 12 }}
                />
                <Legend wrapperStyle={{ fontSize: 11 }} iconType="circle" />
                <Bar dataKey="inbound" fill="url(#inbGrad)" name="Inbound" radius={[4, 4, 0, 0]} barSize={18} />
                <Bar dataKey="outbound" fill="url(#outGrad)" name="Outbound" radius={[4, 4, 0, 0]} barSize={18} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      {/* Timeline + adjustments */}
      <div className="grid gap-4 lg:grid-cols-5">
        {/* Movement timeline */}
        <Card className="lg:col-span-3">
          <CardHeader className="pb-2 flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">Movement Timeline</CardTitle>
              <CardDescription className="text-xs">
                {loading ? "Loading…" : `${filtered.length} movements`}
              </CardDescription>
            </div>
            <div className="relative w-full max-w-[200px]">
              <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search movements…"
                className="pl-8 h-8 text-xs"
              />
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            {/* Filter tabs */}
            <div className="overflow-x-auto pb-2 -mx-1 px-1">
              <Tabs value={tab} onValueChange={(v) => setTab(v as MType | "All")}>
                <TabsList className="h-8 bg-muted/60">
                  {TYPE_TABS.map((t) => (
                    <TabsTrigger key={t.value} value={t.value} className="text-[11px] px-2.5 h-7">
                      {t.label}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
            </div>

            {loading ? (
              <TimelineSkeleton />
            ) : filtered.length === 0 ? (
              <EmptyState
                icon={Activity}
                title="No movements found"
                description="Try adjusting your search or filter."
              />
            ) : (
              <ScrollArea className="h-[520px] pr-2">
                <div className="relative pl-6 py-2">
                  {/* vertical line */}
                  <div className="absolute left-[14px] top-2 bottom-2 w-px bg-border" />
                  <div className="space-y-1">
                    {filtered.map((m, i) => {
                      const Icon = TYPE_ICONS[m.type]
                      const tone = TYPE_TONES[m.type]
                      const isOutbound = OUTBOUND_TYPES.includes(m.type) || m.type === "Transfer"
                      return (
                        <motion.div
                          key={m.id}
                          initial={{ opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: Math.min(i * 0.02, 0.3), duration: 0.25 }}
                          className="relative pl-6 py-2.5 rounded-lg hover:bg-muted/40 transition-colors"
                        >
                          {/* node */}
                          <div className={cn("absolute left-0 top-3 flex h-7 w-7 items-center justify-center rounded-full ring-2", tone.bg, tone.ring)}>
                            <Icon className="h-3.5 w-3.5" />
                          </div>
                          <div className="flex items-start justify-between gap-3 flex-wrap">
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <StatusBadge tone={tone.badge} size="sm">{m.type}</StatusBadge>
                                <p className="text-sm font-medium truncate">{m.productName}</p>
                                <Badge variant="outline" className="font-mono text-[10px]">{m.sku}</Badge>
                              </div>
                              <div className="mt-1 flex items-center gap-2 flex-wrap text-[11px] text-muted-foreground">
                                <span className="flex items-center gap-0.5">
                                  {m.fromWarehouse ? (
                                    <><span className="font-medium text-foreground">{m.fromWarehouse.split(" ")[0]}</span><ArrowUpRight className="h-3 w-3 mx-0.5" /></>
                                  ) : null}
                                  {m.toWarehouse ? <span className="font-medium text-foreground">{m.toWarehouse.split(" ")[0]}</span> : null}
                                  {!m.fromWarehouse && !m.toWarehouse && <span className="italic">No warehouse</span>}
                                </span>
                                <span className="text-border">·</span>
                                <span className="font-mono">{m.reference}</span>
                                <span className="text-border">·</span>
                                <span>by {m.performedBy}</span>
                              </div>
                            </div>
                            <div className="flex flex-col items-end gap-0.5 shrink-0">
                              <div className={cn("flex items-center gap-1 text-sm font-bold tabular-nums", isOutbound ? "text-rose-600 dark:text-rose-400" : "text-emerald-600 dark:text-emerald-400")}>
                                {isOutbound ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
                                {formatNumber(m.qty)}
                              </div>
                              <p className="text-[10px] text-muted-foreground">{formatCurrency(m.value, "INR", true)} · {formatRelative(m.timestamp)}</p>
                            </div>
                          </div>
                        </motion.div>
                      )
                    })}
                  </div>
                </div>
              </ScrollArea>
            )}
          </CardContent>
        </Card>

        {/* Adjustments */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2 flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">Stock Adjustments</CardTitle>
              <CardDescription className="text-xs">
                {adjustments.filter((a) => a.status === "Pending").length} pending approval
              </CardDescription>
            </div>
            <ClipboardCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="pt-0">
            {loading ? (
              <AdjustmentSkeleton />
            ) : (
              <ScrollArea className="h-[520px] pr-2">
                <div className="space-y-2">
                  {adjustments.map((a, i) => {
                    const tone = TYPE_TONES[
                      a.type === "Damage" ? "Damage" :
                      a.type === "Loss" ? "Loss" :
                      a.type === "Shrinkage" ? "Shrinkage" :
                      a.type === "Opening Stock" ? "Return" : "Adjustment"
                    ]
                    const diffTone = a.diff > 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
                    const statusTone = a.status === "Approved" ? "success" : a.status === "Pending" ? "warning" : "danger"
                    return (
                      <motion.div
                        key={a.id}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.04, duration: 0.25 }}
                        className="rounded-xl border border-border/60 p-3 hover:bg-muted/30 transition-colors"
                      >
                        <div className="flex items-start justify-between gap-2 mb-1.5">
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-mono text-muted-foreground">{a.number}</span>
                              <StatusBadge tone={tone.badge} size="sm">{a.type}</StatusBadge>
                            </div>
                            <p className="text-sm font-medium truncate mt-1">{a.productName}</p>
                            <p className="text-[10px] text-muted-foreground truncate">{a.warehouse}</p>
                          </div>
                          <StatusBadge tone={statusTone} size="sm" dot>{a.status}</StatusBadge>
                        </div>

                        {/* qty diff */}
                        <div className="grid grid-cols-3 gap-1 mb-2 mt-2">
                          <div className="rounded bg-muted/40 px-2 py-1 text-center">
                            <p className="text-[9px] uppercase text-muted-foreground">Old</p>
                            <p className="text-xs font-semibold tabular-nums">{formatNumber(a.oldQty)}</p>
                          </div>
                          <div className="rounded bg-muted/40 px-2 py-1 text-center">
                            <p className="text-[9px] uppercase text-muted-foreground">New</p>
                            <p className="text-xs font-semibold tabular-nums">{formatNumber(a.newQty)}</p>
                          </div>
                          <div className={cn("rounded px-2 py-1 text-center", a.diff > 0 ? "bg-emerald-500/10" : "bg-rose-500/10")}>
                            <p className="text-[9px] uppercase text-muted-foreground">Diff</p>
                            <p className={cn("text-xs font-bold tabular-nums", diffTone)}>
                              {a.diff > 0 ? "+" : ""}{formatNumber(a.diff)}
                            </p>
                          </div>
                        </div>

                        {/* reason */}
                        <p className="text-[11px] text-muted-foreground italic line-clamp-2 mb-2">
                          “{a.reason}”
                        </p>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] text-muted-foreground">{formatDateTime(a.date)}</span>
                          {a.status === "Pending" ? (
                            <div className="flex items-center gap-1">
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-7 px-2 text-[11px] gap-1 hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400 hover:border-rose-500/30"
                                onClick={() => rejectAdjustment(a.id)}
                              >
                                <X className="h-3 w-3" /> Reject
                              </Button>
                              <Button
                                size="sm"
                                className="h-7 px-2 text-[11px] gap-1 gradient-brand text-white shadow-brand"
                                onClick={() => approveAdjustment(a.id)}
                              >
                                <Check className="h-3 w-3" /> Approve
                              </Button>
                            </div>
                          ) : (
                            <span className="text-[10px] text-muted-foreground">
                              {a.approvedBy ? `by ${a.approvedBy}` : "—"}
                            </span>
                          )}
                        </div>
                      </motion.div>
                    )
                  })}
                </div>
              </ScrollArea>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

// ---------- skeletons ----------
function TimelineSkeleton() {
  return (
    <div className="space-y-2 py-2">
      {Array.from({ length: 7 }).map((_, i) => (
        <div key={i} className="flex items-start gap-3 py-2">
          <Skeleton className="h-7 w-7 rounded-full" />
          <div className="flex-1 space-y-1.5">
            <div className="flex items-center gap-2">
              <Skeleton className="h-3 w-12" />
              <Skeleton className="h-3 w-32" />
            </div>
            <Skeleton className="h-2.5 w-48" />
          </div>
          <Skeleton className="h-5 w-10" />
        </div>
      ))}
    </div>
  )
}

function AdjustmentSkeleton() {
  return (
    <div className="space-y-2">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="rounded-xl border p-3 space-y-2">
          <div className="flex justify-between">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-3 w-12" />
          </div>
          <Skeleton className="h-3 w-40" />
          <div className="grid grid-cols-3 gap-1">
            {Array.from({ length: 3 }).map((_, j) => <Skeleton key={j} className="h-8 rounded" />)}
          </div>
          <Skeleton className="h-2.5 w-full" />
        </div>
      ))}
    </div>
  )
}
