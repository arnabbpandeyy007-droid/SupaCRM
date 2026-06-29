"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { toast } from "sonner"
import {
  TrendingUp, Brain, AlertTriangle, Clock, Target, ShoppingCart, Sparkles,
  ChevronRight, Download, RefreshCw, Plus, Lightbulb, ArrowUpRight, Zap,
  Calendar, Activity, Gauge,
} from "lucide-react"
import {
  Area, AreaChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer,
  Tooltip, XAxis, YAxis,
} from "recharts"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { StatCard } from "@/components/ui/stat-card"
import { StatusBadge } from "@/components/ui/status-badge"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { DataTable, type Column } from "@/components/crm/data-table"
import { PRODUCTS, SUPPLIERS, type InventoryProduct } from "@/lib/inventory-data"
import { formatCurrency, formatNumber } from "@/lib/format"
import { cn } from "@/lib/utils"

// ---- helpers ----
function supplierName(id: string) {
  return SUPPLIERS.find((s) => s.id === id)?.name ?? "—"
}
function supplierLead(id: string) {
  return SUPPLIERS.find((s) => s.id === id)?.leadTime ?? 0
}

type Urgency = "Critical" | "High" | "Medium" | "Low"
function urgencyOf(p: InventoryProduct): Urgency {
  if (p.totalStock <= p.safetyStock) return "Critical"
  if (p.totalStock <= p.safetyStock * 1.5) return "High"
  if (p.totalStock <= p.reorderLevel) return "Medium"
  return "Low"
}
const urgencyTone: Record<Urgency, "danger" | "warning" | "info" | "success"> = {
  Critical: "danger",
  High: "warning",
  Medium: "info",
  Low: "success",
}

// Suggested order qty: simple EOQ-inspired formula
function suggestedOrderQty(p: InventoryProduct): number {
  // EOQ = sqrt(2DS/H) where D = annual demand (assume reorder*12), S = order cost (~500), H = holding cost (~10% of unit cost)
  const D = p.reorderLevel * 12
  const S = 500
  const H = Math.max(p.cost * 0.1, 1)
  const eoq = Math.round(Math.sqrt((2 * D * S) / H))
  // ensure at least brings stock above reorder level
  const deficit = Math.max(p.reorderLevel + p.safetyStock - p.totalStock, eoq)
  return Math.max(eoq, deficit, p.reorderLevel)
}

// ============================================================
// Main module
// ============================================================
export function InventoryPlanning() {
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    const t = setTimeout(() => setLoading(false), 600)
    return () => clearTimeout(t)
  }, [])

  // Reorder analysis
  const reorderProducts = React.useMemo<ReorderRow[]>(() => {
    return PRODUCTS
      .filter((p) => p.status === "Active")
      .map((p) => ({
        id: p.id,
        name: p.name,
        sku: p.sku,
        unit: p.unit,
        cost: p.cost,
        totalStock: p.totalStock,
        reorderLevel: p.reorderLevel,
        safetyStock: p.safetyStock,
        urgency: urgencyOf(p),
        suggestedQty: suggestedOrderQty(p),
        supplierName: supplierName(p.supplierIds[0] ?? ""),
        leadTime: supplierLead(p.supplierIds[0] ?? ""),
      }))
      .filter((r) => r.urgency !== "Low")
      .sort((a, b) => {
        const order = { Critical: 0, High: 1, Medium: 2, Low: 3 }
        return order[a.urgency] - order[b.urgency]
      })
  }, [])

  const safetyAlerts = reorderProducts.filter((r) => r.urgency === "Critical").length
  const avgLead = Math.round(SUPPLIERS.reduce((s, sup) => s + sup.leadTime, 0) / SUPPLIERS.length)
  const forecastAccuracy = 91.5

  // 12-month forecast data with confidence band
  const forecastData = React.useMemo(() => {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    return months.map((m, i) => {
      const base = 4200 + i * 180 + (i % 3 === 0 ? 220 : 0)
      const actual = i < 9 ? base + Math.round((Math.sin(i) * 220)) : null
      const forecast = base + 140
      const bandLow = forecast - 280
      const bandHigh = forecast + 280
      return { month: m, actual, forecast, bandLow, bandHigh }
    })
  }, [])

  // Seasonal trends — top 4 products
  const seasonalData = React.useMemo(() => {
    const topProducts = PRODUCTS.slice(0, 4)
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    return months.map((m, i) => {
      const row: Record<string, number | string> = { month: m }
      topProducts.forEach((p, idx) => {
        // create seasonal pattern with phase shift per product
        const phase = idx * 0.8
        const seasonal = Math.sin(i / 2 + phase) * 0.4 + 1
        row[p.name.split(" ")[0]] = Math.round((40 + i * 4) * seasonal)
      })
      return row
    })
  }, [])

  const topProducts = PRODUCTS.slice(0, 4)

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
              Demand Forecasting &amp; Replenishment
            </span>
            <h2 className="text-xl sm:text-2xl font-bold">Demand Planning Studio</h2>
            <p className="text-sm text-white/80 max-w-lg">
              <span className="font-semibold text-white">{reorderProducts.length} products</span> need reorder ·{" "}
              <span className="font-semibold text-white">{safetyAlerts} critical</span> safety alerts ·{" "}
              <span className="font-semibold text-white">{forecastAccuracy}%</span> forecast accuracy ·{" "}
              <span className="font-semibold text-white">{avgLead}d</span> avg lead time
            </p>
          </div>
          <div className="flex gap-2">
            <div className="rounded-xl bg-white/15 px-4 py-2 backdrop-blur-sm">
              <p className="text-[10px] uppercase tracking-wide text-white/70">Service Level</p>
              <p className="text-2xl font-bold">97.2%</p>
            </div>
            <div className="rounded-xl bg-white/15 px-4 py-2 backdrop-blur-sm">
              <p className="text-[10px] uppercase tracking-wide text-white/70">Stockout Risk</p>
              <p className="text-2xl font-bold">3.8%</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard
          title="Forecast Accuracy"
          value={loading ? "—" : `${forecastAccuracy}%`}
          icon={Target}
          change={2.4}
          changeLabel="vs last quarter"
          gradient="brand"
          delay={0}
        />
        <StatCard
          title="Products to Reorder"
          value={loading ? "—" : reorderProducts.length}
          icon={ShoppingCart}
          gradient="amber"
          subtitle={`${safetyAlerts} critical priority`}
          delay={0.05}
        />
        <StatCard
          title="Safety Stock Alerts"
          value={loading ? "—" : safetyAlerts}
          icon={AlertTriangle}
          gradient="rose"
          subtitle="Below safety threshold"
          delay={0.1}
        />
        <StatCard
          title="Avg Lead Time"
          value={loading ? "—" : `${avgLead}d`}
          icon={Clock}
          change={-8.1}
          changeLabel="vs last quarter"
          gradient="violet"
          delay={0.15}
        />
      </div>

      {/* Top action bar */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-base font-semibold">Forecast &amp; Replenishment</h3>
          <p className="text-xs text-muted-foreground">AI-driven demand predictions and reorder recommendations</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="h-9" onClick={() => toast.info("Forecast workbook queued for export.")}>
            <Download className="h-4 w-4" /> Export
          </Button>
          <Button variant="outline" size="sm" className="h-9" onClick={() => { setLoading(true); setTimeout(() => setLoading(false), 600); toast.success("Forecast data refreshed.") }}>
            <RefreshCw className="h-4 w-4" /> Refresh
          </Button>
          <Button size="sm" className="h-9" onClick={() => toast.success(`Auto-PO generation started for ${reorderProducts.length} products.`)}>
            <Zap className="h-4 w-4" /> Auto-Generate POs
          </Button>
        </div>
      </div>

      {/* Demand Forecast Chart */}
      <Card>
        <CardHeader className="pb-2 flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" />
              Demand Forecast (12 Months)
            </CardTitle>
            <CardDescription className="text-xs">Forecast vs actual with 95% confidence band</CardDescription>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-primary" />Actual</span>
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-amber-400" />Forecast</span>
            <span className="flex items-center gap-1.5"><span className="h-2 w-4 rounded bg-primary/20" />Confidence band</span>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <Skeleton className="h-[280px] w-full" />
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={forecastData} margin={{ top: 10, right: 5, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="forecastGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="oklch(0.75 0.16 80)" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="oklch(0.75 0.16 80)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="actualGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="oklch(0.62 0.15 162)" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="oklch(0.62 0.15 162)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0 0 / 0.5)" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.9 0 0)", fontSize: 12 }} />
                {/* Confidence band */}
                <Area type="monotone" dataKey="bandHigh" stroke="none" fill="oklch(0.62 0.15 162)" fillOpacity={0.08} name="Upper bound" />
                <Area type="monotone" dataKey="bandLow" stroke="none" fill="oklch(0.99 0 0)" fillOpacity={1} name="Lower bound" />
                {/* Forecast line */}
                <Area type="monotone" dataKey="forecast" stroke="oklch(0.75 0.16 80)" strokeWidth={2.5} strokeDasharray="6 4" fill="url(#forecastGrad)" name="Forecast" />
                {/* Actual line */}
                <Area type="monotone" dataKey="actual" stroke="oklch(0.62 0.15 162)" strokeWidth={2.5} fill="url(#actualGrad)" name="Actual" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      {/* Reorder Recommendations Table */}
      <ReorderTable loading={loading} data={reorderProducts} />

      {/* Bottom row: Seasonal trends + EOQ optimization */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Seasonal Trends */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2 flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <Calendar className="h-4 w-4 text-primary" />
                Seasonal Demand Trends
              </CardTitle>
              <CardDescription className="text-xs">Monthly demand pattern for top 4 products</CardDescription>
            </div>
            <Badge variant="secondary" className="gap-1 text-[10px]">
              <Activity className="h-3 w-3" /> Top 4 SKUs
            </Badge>
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-[260px] w-full" />
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={seasonalData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0 0 / 0.5)" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 10 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.9 0 0)", fontSize: 11 }} />
                  <Legend
                    verticalAlign="top"
                    iconType="circle"
                    iconSize={8}
                    formatter={(v) => <span className="text-[10px] text-muted-foreground">{v}</span>}
                  />
                  {topProducts.map((p, i) => {
                    const colors = ["oklch(0.62 0.15 162)", "oklch(0.75 0.16 80)", "oklch(0.6 0.18 300)", "oklch(0.6 0.13 230)"]
                    return (
                      <Line
                        key={p.id}
                        type="monotone"
                        dataKey={p.name.split(" ")[0]}
                        stroke={colors[i]}
                        strokeWidth={2}
                        dot={false}
                        activeDot={{ r: 4 }}
                      />
                    )
                  })}
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Inventory Optimization (EOQ) */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Gauge className="h-4 w-4 text-primary" />
              EOQ Optimization
            </CardTitle>
            <CardDescription className="text-xs">Economic Order Quantity formula</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-xl border bg-muted/30 p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground mb-1.5">Formula</p>
              <div className="font-mono text-xs bg-background rounded-lg p-2 border text-center">
                EOQ = √<span className="text-primary">(2 × D × S) / H</span>
              </div>
              <div className="mt-2 grid grid-cols-3 gap-2 text-[10px]">
                <div className="rounded bg-background p-1.5 border text-center">
                  <p className="text-muted-foreground">D</p>
                  <p className="font-semibold">Annual demand</p>
                </div>
                <div className="rounded bg-background p-1.5 border text-center">
                  <p className="text-muted-foreground">S</p>
                  <p className="font-semibold">Order cost</p>
                </div>
                <div className="rounded bg-background p-1.5 border text-center">
                  <p className="text-muted-foreground">H</p>
                  <p className="font-semibold">Holding cost</p>
                </div>
              </div>
            </div>

            <div className="mt-3 space-y-2">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Top 3 EOQ Recommendations</p>
              {PRODUCTS.slice(0, 3).map((p) => {
                const eoq = suggestedOrderQty(p)
                const D = p.reorderLevel * 12
                const S = 500
                const H = Math.max(p.cost * 0.1, 1)
                return (
                  <div key={p.id} className="rounded-lg border bg-card p-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium truncate max-w-[140px]">{p.name}</span>
                      <Badge variant="secondary" className="text-[10px] tabular-nums">EOQ {eoq}</Badge>
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-[10px] text-muted-foreground">
                      <span>D={D} · S=₹{S} · H=₹{H.toFixed(0)}</span>
                      <span className="font-medium text-foreground">{formatCurrency(eoq * p.cost, "INR", true)}/order</span>
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="mt-3 rounded-lg bg-primary/5 border border-primary/20 p-2.5">
              <p className="text-[10px] text-muted-foreground">Total optimization potential</p>
              <p className="text-base font-bold text-primary">{formatCurrency(840000, "INR", true)}<span className="text-xs font-normal text-muted-foreground">/year</span></p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* AI Forecast Insights */}
      <Card className="relative overflow-hidden border-primary/30">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-amber-500/5 to-transparent" />
        <CardHeader className="relative pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg gradient-brand">
              <Brain className="h-4 w-4 text-white" />
            </div>
            AI Forecast Insights
            <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-300 border-0 text-[9px]">GPT-5.5</Badge>
          </CardTitle>
          <CardDescription className="text-xs">Predictive recommendations for the next 30 days</CardDescription>
        </CardHeader>
        <CardContent className="relative">
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {AI_INSIGHTS.map((ins, i) => {
              const Icon = ins.icon
              return (
                <motion.div
                  key={ins.title}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className={cn("rounded-xl border p-3", ins.toneClass)}
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <Icon className="h-4 w-4 shrink-0" />
                    <p className="text-xs font-semibold">{ins.title}</p>
                  </div>
                  <p className="text-[11px] text-muted-foreground leading-relaxed mb-2">{ins.desc}</p>
                  <button
                    onClick={() => toast.success(`${ins.action} — task initiated.`)}
                    className="text-[11px] font-medium text-primary hover:underline flex items-center gap-0.5"
                  >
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

// ============================================================
// Reorder Recommendations Table
// ============================================================
interface ReorderRow {
  id: string
  name: string
  sku: string
  unit: string
  cost: number
  totalStock: number
  reorderLevel: number
  safetyStock: number
  urgency: Urgency
  suggestedQty: number
  supplierName: string
  leadTime: number
}

function ReorderTable({ loading, data }: { loading: boolean; data: ReorderRow[] }) {
  const columns: Column<ReorderRow>[] = [
    {
      key: "name",
      header: "Product",
      sortable: true,
      sortValue: (r) => r.name,
      cell: (r) => (
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary/10">
            <ShoppingCart className="h-3.5 w-3.5 text-primary" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium truncate max-w-[200px]">{r.name}</p>
            <p className="text-[10px] text-muted-foreground font-mono">{r.sku}</p>
          </div>
        </div>
      ),
    },
    {
      key: "totalStock",
      header: "Current",
      sortable: true,
      sortValue: (r) => r.totalStock,
      cell: (r) => (
        <div className="flex flex-col">
          <span className="text-sm font-semibold tabular-nums">{formatNumber(r.totalStock)}</span>
          <span className="text-[10px] text-muted-foreground">{r.unit}</span>
        </div>
      ),
      className: "text-right",
      headerClassName: "text-right",
    },
    {
      key: "reorderLevel",
      header: "Reorder Lvl",
      sortable: true,
      sortValue: (r) => r.reorderLevel,
      cell: (r) => <span className="text-xs tabular-nums text-muted-foreground">{formatNumber(r.reorderLevel)}</span>,
      className: "text-right",
      headerClassName: "text-right",
    },
    {
      key: "safetyStock",
      header: "Safety",
      sortable: true,
      sortValue: (r) => r.safetyStock,
      cell: (r) => {
        const isCritical = r.totalStock <= r.safetyStock
        return (
          <span className={cn("text-xs tabular-nums", isCritical ? "text-rose-600 dark:text-rose-400 font-semibold" : "text-muted-foreground")}>
            {formatNumber(r.safetyStock)}
          </span>
        )
      },
      className: "text-right",
      headerClassName: "text-right",
    },
    {
      key: "suggestedQty",
      header: "Suggested Order",
      sortable: true,
      sortValue: (r) => r.suggestedQty,
      cell: (r) => (
        <div className="flex flex-col items-end">
          <span className="text-sm font-semibold tabular-nums text-primary">{formatNumber(r.suggestedQty)}</span>
          <span className="text-[10px] text-muted-foreground">{formatCurrency(r.suggestedQty * r.cost, "INR", true)}</span>
        </div>
      ),
      className: "text-right",
      headerClassName: "text-right",
    },
    {
      key: "supplierName",
      header: "Supplier",
      sortable: true,
      sortValue: (r) => r.supplierName,
      cell: (r) => (
        <div className="flex flex-col">
          <span className="text-xs truncate max-w-[140px]">{r.supplierName}</span>
          <span className="text-[10px] text-muted-foreground">{r.leadTime}d lead</span>
        </div>
      ),
    },
    {
      key: "urgency",
      header: "Urgency",
      sortable: true,
      sortValue: (r) => r.urgency,
      cell: (r) => <StatusBadge tone={urgencyTone[r.urgency]} dot size="sm">{r.urgency}</StatusBadge>,
    },
  ]

  return (
    <Card className="py-0">
      <CardHeader className="pb-2 flex-row items-center justify-between pt-5">
        <div>
          <CardTitle className="text-base flex items-center gap-2">
            <ShoppingCart className="h-4 w-4 text-primary" />
            Reorder Recommendations
          </CardTitle>
          <CardDescription className="text-xs">{data.length} products require replenishment — sorted by urgency</CardDescription>
        </div>
        <Button size="sm" variant="outline" className="h-8" onClick={() => toast.success(`Bulk PO generation queued for ${data.length} products.`)}>
          <Plus className="h-3.5 w-3.5" /> Generate All POs
        </Button>
      </CardHeader>
      <CardContent className="pt-0">
        {loading ? (
          <div className="space-y-2">
            <Skeleton className="h-9 w-full" />
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-11 w-full" />
            ))}
          </div>
        ) : (
          <DataTable
            columns={columns}
            data={data}
            searchKeys={["name", "sku", "supplierName"]}
            searchPlaceholder="Search products, SKUs, suppliers…"
            pageSize={8}
            rowActions={(row) => (
              <Button
                size="sm"
                variant={row.urgency === "Critical" ? "default" : "outline"}
                className="h-7"
                onClick={() => toast.success(`PO generated for ${row.name}: ${row.suggestedQty} units from ${row.supplierName}.`)}
              >
                <ShoppingCart className="h-3 w-3" /> Generate PO
              </Button>
            )}
          />
        )}
      </CardContent>
    </Card>
  )
}

// ============================================================
// AI Insights data
// ============================================================
const AI_INSIGHTS = [
  {
    icon: TrendingUp,
    toneClass: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20",
    title: "Q1 Demand Spike Predicted",
    desc: "AI projects 23% demand increase for Electronics in Q1 2025. Pre-order components now to avoid stockouts.",
    action: "View forecast breakdown",
  },
  {
    icon: AlertTriangle,
    toneClass: "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/20",
    title: "Stockout Risk: Steel Rod",
    desc: "Steel Rod (TMT 12mm) will stockout in 4 days at current sales velocity. Expedite PO from RawMat Trading.",
    action: "Create emergency PO",
  },
  {
    icon: Lightbulb,
    toneClass: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20",
    title: "Seasonal Pattern Detected",
    desc: "Safety Gear demand peaks in March (Holi festival safety drives). Increase safety stock by 35% for Feb-Mar.",
    action: "Adjust safety stock",
  },
  {
    icon: ArrowUpRight,
    toneClass: "bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/20",
    title: "Supplier Lead Time Improved",
    desc: "TechCorp reduced avg lead time from 7 to 5 days. Reorder points can be lowered by 22% to free ₹2.4L working capital.",
    action: "Recalculate reorder points",
  },
  {
    icon: Sparkles,
    toneClass: "bg-primary/10 text-primary border-primary/20",
    title: "Optimal Order Consolidation",
    desc: "Combine 6 pending orders to PackRight into a single PO. Save ₹18K in shipping and 2 days lead time.",
    action: "View consolidation plan",
  },
  {
    icon: Brain,
    toneClass: "bg-primary/10 text-primary border-primary/20",
    title: "Demand Variance Alert",
    desc: "Wireless Barcode Scanner actual demand deviates 18% from forecast. Model retraining recommended for accuracy.",
    action: "Retrain forecast model",
  },
]
