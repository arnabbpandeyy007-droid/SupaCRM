"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { toast } from "sonner"
import {
  Boxes, CalendarClock, AlertTriangle, ShieldCheck, Package, Hash,
  Filter, Download, RefreshCw, Plus, Eye, MapPin, TrendingDown, XCircle,
} from "lucide-react"
import {
  Cell, Pie, PieChart, ResponsiveContainer, Tooltip,
} from "recharts"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { StatCard } from "@/components/ui/stat-card"
import { StatusBadge } from "@/components/ui/status-badge"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import { DataTable, type Column } from "@/components/crm/data-table"
import { BATCHES, SERIALS, WAREHOUSES, PRODUCTS, type Batch, type SerialNumber } from "@/lib/inventory-data"
import { formatCurrency, formatDate } from "@/lib/format"
import { cn } from "@/lib/utils"

// ---- helpers ----
const DAY_MS = 86_400_000

function warehouseName(id: string) {
  return WAREHOUSES.find((w) => w.id === id)?.name ?? "—"
}
function warehouseCode(id: string) {
  return WAREHOUSES.find((w) => w.id === id)?.code ?? "—"
}
function daysUntil(date: string): number {
  return Math.ceil((new Date(date).getTime() - Date.now()) / DAY_MS)
}
function productUnitCost(productId: string): number {
  return PRODUCTS.find((p) => p.id === productId)?.cost ?? 0
}

const batchStatusTone: Record<Batch["status"], "success" | "warning" | "danger"> = {
  Active: "success",
  Quarantine: "warning",
  Expired: "danger",
  Recalled: "danger",
}
const serialStatusTone: Record<SerialNumber["status"], "success" | "info" | "warning" | "danger"> = {
  "In Stock": "success",
  Sold: "info",
  Returned: "warning",
  Damaged: "danger",
}

const URGENCY_COLORS = {
  critical: "oklch(0.58 0.22 25)",   // red
  high: "oklch(0.75 0.16 80)",       // amber
  ok: "oklch(0.62 0.15 162)",        // emerald
}

// ============================================================
// Main module
// ============================================================
export function InventoryTracking() {
  const [loading, setLoading] = React.useState(true)
  const [tab, setTab] = React.useState("batches")

  React.useEffect(() => {
    const t = setTimeout(() => setLoading(false), 600)
    return () => clearTimeout(t)
  }, [])

  const activeBatches = BATCHES.filter((b) => b.status === "Active").length
  const expiringSoon = BATCHES.filter((b) => {
    const d = daysUntil(b.expiryDate)
    return d > 0 && d <= 30
  }).length
  const expired = BATCHES.filter((b) => b.status === "Expired" || daysUntil(b.expiryDate) <= 0).length
  const trackedSerials = SERIALS.length

  return (
    <div className="space-y-5">
      {/* Hero banner */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="relative overflow-hidden rounded-2xl gradient-brand p-5 text-white shadow-brand"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.25),transparent_55%)]" />
        <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-amber-400/20 blur-2xl" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-white/80">
              Batch, Serial &amp; Expiry Control
            </span>
            <h2 className="text-xl sm:text-2xl font-bold">Track &amp; Trace Center</h2>
            <p className="text-sm text-white/80 max-w-lg">
              <span className="font-semibold text-white">{BATCHES.length} batches</span> across{" "}
              <span className="font-semibold text-white">{WAREHOUSES.length} warehouses</span> ·{" "}
              <span className="font-semibold text-white">{SERIALS.length} serials</span> tracked ·{" "}
              <span className="font-semibold text-white">{expired} expired</span> needs action
            </p>
          </div>
          <div className="flex gap-2">
            <div className="rounded-xl bg-white/15 px-4 py-2 backdrop-blur-sm">
              <p className="text-[10px] uppercase tracking-wide text-white/70">Expiring &lt;30d</p>
              <p className="text-2xl font-bold">{expiringSoon}</p>
            </div>
            <div className="rounded-xl bg-white/15 px-4 py-2 backdrop-blur-sm">
              <p className="text-[10px] uppercase tracking-wide text-white/70">Traceability</p>
              <p className="text-2xl font-bold">100%</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard
          title="Active Batches"
          value={loading ? "—" : activeBatches}
          icon={Boxes}
          change={6.2}
          changeLabel="vs last month"
          gradient="brand"
          delay={0}
        />
        <StatCard
          title="Expiring Soon"
          value={loading ? "—" : expiringSoon}
          icon={CalendarClock}
          gradient="amber"
          subtitle="Within 30 days"
          delay={0.05}
        />
        <StatCard
          title="Expired"
          value={loading ? "—" : expired}
          icon={AlertTriangle}
          gradient="rose"
          subtitle="Needs disposal"
          delay={0.1}
        />
        <StatCard
          title="Tracked Serials"
          value={loading ? "—" : trackedSerials}
          icon={Hash}
          change={3.4}
          changeLabel="vs last month"
          gradient="violet"
          delay={0.15}
        />
      </div>

      {/* Tabs */}
      <Tabs value={tab} onValueChange={setTab} className="w-full">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <TabsList className="h-9">
            <TabsTrigger value="batches" className="gap-1.5">
              <Boxes className="h-3.5 w-3.5" /> Batches
            </TabsTrigger>
            <TabsTrigger value="serials" className="gap-1.5">
              <Hash className="h-3.5 w-3.5" /> Serial Numbers
            </TabsTrigger>
            <TabsTrigger value="expiry" className="gap-1.5">
              <CalendarClock className="h-3.5 w-3.5" /> Expiry Management
            </TabsTrigger>
          </TabsList>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="h-9" onClick={() => toast.info("Export queued — file will be emailed shortly.")}>
              <Download className="h-4 w-4" /> Export
            </Button>
            <Button variant="outline" size="sm" className="h-9" onClick={() => { setLoading(true); setTimeout(() => setLoading(false), 600); toast.success("Tracking data refreshed.") }}>
              <RefreshCw className="h-4 w-4" /> Refresh
            </Button>
            <Button size="sm" className="h-9" onClick={() => toast.info("New batch registration form will open.")}>
              <Plus className="h-4 w-4" /> New Batch
            </Button>
          </div>
        </div>

        {/* Batches view */}
        <TabsContent value="batches" className="mt-4">
          <BatchesView loading={loading} />
        </TabsContent>

        {/* Serials view */}
        <TabsContent value="serials" className="mt-4">
          <SerialsView loading={loading} />
        </TabsContent>

        {/* Expiry view */}
        <TabsContent value="expiry" className="mt-4">
          <ExpiryView loading={loading} />
        </TabsContent>
      </Tabs>
    </div>
  )
}

// ============================================================
// Batches View
// ============================================================
function BatchesView({ loading }: { loading: boolean }) {
  const columns: Column<Batch>[] = [
    {
      key: "batchNumber",
      header: "Batch #",
      sortable: true,
      sortValue: (r) => r.batchNumber,
      cell: (r) => (
        <div className="flex flex-col">
          <span className="font-medium text-sm">{r.batchNumber}</span>
          <span className="text-[10px] text-muted-foreground">{r.sku}</span>
        </div>
      ),
    },
    {
      key: "productName",
      header: "Product",
      sortable: true,
      sortValue: (r) => r.productName,
      cell: (r) => (
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary/10">
            <Package className="h-3.5 w-3.5 text-primary" />
          </div>
          <span className="text-sm font-medium truncate max-w-[200px]">{r.productName}</span>
        </div>
      ),
    },
    {
      key: "manufacturingDate",
      header: "Mfg Date",
      sortable: true,
      sortValue: (r) => r.manufacturingDate,
      cell: (r) => <span className="text-xs text-muted-foreground">{formatDate(r.manufacturingDate)}</span>,
    },
    {
      key: "expiryDate",
      header: "Expiry Date",
      sortable: true,
      sortValue: (r) => r.expiryDate,
      cell: (r) => {
        const d = daysUntil(r.expiryDate)
        const tone = d <= 0 ? "text-rose-600 dark:text-rose-400" : d <= 30 ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground"
        return (
          <div className="flex flex-col">
            <span className={cn("text-xs font-medium", tone)}>{formatDate(r.expiryDate)}</span>
            <span className={cn("text-[10px]", tone)}>{d <= 0 ? "Expired" : `${d}d left`}</span>
          </div>
        )
      },
    },
    {
      key: "quantity",
      header: "Qty",
      sortable: true,
      sortValue: (r) => r.quantity,
      cell: (r) => <span className="text-sm font-medium tabular-nums">{r.quantity}</span>,
      className: "text-right",
      headerClassName: "text-right",
    },
    {
      key: "warehouseId",
      header: "Warehouse",
      cell: (r) => (
        <div className="flex items-center gap-1.5">
          <MapPin className="h-3 w-3 text-muted-foreground" />
          <span className="text-xs">{warehouseCode(r.warehouseId)}</span>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      sortable: true,
      sortValue: (r) => r.status,
      cell: (r) => <StatusBadge tone={batchStatusTone[r.status]} dot size="sm">{r.status}</StatusBadge>,
    },
  ]

  return (
    <Card className="py-0">
      <CardHeader className="pb-2 flex-row items-center justify-between pt-5">
        <div>
          <CardTitle className="text-base">Batch Inventory</CardTitle>
          <CardDescription className="text-xs">{BATCHES.length} batches tracked across all warehouses</CardDescription>
        </div>
        <Badge variant="secondary" className="gap-1">
          <Filter className="h-3 w-3" /> All statuses
        </Badge>
      </CardHeader>
      <CardContent className="pt-0">
        {loading ? (
          <BatchesSkeleton />
        ) : (
          <DataTable
            columns={columns}
            data={BATCHES}
            searchKeys={["batchNumber", "productName", "sku"]}
            searchPlaceholder="Search batches, products, SKUs…"
            pageSize={10}
            rowActions={(row) => (
              <div className="flex items-center justify-end gap-1">
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => toast.info(`Viewing batch ${row.batchNumber}`)}>
                  <Eye className="h-3.5 w-3.5" />
                </Button>
              </div>
            )}
            onRowClick={(row) => toast.info(`Viewing batch ${row.batchNumber}`)}
            className="[&_tbody_tr]:transition-colors"
          />
        )}
        {!loading && (
          <div className="mt-3 flex flex-wrap items-center gap-3 rounded-lg border border-dashed bg-muted/30 p-2.5 text-[11px] text-muted-foreground">
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded bg-amber-400/60" /> Expiring &lt; 30 days</span>
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded bg-rose-400/60" /> Expired</span>
            <span className="ml-auto font-medium">{BATCHES.length} total batches</span>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

// ============================================================
// Serials View
// ============================================================
function SerialsView({ loading }: { loading: boolean }) {
  const columns: Column<SerialNumber>[] = [
    {
      key: "serial",
      header: "Serial #",
      sortable: true,
      sortValue: (r) => r.serial,
      cell: (r) => (
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-violet-500/10">
            <Hash className="h-3.5 w-3.5 text-violet-600 dark:text-violet-400" />
          </div>
          <div className="flex flex-col">
            <span className="font-mono text-xs font-semibold">{r.serial}</span>
            <span className="text-[10px] text-muted-foreground">{r.sku}</span>
          </div>
        </div>
      ),
    },
    {
      key: "productName",
      header: "Product",
      sortable: true,
      sortValue: (r) => r.productName,
      cell: (r) => <span className="text-sm font-medium truncate max-w-[220px] block">{r.productName}</span>,
    },
    {
      key: "warrantyExpiry",
      header: "Warranty Expiry",
      sortable: true,
      sortValue: (r) => r.warrantyExpiry,
      cell: (r) => {
        const d = daysUntil(r.warrantyExpiry)
        const tone = d <= 0 ? "text-rose-600 dark:text-rose-400" : d <= 60 ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground"
        return (
          <div className="flex flex-col">
            <span className={cn("text-xs", tone)}>{formatDate(r.warrantyExpiry)}</span>
            <span className={cn("text-[10px]", tone)}>{d <= 0 ? "Out of warranty" : `${d}d left`}</span>
          </div>
        )
      },
    },
    {
      key: "warehouseId",
      header: "Warehouse",
      cell: (r) => (
        <div className="flex items-center gap-1.5">
          <MapPin className="h-3 w-3 text-muted-foreground" />
          <span className="text-xs">{warehouseCode(r.warehouseId)}</span>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      sortable: true,
      sortValue: (r) => r.status,
      cell: (r) => <StatusBadge tone={serialStatusTone[r.status]} dot size="sm">{r.status}</StatusBadge>,
    },
  ]

  return (
    <Card className="py-0">
      <CardHeader className="pb-2 flex-row items-center justify-between pt-5">
        <div>
          <CardTitle className="text-base">Serial Number Registry</CardTitle>
          <CardDescription className="text-xs">{SERIALS.length} individually tracked units</CardDescription>
        </div>
        <Button size="sm" variant="outline" className="h-8" onClick={() => toast.info("Scan or enter new serial numbers.")}>
          <Plus className="h-3.5 w-3.5" /> Register Serial
        </Button>
      </CardHeader>
      <CardContent className="pt-0">
        {loading ? (
          <BatchesSkeleton />
        ) : (
          <DataTable
            columns={columns}
            data={SERIALS}
            searchKeys={["serial", "productName", "sku"]}
            searchPlaceholder="Search serial numbers, products…"
            pageSize={10}
            rowActions={(row) => (
              <div className="flex items-center justify-end gap-1">
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => toast.info(`Viewing serial ${row.serial}`)}>
                  <Eye className="h-3.5 w-3.5" />
                </Button>
              </div>
            )}
            onRowClick={(row) => toast.info(`Viewing serial ${row.serial}`)}
          />
        )}
        {!loading && (
          <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            {(["In Stock", "Sold", "Returned", "Damaged"] as const).map((s) => {
              const count = SERIALS.filter((x) => x.status === s).length
              const tone = serialStatusTone[s]
              return (
                <div key={s} className="rounded-lg border bg-muted/30 px-2.5 py-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">{s}</span>
                    <span className="font-semibold tabular-nums">{count}</span>
                  </div>
                  <div className={cn("mt-1 h-1 w-full rounded-full", tone === "success" ? "bg-emerald-500" : tone === "info" ? "bg-sky-500" : tone === "warning" ? "bg-amber-500" : "bg-rose-500")} />
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

// ============================================================
// Expiry Management View
// ============================================================
function ExpiryView({ loading }: { loading: boolean }) {
  const sorted = React.useMemo(() => {
    return [...BATCHES].sort((a, b) => new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime())
  }, [])

  const stats = React.useMemo(() => {
    const critical = sorted.filter((b) => daysUntil(b.expiryDate) <= 7 && daysUntil(b.expiryDate) > 0)
    const high = sorted.filter((b) => {
      const d = daysUntil(b.expiryDate)
      return d > 7 && d <= 30
    })
    const ok = sorted.filter((b) => daysUntil(b.expiryDate) > 30)
    const expired = sorted.filter((b) => daysUntil(b.expiryDate) <= 0)

    const criticalValue = critical.reduce((s, b) => s + b.quantity * productUnitCost(b.productId), 0)
    const highValue = high.reduce((s, b) => s + b.quantity * productUnitCost(b.productId), 0)
    const expiredValue = expired.reduce((s, b) => s + b.quantity * productUnitCost(b.productId), 0)

    return { critical, high, ok, expired, criticalValue, highValue, expiredValue }
  }, [sorted])

  const donutData = [
    { name: "Critical (<7d)", value: stats.critical.length, color: URGENCY_COLORS.critical },
    { name: "High (<30d)", value: stats.high.length, color: URGENCY_COLORS.high },
    { name: "Healthy (>30d)", value: stats.ok.length, color: URGENCY_COLORS.ok },
    { name: "Expired", value: stats.expired.length, color: "oklch(0.4 0 0)" },
  ]

  return (
    <div className="space-y-4">
      {loading ? (
        <div className="grid gap-4 lg:grid-cols-3">
          <Skeleton className="h-48 lg:col-span-2" />
          <Skeleton className="h-48" />
        </div>
      ) : (
        <>
          {/* Top row: urgency donut + value summary */}
          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-1">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Expiry Distribution</CardTitle>
                <CardDescription className="text-xs">Batches by urgency tier</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie data={donutData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} stroke="none">
                      {donutData.map((d, i) => <Cell key={i} fill={d.color} />)}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.9 0 0)", fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="mt-2 grid grid-cols-2 gap-1.5">
                  {donutData.map((d) => (
                    <div key={d.name} className="flex items-center gap-1.5 text-[11px]">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: d.color }} />
                      <span className="text-muted-foreground truncate">{d.name}</span>
                      <span className="ml-auto font-medium">{d.value}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader className="pb-2 flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-base">Value at Risk</CardTitle>
                  <CardDescription className="text-xs">Stock value exposed to expiry</CardDescription>
                </div>
                <TrendingDown className="h-4 w-4 text-rose-500" />
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="rounded-xl border border-rose-500/30 bg-rose-500/5 p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase tracking-wide text-rose-700 dark:text-rose-300">Expired</span>
                      <XCircle className="h-3.5 w-3.5 text-rose-500" />
                    </div>
                    <p className="mt-1 text-xl font-bold text-rose-600 dark:text-rose-400">{formatCurrency(stats.expiredValue, "INR", true)}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">{stats.expired.length} batches · disposal required</p>
                  </div>
                  <div className="rounded-xl border border-rose-500/30 bg-rose-500/5 p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase tracking-wide text-rose-700 dark:text-rose-300">Critical &lt;7d</span>
                      <AlertTriangle className="h-3.5 w-3.5 text-rose-500" />
                    </div>
                    <p className="mt-1 text-xl font-bold text-rose-600 dark:text-rose-400">{formatCurrency(stats.criticalValue, "INR", true)}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">{stats.critical.length} batches · urgent clearance</p>
                  </div>
                  <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase tracking-wide text-amber-700 dark:text-amber-300">High &lt;30d</span>
                      <CalendarClock className="h-3.5 w-3.5 text-amber-500" />
                    </div>
                    <p className="mt-1 text-xl font-bold text-amber-600 dark:text-amber-400">{formatCurrency(stats.highValue, "INR", true)}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">{stats.high.length} batches · promote / discount</p>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between rounded-lg bg-muted/40 px-3 py-2">
                  <span className="text-xs text-muted-foreground">Total value exposed (next 30 days)</span>
                  <span className="text-base font-bold text-rose-600 dark:text-rose-400">
                    {formatCurrency(stats.expiredValue + stats.criticalValue + stats.highValue, "INR", true)}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Timeline list */}
          <Card>
            <CardHeader className="pb-2 flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base">Expiry Timeline</CardTitle>
                <CardDescription className="text-xs">Batches sorted by expiry date (earliest first)</CardDescription>
              </div>
              <Button size="sm" variant="outline" className="h-8" onClick={() => toast.success("Clearance campaign launched for 5 at-risk batches.")}>
                <ShieldCheck className="h-3.5 w-3.5" /> Run Clearance
              </Button>
            </CardHeader>
            <CardContent>
              <ScrollArea className="max-h-[460px] pr-3">
                <div className="space-y-2">
                  {sorted.map((b, i) => {
                    const d = daysUntil(b.expiryDate)
                    const tier = d <= 0 ? "expired" : d <= 7 ? "critical" : d <= 30 ? "high" : "ok"
                    const tone =
                      tier === "expired" ? "border-rose-500/40 bg-rose-500/5" :
                      tier === "critical" ? "border-rose-500/40 bg-rose-500/5" :
                      tier === "high" ? "border-amber-500/40 bg-amber-500/5" :
                      "border-border bg-card"
                    const accent =
                      tier === "expired" || tier === "critical" ? "bg-rose-500" :
                      tier === "high" ? "bg-amber-500" :
                      "bg-emerald-500"
                    const value = b.quantity * productUnitCost(b.productId)
                    return (
                      <motion.div
                        key={b.id}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.015, duration: 0.25 }}
                        className={cn("relative rounded-lg border p-3 pl-4", tone)}
                      >
                        <span className={cn("absolute left-0 top-0 bottom-0 w-1 rounded-l-lg", accent)} />
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-background/80 border">
                              <Package className="h-4 w-4 text-muted-foreground" />
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-xs font-semibold">{b.batchNumber}</span>
                                <StatusBadge tone={batchStatusTone[b.status]} size="sm">{b.status}</StatusBadge>
                              </div>
                              <p className="text-xs text-muted-foreground truncate max-w-[260px]">{b.productName}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-4 text-xs">
                            <div className="hidden sm:flex flex-col items-end">
                              <span className="text-[10px] text-muted-foreground">Qty</span>
                              <span className="font-semibold tabular-nums">{b.quantity}</span>
                            </div>
                            <div className="hidden sm:flex flex-col items-end">
                              <span className="text-[10px] text-muted-foreground">Value</span>
                              <span className="font-semibold tabular-nums">{formatCurrency(value, "INR", true)}</span>
                            </div>
                            <div className="flex flex-col items-end">
                              <span className="text-[10px] text-muted-foreground">Expiry</span>
                              <span className={cn("font-semibold", tier === "expired" || tier === "critical" ? "text-rose-600 dark:text-rose-400" : tier === "high" ? "text-amber-600 dark:text-amber-400" : "")}>
                                {formatDate(b.expiryDate, "MMM d, yy")}
                              </span>
                            </div>
                            <div className="hidden md:flex items-center gap-1.5">
                              <StatusBadge
                                tone={tier === "expired" || tier === "critical" ? "danger" : tier === "high" ? "warning" : "success"}
                                size="sm"
                                dot
                              >
                                {tier === "expired" ? "Expired" : tier === "critical" ? `${d}d left` : tier === "high" ? `${d}d left` : `${d}d left`}
                              </StatusBadge>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )
                  })}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}

// ============================================================
// Skeleton
// ============================================================
function BatchesSkeleton() {
  return (
    <div className="space-y-2">
      <div className="flex justify-between">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-9 w-32" />
      </div>
      <div className="rounded-xl border overflow-hidden">
        <Skeleton className="h-9 w-full" />
        {Array.from({ length: 7 }).map((_, i) => (
          <Skeleton key={i} className="h-11 w-full rounded-none" />
        ))}
      </div>
    </div>
  )
}
