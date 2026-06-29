"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { toast } from "sonner"
import {
  Factory, ClipboardList, CheckCircle2, DollarSign, Plus, Eye, Download,
  RefreshCw, Clock, Wrench, Layers, Package, PlayCircle, Settings2,
} from "lucide-react"
import {
  Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip,
} from "recharts"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { StatCard } from "@/components/ui/stat-card"
import { StatusBadge } from "@/components/ui/status-badge"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { DataTable, type Column } from "@/components/crm/data-table"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog"
import {
  BOMS, PRODUCTION_ORDERS, WAREHOUSES, type BOM, type ProductionOrder,
} from "@/lib/inventory-data"
import { formatCurrency, formatDate } from "@/lib/format"
import { cn } from "@/lib/utils"

// ---- helpers ----
function warehouseCode(id: string) {
  return WAREHOUSES.find((w) => w.id === id)?.code ?? "—"
}

const prodStatusTone: Record<ProductionOrder["status"], "neutral" | "warning" | "success" | "danger"> = {
  Planned: "neutral",
  "In Progress": "warning",
  Completed: "success",
  Cancelled: "danger",
}

const PROD_COLORS: Record<ProductionOrder["status"], string> = {
  Planned: "oklch(0.7 0.02 165)",
  "In Progress": "oklch(0.75 0.16 80)",
  Completed: "oklch(0.62 0.15 162)",
  Cancelled: "oklch(0.58 0.22 25)",
}

// ============================================================
// Main module
// ============================================================
export function InventoryManufacturing() {
  const [loading, setLoading] = React.useState(true)
  const [tab, setTab] = React.useState("orders")
  const [detailBom, setDetailBom] = React.useState<BOM | null>(null)

  React.useEffect(() => {
    const t = setTimeout(() => setLoading(false), 600)
    return () => clearTimeout(t)
  }, [])

  const activeBoms = BOMS.filter((b) => b.status === "Active").length
  const inProgress = PRODUCTION_ORDERS.filter((p) => p.status === "In Progress").length
  const completedThisMonth = PRODUCTION_ORDERS.filter((p) => p.status === "Completed").length
  const totalCost = PRODUCTION_ORDERS.filter((p) => p.status !== "Cancelled").reduce((s, p) => s + p.cost, 0)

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
              Production &amp; Bill of Materials
            </span>
            <h2 className="text-xl sm:text-2xl font-bold">Manufacturing Console</h2>
            <p className="text-sm text-white/80 max-w-lg">
              <span className="font-semibold text-white">{BOMS.length} BOMs</span> defined ·{" "}
              <span className="font-semibold text-white">{PRODUCTION_ORDERS.length} production orders</span> ·{" "}
              <span className="font-semibold text-white">{inProgress} in progress</span> ·{" "}
              <span className="font-semibold text-white">{completedThisMonth} completed</span> this month
            </p>
          </div>
          <div className="flex gap-2">
            <div className="rounded-xl bg-white/15 px-4 py-2 backdrop-blur-sm">
              <p className="text-[10px] uppercase tracking-wide text-white/70">Yield</p>
              <p className="text-2xl font-bold">96.4%</p>
            </div>
            <div className="rounded-xl bg-white/15 px-4 py-2 backdrop-blur-sm">
              <p className="text-[10px] uppercase tracking-wide text-white/70">Avg Cycle</p>
              <p className="text-2xl font-bold">2.1<span className="text-sm text-white/70">d</span></p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard
          title="Active BOMs"
          value={loading ? "—" : activeBoms}
          icon={ClipboardList}
          change={2.1}
          changeLabel="vs last month"
          gradient="brand"
          delay={0}
        />
        <StatCard
          title="In Progress Orders"
          value={loading ? "—" : inProgress}
          icon={Factory}
          gradient="amber"
          subtitle="Currently in production"
          delay={0.05}
        />
        <StatCard
          title="Completed (Month)"
          value={loading ? "—" : completedThisMonth}
          icon={CheckCircle2}
          change={12.5}
          changeLabel="vs last month"
          gradient="teal"
          delay={0.1}
        />
        <StatCard
          title="Total Production Cost"
          value={loading ? "—" : formatCurrency(totalCost, "INR", true)}
          icon={DollarSign}
          gradient="violet"
          subtitle="Excluding cancelled"
          delay={0.15}
        />
      </div>

      {/* Tabs */}
      <Tabs value={tab} onValueChange={setTab} className="w-full">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <TabsList className="h-9">
            <TabsTrigger value="orders" className="gap-1.5">
              <Factory className="h-3.5 w-3.5" /> Production Orders
            </TabsTrigger>
            <TabsTrigger value="boms" className="gap-1.5">
              <ClipboardList className="h-3.5 w-3.5" /> Bill of Materials
            </TabsTrigger>
          </TabsList>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="h-9" onClick={() => toast.info("Manufacturing report queued for export.")}>
              <Download className="h-4 w-4" /> Export
            </Button>
            <Button variant="outline" size="sm" className="h-9" onClick={() => { setLoading(true); setTimeout(() => setLoading(false), 600); toast.success("Manufacturing data refreshed.") }}>
              <RefreshCw className="h-4 w-4" /> Refresh
            </Button>
            <Button
              size="sm"
              className="h-9"
              onClick={() => toast.info(tab === "orders" ? "New production order form will open." : "New BOM builder will open.")}
            >
              <Plus className="h-4 w-4" />
              {tab === "orders" ? "New Production Order" : "New BOM"}
            </Button>
          </div>
        </div>

        <TabsContent value="orders" className="mt-4 space-y-4">
          <ProductionOrdersView loading={loading} />
        </TabsContent>

        <TabsContent value="boms" className="mt-4 space-y-4">
          <BomsView loading={loading} onView={(b) => setDetailBom(b)} />
        </TabsContent>
      </Tabs>

      {/* BOM detail dialog */}
      <BomDetailDialog bom={detailBom} onClose={() => setDetailBom(null)} />
    </div>
  )
}

// ============================================================
// Production Orders View (DataTable + Donut chart)
// ============================================================
function ProductionOrdersView({ loading }: { loading: boolean }) {
  const columns: Column<ProductionOrder>[] = [
    {
      key: "number",
      header: "Order #",
      sortable: true,
      sortValue: (r) => r.number,
      cell: (r) => (
        <div className="flex flex-col">
          <span className="font-mono text-xs font-semibold">{r.number}</span>
          <span className="text-[10px] text-muted-foreground">{warehouseCode(r.warehouseId)}</span>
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
          <span className="text-sm font-medium truncate max-w-[220px]">{r.productName}</span>
        </div>
      ),
    },
    {
      key: "qty",
      header: "Qty",
      sortable: true,
      sortValue: (r) => r.qty,
      cell: (r) => <span className="text-sm font-medium tabular-nums">{r.qty}</span>,
      className: "text-right",
      headerClassName: "text-right",
    },
    {
      key: "status",
      header: "Status",
      sortable: true,
      sortValue: (r) => r.status,
      cell: (r) => <StatusBadge tone={prodStatusTone[r.status]} dot size="sm">{r.status}</StatusBadge>,
    },
    {
      key: "startDate",
      header: "Start",
      sortable: true,
      sortValue: (r) => r.startDate,
      cell: (r) => <span className="text-xs text-muted-foreground">{formatDate(r.startDate, "MMM d, yy")}</span>,
    },
    {
      key: "endDate",
      header: "End",
      sortable: true,
      sortValue: (r) => r.endDate ?? "",
      cell: (r) => (
        <span className={cn("text-xs", r.endDate ? "text-muted-foreground" : "text-amber-600 dark:text-amber-400")}>
          {r.endDate ? formatDate(r.endDate, "MMM d, yy") : "In production"}
        </span>
      ),
    },
    {
      key: "cost",
      header: "Cost",
      sortable: true,
      sortValue: (r) => r.cost,
      cell: (r) => (
        <span className={cn("text-sm font-semibold tabular-nums", r.status === "Cancelled" && "text-muted-foreground line-through")}>
          {formatCurrency(r.cost, "INR", true)}
        </span>
      ),
      className: "text-right",
      headerClassName: "text-right",
    },
  ]

  // Donut chart data
  const donutData = (["Planned", "In Progress", "Completed", "Cancelled"] as const).map((s) => ({
    name: s,
    value: PRODUCTION_ORDERS.filter((p) => p.status === s).length,
    color: PROD_COLORS[s],
  }))

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Card className="lg:col-span-2 py-0">
        <CardHeader className="pb-2 flex-row items-center justify-between pt-5">
          <div>
            <CardTitle className="text-base">Production Orders</CardTitle>
            <CardDescription className="text-xs">{PRODUCTION_ORDERS.length} total orders across all BOMs</CardDescription>
          </div>
          <Button size="sm" className="h-8" onClick={() => toast.info("New production order form will open.")}>
            <Plus className="h-3.5 w-3.5" /> New Order
          </Button>
        </CardHeader>
        <CardContent className="pt-0">
          {loading ? (
            <OrdersSkeleton />
          ) : (
            <DataTable
              columns={columns}
              data={PRODUCTION_ORDERS}
              searchKeys={["number", "productName"]}
              searchPlaceholder="Search order #, product…"
              pageSize={10}
              rowActions={(row) => (
                <div className="flex items-center justify-end gap-1">
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => toast.info(`Viewing ${row.number}`)}>
                    <Eye className="h-3.5 w-3.5" />
                  </Button>
                  {row.status === "Planned" && (
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => toast.success(`Production order ${row.number} started.`)}>
                      <PlayCircle className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              )}
              onRowClick={(row) => toast.info(`Viewing ${row.number}`)}
            />
          )}
        </CardContent>
      </Card>

      {/* Status donut */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Production Status</CardTitle>
          <CardDescription className="text-xs">Orders by current status</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <Skeleton className="h-[180px] w-full" />
          ) : (
            <>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={donutData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} stroke="none">
                    {donutData.map((d, i) => <Cell key={i} fill={d.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.9 0 0)", fontSize: 12 }} />
                  <Legend
                    verticalAlign="bottom"
                    iconType="circle"
                    iconSize={8}
                    formatter={(value) => <span className="text-[10px] text-muted-foreground">{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {donutData.map((d) => (
                  <div key={d.name} className="rounded-lg border bg-muted/30 px-2.5 py-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground truncate">{d.name}</span>
                      <span className="font-semibold tabular-nums">{d.value}</span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

// ============================================================
// BOMs View (Cards)
// ============================================================
function BomsView({ loading, onView }: { loading: boolean; onView: (b: BOM) => void }) {
  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-56" />
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {BOMS.map((bom, i) => {
          const unitCost = bom.components.reduce((s, c) => s + c.unitCost, 0)
          return (
            <motion.div
              key={bom.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05, duration: 0.35 }}
            >
              <Card className="group h-full hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300">
                <CardHeader className="pb-2 flex-row items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Layers className="h-4 w-4" />
                      </div>
                      <CardTitle className="text-sm leading-tight">{bom.name}</CardTitle>
                    </div>
                    <p className="mt-1.5 text-xs text-muted-foreground truncate">{bom.productName}</p>
                  </div>
                  <StatusBadge tone={bom.status === "Active" ? "success" : "neutral"} size="sm" dot>
                    {bom.status}
                  </StatusBadge>
                </CardHeader>
                <CardContent className="space-y-3">
                  {/* Components preview */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[10px] uppercase tracking-wide text-muted-foreground">
                      <span>Components</span>
                      <span>{bom.components.length} items</span>
                    </div>
                    <div className="space-y-1 max-h-28 overflow-y-auto scrollbar-none">
                      {bom.components.slice(0, 4).map((c, j) => (
                        <div key={j} className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <Wrench className="h-3 w-3 text-muted-foreground shrink-0" />
                            <span className="truncate">{c.name}</span>
                            <span className="text-muted-foreground shrink-0">×{c.qty}</span>
                          </div>
                          <span className="font-medium tabular-nums shrink-0">{formatCurrency(c.unitCost * c.qty, "INR", true)}</span>
                        </div>
                      ))}
                      {bom.components.length > 4 && (
                        <div className="text-[10px] text-muted-foreground pl-1">
                          +{bom.components.length - 4} more components
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t">
                    <div>
                      <p className="text-[10px] uppercase text-muted-foreground">Unit Cost</p>
                      <p className="text-sm font-bold tabular-nums">{formatCurrency(unitCost, "INR", true)}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase text-muted-foreground">Production Time</p>
                      <p className="text-sm font-bold tabular-nums flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {bom.productionTime}h
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 pt-1">
                    <Button size="sm" variant="outline" className="h-8 flex-1" onClick={() => onView(bom)}>
                      <Eye className="h-3.5 w-3.5" /> View Details
                    </Button>
                    <Button size="sm" variant="ghost" className="h-8" onClick={() => toast.success(`Production order initiated for ${bom.productName}.`)}>
                      <Factory className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )
        })}

        {/* New BOM card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: BOMS.length * 0.05, duration: 0.35 }}
        >
          <button
            onClick={() => toast.info("BOM builder will open.")}
            className="flex h-full w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-muted/30 p-6 text-muted-foreground transition-colors hover:border-primary hover:bg-primary/5 hover:text-primary min-h-[200px]"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-background border">
              <Plus className="h-6 w-6" />
            </div>
            <p className="mt-3 text-sm font-semibold">Create New BOM</p>
            <p className="mt-1 text-xs text-center max-w-[200px]">Define components, costs, and production time for a new product assembly.</p>
          </button>
        </motion.div>
      </div>
    </div>
  )
}

// ============================================================
// BOM Detail Dialog
// ============================================================
function BomDetailDialog({ bom, onClose }: { bom: BOM | null; onClose: () => void }) {
  const unitCost = bom ? bom.components.reduce((s, c) => s + c.unitCost * c.qty, 0) : 0
  return (
    <Dialog open={!!bom} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-lg">
        {bom && (
          <>
            <DialogHeader>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg gradient-brand text-white">
                  <Layers className="h-5 w-5" />
                </div>
                <div>
                  <DialogTitle className="text-base">{bom.name}</DialogTitle>
                  <DialogDescription className="text-xs">{bom.productName}</DialogDescription>
                </div>
              </div>
            </DialogHeader>

            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-lg bg-muted/40 p-2.5">
                <p className="text-[10px] uppercase text-muted-foreground">Status</p>
                <StatusBadge tone={bom.status === "Active" ? "success" : "neutral"} size="sm" dot className="mt-1">
                  {bom.status}
                </StatusBadge>
              </div>
              <div className="rounded-lg bg-muted/40 p-2.5">
                <p className="text-[10px] uppercase text-muted-foreground">Components</p>
                <p className="text-sm font-bold mt-0.5">{bom.components.length}</p>
              </div>
              <div className="rounded-lg bg-muted/40 p-2.5">
                <p className="text-[10px] uppercase text-muted-foreground">Prod. Time</p>
                <p className="text-sm font-bold mt-0.5 flex items-center gap-1">
                  <Clock className="h-3 w-3" /> {bom.productionTime}h
                </p>
              </div>
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Component Breakdown</p>
              <div className="rounded-lg border overflow-hidden">
                <div className="grid grid-cols-[1fr_auto_auto] gap-2 bg-muted/40 px-3 py-2 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                  <span>Component</span>
                  <span className="text-right w-16">Qty</span>
                  <span className="text-right w-20">Line Cost</span>
                </div>
                <div className="divide-y">
                  {bom.components.map((c, i) => (
                    <div key={i} className="grid grid-cols-[1fr_auto_auto] gap-2 px-3 py-2 items-center text-xs">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <Wrench className="h-3 w-3 text-muted-foreground shrink-0" />
                        <span className="truncate">{c.name}</span>
                      </div>
                      <span className="text-right w-16 tabular-nums text-muted-foreground">×{c.qty}</span>
                      <span className="text-right w-20 font-medium tabular-nums">{formatCurrency(c.unitCost * c.qty, "INR", true)}</span>
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-[1fr_auto] gap-2 bg-primary/5 px-3 py-2.5 items-center border-t">
                  <span className="text-xs font-semibold">Total Cost per Unit</span>
                  <span className="text-right font-bold tabular-nums text-primary">{formatCurrency(unitCost, "INR")}</span>
                </div>
              </div>
            </div>

            <DialogFooter className="gap-2 sm:gap-2">
              <Button variant="outline" onClick={onClose}>Close</Button>
              <Button variant="outline" onClick={() => toast.info("BOM duplication form will open.")}>
                <Settings2 className="h-3.5 w-3.5" /> Duplicate
              </Button>
              <Button onClick={() => { toast.success(`Production order created for ${bom.productName}.`); onClose() }}>
                <Factory className="h-3.5 w-3.5" /> Create Production Order
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}

// ============================================================
// Skeleton
// ============================================================
function OrdersSkeleton() {
  return (
    <div className="space-y-2">
      <div className="flex justify-between">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-9 w-32" />
      </div>
      <div className="rounded-xl border overflow-hidden">
        <Skeleton className="h-9 w-full" />
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-11 w-full rounded-none" />
        ))}
      </div>
    </div>
  )
}
