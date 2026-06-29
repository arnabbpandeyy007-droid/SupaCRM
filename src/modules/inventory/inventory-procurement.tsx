"use client"

import * as React from "react"
import {
  Bar, BarChart, CartesianGrid, Cell, ComposedChart, Legend, Line,
  Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts"
import {
  Plus, ShoppingCart, Clock, Package, IndianRupee, CheckCircle2, Truck,
  Star, MapPin, Mail, Phone, Building2, ShieldCheck, TrendingUp, Eye,
  FileText, Calendar, Warehouse as WHIcon, ArrowUpRight, Users,
} from "lucide-react"
import { motion } from "framer-motion"
import { toast } from "sonner"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { StatCard } from "@/components/ui/stat-card"
import { StatusBadge } from "@/components/ui/status-badge"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import { DataTable, type Column } from "@/components/crm/data-table"

import {
  PURCHASE_ORDERS, SUPPLIERS, WAREHOUSES, type PurchaseOrder, type Supplier,
} from "@/lib/inventory-data"
import { formatCurrency, formatDate, colorFromString, initials } from "@/lib/format"
import { cn } from "@/lib/utils"

// ---------- Status mappers ----------
type POStatus = PurchaseOrder["status"]

const PO_STATUS_TONE: Record<POStatus, "neutral" | "warning" | "info" | "brand" | "success" | "danger"> = {
  Draft: "neutral",
  "Pending Approval": "warning",
  Approved: "info",
  Sent: "brand",
  "Partially Received": "info",
  Received: "success",
  Closed: "neutral",
  Cancelled: "danger",
}

const PO_FILTER_TABS: { label: string; value: POStatus | "All" }[] = [
  { label: "All", value: "All" },
  { label: "Pending Approval", value: "Pending Approval" },
  { label: "Approved", value: "Approved" },
  { label: "Sent", value: "Sent" },
  { label: "Partially Received", value: "Partially Received" },
  { label: "Received", value: "Received" },
  { label: "Closed", value: "Closed" },
]

// Mock 6-month purchase trend
const PURCHASE_TREND = [
  { month: "Jul", count: 12, value: 4820000 },
  { month: "Aug", count: 15, value: 6150000 },
  { month: "Sep", count: 11, value: 5380000 },
  { month: "Oct", count: 18, value: 7920000 },
  { month: "Nov", count: 21, value: 9450000 },
  { month: "Dec", count: 17, value: 8210000 },
]

const PIE_COLORS = [
  "oklch(0.62 0.15 162)", "oklch(0.75 0.16 80)", "oklch(0.6 0.18 300)",
  "oklch(0.65 0.2 30)", "oklch(0.6 0.13 230)", "oklch(0.7 0.17 195)",
]

// ---------- Main component ----------
export function InventoryProcurement() {
  const [view, setView] = React.useState<"pos" | "suppliers">("pos")
  const [loading, setLoading] = React.useState(true)
  const [filter, setFilter] = React.useState<POStatus | "All">("All")
  const [detailPO, setDetailPO] = React.useState<PurchaseOrder | null>(null)
  const [orders, setOrders] = React.useState<PurchaseOrder[]>(PURCHASE_ORDERS)

  React.useEffect(() => {
    const t = setTimeout(() => setLoading(false), 400)
    return () => clearTimeout(t)
  }, [])

  const filteredPOs = React.useMemo(
    () => (filter === "All" ? orders : orders.filter((o) => o.status === filter)),
    [orders, filter]
  )

  // Stat cards
  const totalPOs = orders.length
  const pendingApproval = orders.filter((o) => o.status === "Pending Approval").length
  const partiallyReceived = orders.filter((o) => o.status === "Partially Received").length
  const totalValue = orders.reduce((s, o) => s + o.total, 0)

  const approvePO = (po: PurchaseOrder) => {
    setOrders((prev) => prev.map((o) => (o.id === po.id ? { ...o, status: "Approved" } : o)))
    toast.success(`PO ${po.number} approved`, { description: `Forwarded to ${po.supplierName} for fulfillment.` })
  }

  return (
    <div className="space-y-5">
      {/* View toggle */}
      <Tabs value={view} onValueChange={(v) => setView(v as "pos" | "suppliers")}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <TabsList className="bg-muted/60 p-1">
            <TabsTrigger value="pos" className="gap-1.5">
              <ShoppingCart className="h-3.5 w-3.5" /> Purchase Orders
            </TabsTrigger>
            <TabsTrigger value="suppliers" className="gap-1.5">
              <Users className="h-3.5 w-3.5" /> Suppliers
            </TabsTrigger>
          </TabsList>
          {view === "pos" ? (
            <Button
              size="sm"
              className="gradient-brand text-white shadow-brand hover:opacity-95"
              onClick={() => toast.info("New Purchase Order", { description: "Opening PO wizard — select supplier, items & warehouse." })}
            >
              <Plus className="h-4 w-4" /> New PO
            </Button>
          ) : (
            <Button
              size="sm"
              variant="outline"
              onClick={() => toast.info("Add Supplier", { description: "Supplier onboarding form will open here." })}
            >
              <Plus className="h-4 w-4" /> Add Supplier
            </Button>
          )}
        </div>

        {/* ============ PO VIEW ============ */}
        <TabsContent value="pos" className="mt-5 space-y-5">
          {/* Stat cards */}
          {loading ? (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Card key={i}><CardContent className="p-5"><Skeleton className="h-20 w-full" /></CardContent></Card>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              <StatCard title="Total POs" value={totalPOs} icon={ShoppingCart} gradient="brand" subtitle="All statuses" delay={0} />
              <StatCard title="Pending Approval" value={pendingApproval} icon={Clock} gradient="amber" subtitle="Awaiting action" delay={0.05} />
              <StatCard title="Partially Received" value={partiallyReceived} icon={Package} gradient="violet" subtitle="In transit / partial" delay={0.1} />
              <StatCard title="Total Value" value={formatCurrency(totalValue, "INR", true)} icon={IndianRupee} change={6.4} changeLabel="vs last month" gradient="teal" delay={0.15} />
            </div>
          )}

          {/* Trend chart */}
          {!loading && (
            <Card>
              <CardHeader className="pb-2 flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-base flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-primary" /> Purchase Trend
                  </CardTitle>
                  <CardDescription className="text-xs">PO count vs value (last 6 months)</CardDescription>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-primary" />Count</span>
                  <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-amber-400" />Value</span>
                </div>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={240}>
                  <ComposedChart data={PURCHASE_TREND} margin={{ top: 5, right: 5, left: -10, bottom: 0 }}>
                    <defs>
                      <linearGradient id="poBarGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="oklch(0.62 0.15 162)" stopOpacity={0.85} />
                        <stop offset="95%" stopColor="oklch(0.62 0.15 162)" stopOpacity={0.35} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0 0 / 0.5)" vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} />
                    <YAxis yAxisId="left" tick={{ fontSize: 11 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} />
                    <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false}
                      tickFormatter={(v) => v >= 10000000 ? `₹${(v / 10000000).toFixed(1)}Cr` : `₹${(v / 100000).toFixed(0)}L`} />
                    <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.9 0 0)", fontSize: 12 }} />
                    <Bar yAxisId="left" dataKey="count" fill="url(#poBarGrad)" name="PO Count" radius={[4, 4, 0, 0]} barSize={28} />
                    <Line yAxisId="right" type="monotone" dataKey="value" stroke="oklch(0.75 0.16 80)" strokeWidth={2.5} dot={{ r: 3, fill: "oklch(0.75 0.16 80)" }} name="PO Value" />
                  </ComposedChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}

          {/* Filter tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 -mb-1">
            {PO_FILTER_TABS.map((t) => {
              const count = t.value === "All" ? orders.length : orders.filter((o) => o.status === t.value).length
              const active = filter === t.value
              return (
                <button
                  key={t.value}
                  onClick={() => setFilter(t.value)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors",
                    active
                      ? "gradient-brand text-white border-transparent shadow-brand"
                      : "bg-card text-muted-foreground border-border hover:bg-muted/60 hover:text-foreground"
                  )}
                >
                  {t.label}
                  <span className={cn("rounded-full px-1.5 py-0 text-[10px] font-semibold", active ? "bg-white/25" : "bg-muted")}>{count}</span>
                </button>
              )
            })}
          </div>

          {/* PO Table */}
          {loading ? (
            <Card><CardContent className="p-4 space-y-3">
              {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}
            </CardContent></Card>
          ) : (
            <PurchaseOrderTable
              orders={filteredPOs}
              onView={(po) => setDetailPO(po)}
              onApprove={approvePO}
            />
          )}
        </TabsContent>

        {/* ============ SUPPLIERS VIEW ============ */}
        <TabsContent value="suppliers" className="mt-5 space-y-5">
          <SuppliersView loading={loading} />
        </TabsContent>
      </Tabs>

      {/* PO detail dialog */}
      <PODetailDialog po={detailPO} onClose={() => setDetailPO(null)} onApprove={approvePO} />
    </div>
  )
}

// ---------- PO Table ----------
function PurchaseOrderTable({
  orders, onView, onApprove,
}: {
  orders: PurchaseOrder[]
  onView: (po: PurchaseOrder) => void
  onApprove: (po: PurchaseOrder) => void
}) {
  const columns: Column<PurchaseOrder>[] = [
    {
      key: "number",
      header: "PO Number",
      sortable: true,
      sortValue: (r) => r.number,
      cell: (r) => (
        <button onClick={() => onView(r)} className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline">
          {r.number}
          <Eye className="h-3 w-3 opacity-60" />
        </button>
      ),
    },
    {
      key: "supplier",
      header: "Supplier",
      sortable: true,
      sortValue: (r) => r.supplierName,
      cell: (r) => (
        <div className="flex items-center gap-2">
          <span className={cn("flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[10px] font-semibold", colorFromString(r.supplierName))}>
            {initials(r.supplierName)}
          </span>
          <span className="truncate max-w-[180px] text-sm">{r.supplierName}</span>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      sortable: true,
      sortValue: (r) => r.status,
      cell: (r) => <StatusBadge tone={PO_STATUS_TONE[r.status]} size="sm" dot>{r.status}</StatusBadge>,
    },
    {
      key: "orderDate",
      header: "Order Date",
      sortable: true,
      sortValue: (r) => r.orderDate,
      cell: (r) => <span className="text-xs text-muted-foreground">{formatDate(r.orderDate)}</span>,
    },
    {
      key: "expectedDate",
      header: "Expected",
      sortable: true,
      sortValue: (r) => r.expectedDate,
      cell: (r) => <span className="text-xs text-muted-foreground">{formatDate(r.expectedDate)}</span>,
    },
    {
      key: "items",
      header: "Items",
      cell: (r) => <Badge variant="outline" className="font-mono text-[10px]">{r.items.length}</Badge>,
    },
    {
      key: "total",
      header: "Total",
      sortable: true,
      sortValue: (r) => r.total,
      headerClassName: "text-right",
      className: "text-right",
      cell: (r) => <span className="font-semibold tabular-nums">{formatCurrency(r.total, "INR", true)}</span>,
    },
    {
      key: "warehouse",
      header: "Warehouse",
      cell: (r) => {
        const wh = WAREHOUSES.find((w) => w.id === r.warehouseId)
        return wh ? (
          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
            <WHIcon className="h-3 w-3" /> {wh.code}
          </span>
        ) : <span className="text-xs text-muted-foreground">—</span>
      },
    },
  ]

  return (
    <DataTable
      columns={columns}
      data={orders}
      searchKeys={["number", "supplierName", "status"]}
      searchPlaceholder="Search PO number, supplier…"
      pageSize={8}
      onRowClick={onView}
      rowActions={(row) =>
        row.status === "Pending Approval" ? (
          <Button size="sm" variant="outline" className="h-7 gap-1 text-[11px]" onClick={() => onApprove(row)}>
            <CheckCircle2 className="h-3 w-3" /> Approve
          </Button>
        ) : null
      }
      emptyTitle="No purchase orders"
      emptyDescription="No POs match the selected filter."
    />
  )
}

// ---------- PO Detail Dialog ----------
function PODetailDialog({
  po, onClose, onApprove,
}: {
  po: PurchaseOrder | null
  onClose: () => void
  onApprove: (po: PurchaseOrder) => void
}) {
  const supplier = po ? SUPPLIERS.find((s) => s.id === po.supplierId) : null
  const wh = po ? WAREHOUSES.find((w) => w.id === po.warehouseId) : null
  const totalItems = po?.items.reduce((s, it) => s + it.qty, 0) ?? 0
  const totalReceived = po?.items.reduce((s, it) => s + it.received, 0) ?? 0
  const progress = totalItems ? Math.round((totalReceived / totalItems) * 100) : 0

  return (
    <Dialog open={!!po} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        {po && (
          <>
            <DialogHeader>
              <div className="flex flex-wrap items-center gap-2">
                <DialogTitle className="text-lg font-bold">{po.number}</DialogTitle>
                <StatusBadge tone={PO_STATUS_TONE[po.status]} dot>{po.status}</StatusBadge>
              </div>
              <DialogDescription>Purchase order detail · {po.currency}</DialogDescription>
            </DialogHeader>

            {/* Meta grid */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <MetaTile icon={Calendar} label="Order Date" value={formatDate(po.orderDate)} />
              <MetaTile icon={Truck} label="Expected Date" value={formatDate(po.expectedDate)} />
              <MetaTile icon={CheckCircle2} label="Received Date" value={po.receivedDate ? formatDate(po.receivedDate) : "—"} />
              <MetaTile icon={ShieldCheck} label="Approver" value={po.approver} />
            </div>

            {/* Supplier + Warehouse */}
            <div className="grid gap-3 sm:grid-cols-2">
              {supplier && (
                <div className="rounded-xl border bg-card p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <div className={cn("flex h-8 w-8 items-center justify-center rounded-lg text-xs font-semibold", colorFromString(supplier.name))}>
                      {initials(supplier.name)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold leading-tight">{supplier.name}</p>
                      <p className="text-[10px] text-muted-foreground">{supplier.category}</p>
                    </div>
                  </div>
                  <div className="space-y-1 text-xs">
                    <p className="flex items-center gap-1.5 text-muted-foreground"><Users className="h-3 w-3" /> {supplier.contactPerson}</p>
                    <p className="flex items-center gap-1.5 text-muted-foreground"><Mail className="h-3 w-3" /> {supplier.email}</p>
                    <p className="flex items-center gap-1.5 text-muted-foreground"><Phone className="h-3 w-3" /> {supplier.phone}</p>
                  </div>
                </div>
              )}
              {wh && (
                <div className="rounded-xl border bg-card p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <WHIcon className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold leading-tight">{wh.name}</p>
                      <p className="text-[10px] text-muted-foreground">{wh.code} · {wh.city}</p>
                    </div>
                  </div>
                  <div className="space-y-1 text-xs text-muted-foreground">
                    <p className="flex items-center gap-1.5"><MapPin className="h-3 w-3" /> {wh.location}</p>
                    <p className="flex items-center gap-1.5"><Building2 className="h-3 w-3" /> {wh.type} · {wh.temperature}</p>
                    <p className="flex items-center gap-1.5"><Users className="h-3 w-3" /> Manager: {wh.manager}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Receipt progress */}
            {po.status !== "Draft" && po.status !== "Pending Approval" && (
              <div className="rounded-xl border bg-muted/30 p-3">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-medium">Receipt Progress</span>
                  <span className="text-muted-foreground">{totalReceived} / {totalItems} units ({progress}%)</span>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <div className="h-full gradient-brand rounded-full transition-all" style={{ width: `${progress}%` }} />
                </div>
              </div>
            )}

            {/* Items table */}
            <div className="rounded-xl border overflow-hidden">
              <div className="overflow-x-auto max-h-72 overflow-y-auto">
                <Table>
                  <TableHeader className="sticky top-0 bg-muted/60">
                    <TableRow>
                      <TableHead className="text-xs">Item</TableHead>
                      <TableHead className="text-xs">SKU</TableHead>
                      <TableHead className="text-xs text-right">Qty</TableHead>
                      <TableHead className="text-xs text-right">Received</TableHead>
                      <TableHead className="text-xs text-right">Unit Cost</TableHead>
                      <TableHead className="text-xs text-right">Line Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {po.items.map((it, i) => (
                      <TableRow key={i}>
                        <TableCell className="text-sm font-medium py-2">{it.name}</TableCell>
                        <TableCell className="text-xs font-mono text-muted-foreground py-2">{it.sku}</TableCell>
                        <TableCell className="text-right text-sm tabular-nums py-2">{it.qty}</TableCell>
                        <TableCell className="text-right text-sm tabular-nums py-2">
                          {it.received > 0 ? (
                            <span className={cn(it.received < it.qty ? "text-amber-600 dark:text-amber-400 font-medium" : "text-emerald-600 dark:text-emerald-400 font-medium")}>
                              {it.received}
                            </span>
                          ) : <span className="text-muted-foreground">—</span>}
                        </TableCell>
                        <TableCell className="text-right text-sm tabular-nums py-2">{formatCurrency(it.unitCost, "INR", true)}</TableCell>
                        <TableCell className="text-right text-sm font-semibold tabular-nums py-2">{formatCurrency(it.qty * it.unitCost, "INR", true)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>

            {/* Totals */}
            <div className="flex justify-end">
              <div className="w-full sm:w-72 space-y-1.5 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span className="tabular-nums">{formatCurrency(po.subtotal, "INR")}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">GST (18%)</span><span className="tabular-nums">{formatCurrency(po.tax, "INR")}</span></div>
                <div className="flex justify-between border-t pt-2 text-base font-bold"><span>Total</span><span className="tabular-nums text-primary">{formatCurrency(po.total, "INR")}</span></div>
              </div>
            </div>

            <DialogFooter className="gap-2">
              <Button variant="outline" onClick={() => toast.info("Export PO", { description: `${po.number}.pdf will be generated.` })}>
                <FileText className="h-4 w-4" /> Export PDF
              </Button>
              {po.status === "Pending Approval" ? (
                <Button className="gradient-brand text-white shadow-brand" onClick={() => { onApprove(po); onClose() }}>
                  <CheckCircle2 className="h-4 w-4" /> Approve PO
                </Button>
              ) : (
                <Button variant="outline" onClick={onClose}>Close</Button>
              )}
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}

function MetaTile({ icon: Icon, label, value }: { icon: typeof Calendar; label: string; value: string }) {
  return (
    <div className="rounded-lg border bg-card p-2.5">
      <p className="text-[10px] uppercase tracking-wide text-muted-foreground flex items-center gap-1"><Icon className="h-3 w-3" /> {label}</p>
      <p className="text-sm font-semibold mt-0.5">{value}</p>
    </div>
  )
}

// ---------- Suppliers View ----------
function SuppliersView({ loading }: { loading: boolean }) {
  const activeSuppliers = SUPPLIERS.filter((s) => s.status === "Active").length
  const avgRating = (SUPPLIERS.reduce((s, x) => s + x.rating, 0) / SUPPLIERS.length).toFixed(1)
  const totalSpend = SUPPLIERS.reduce((s, x) => s + x.totalValue, 0)
  const avgOnTime = Math.round(SUPPLIERS.reduce((s, x) => s + x.onTimeRate, 0) / SUPPLIERS.length)

  const perfData = SUPPLIERS.map((s) => ({
    name: s.name.length > 16 ? s.name.slice(0, 14) + "…" : s.name,
    onTime: s.onTimeRate,
    quality: s.qualityRate,
  }))

  if (loading) {
    return (
      <>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}><CardContent className="p-5"><Skeleton className="h-20 w-full" /></CardContent></Card>
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-2"><CardContent className="p-4"><Skeleton className="h-72 w-full" /></CardContent></Card>
          <Card><CardContent className="p-4"><Skeleton className="h-72 w-full" /></CardContent></Card>
        </div>
      </>
    )
  }

  return (
    <>
      {/* Supplier KPIs */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="Total Suppliers" value={SUPPLIERS.length} icon={Users} gradient="brand" subtitle={`${activeSuppliers} active`} delay={0} />
        <StatCard title="Avg Rating" value={`${avgRating} / 5`} icon={Star} gradient="amber" subtitle="Across all suppliers" delay={0.05} />
        <StatCard title="Total Spend" value={formatCurrency(totalSpend, "INR", true)} icon={IndianRupee} change={4.8} changeLabel="YTD" gradient="teal" delay={0.1} />
        <StatCard title="Avg On-Time" value={`${avgOnTime}%`} icon={Truck} gradient="violet" subtitle="Delivery performance" delay={0.15} />
      </div>

      {/* Performance chart */}
      <Card>
        <CardHeader className="pb-2 flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base">Supplier Performance</CardTitle>
            <CardDescription className="text-xs">On-time vs quality rate (%)</CardDescription>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-primary" />On-Time</span>
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-amber-400" />Quality</span>
          </div>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={perfData} layout="vertical" margin={{ top: 5, right: 20, left: 5, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0 0 / 0.5)" horizontal={false} />
              <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} unit="%" />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} width={120} />
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.9 0 0)", fontSize: 12 }} formatter={(v: number) => `${v}%`} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="onTime" fill="oklch(0.62 0.15 162)" name="On-Time %" radius={[0, 4, 4, 0]} barSize={10} />
              <Bar dataKey="quality" fill="oklch(0.75 0.16 80)" name="Quality %" radius={[0, 4, 4, 0]} barSize={10} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Supplier cards grid */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {SUPPLIERS.map((s, i) => (
          <SupplierCard key={s.id} supplier={s} delay={i * 0.04} />
        ))}
      </div>
    </>
  )
}

function SupplierCard({ supplier: s, delay }: { supplier: Supplier; delay: number }) {
  const rating = Math.round(s.rating)
  const tone = s.status === "Active" ? "success" : s.status === "Inactive" ? "warning" : "danger"
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, duration: 0.3 }}>
      <Card className="group h-full hover:shadow-lg hover:-translate-y-0.5 transition-all">
        <CardContent className="p-4 space-y-3">
          {/* Header */}
          <div className="flex items-start gap-2.5">
            <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold", colorFromString(s.name))}>
              {initials(s.name)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold truncate">{s.name}</p>
              <p className="text-[11px] text-muted-foreground truncate">{s.contactPerson}</p>
            </div>
            <StatusBadge tone={tone} size="sm" dot>{s.status}</StatusBadge>
          </div>

          {/* Rating + category */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className={cn("h-3 w-3", i < rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30")} />
              ))}
              <span className="ml-1 text-[11px] font-semibold tabular-nums">{s.rating.toFixed(1)}</span>
            </div>
            <Badge variant="outline" className="text-[10px]">{s.category}</Badge>
          </div>

          {/* Metrics */}
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg bg-muted/40 p-2">
              <p className="text-[10px] uppercase text-muted-foreground">On-Time</p>
              <p className={cn("text-sm font-bold tabular-nums", s.onTimeRate >= 90 ? "text-emerald-600 dark:text-emerald-400" : s.onTimeRate >= 80 ? "text-amber-600 dark:text-amber-400" : "text-rose-600 dark:text-rose-400")}>
                {s.onTimeRate}%
              </p>
            </div>
            <div className="rounded-lg bg-muted/40 p-2">
              <p className="text-[10px] uppercase text-muted-foreground">Quality</p>
              <p className={cn("text-sm font-bold tabular-nums", s.qualityRate >= 90 ? "text-emerald-600 dark:text-emerald-400" : s.qualityRate >= 80 ? "text-amber-600 dark:text-amber-400" : "text-rose-600 dark:text-rose-400")}>
                {s.qualityRate}%
              </p>
            </div>
            <div className="rounded-lg bg-muted/40 p-2">
              <p className="text-[10px] uppercase text-muted-foreground">Lead Time</p>
              <p className="text-sm font-bold tabular-nums">{s.leadTime}<span className="text-[10px] text-muted-foreground">d</span></p>
            </div>
            <div className="rounded-lg bg-muted/40 p-2">
              <p className="text-[10px] uppercase text-muted-foreground">Orders</p>
              <p className="text-sm font-bold tabular-nums">{s.totalOrders}</p>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between border-t pt-2.5">
            <div>
              <p className="text-[10px] uppercase text-muted-foreground flex items-center gap-1"><MapPin className="h-3 w-3" /> {s.city}</p>
              <p className="text-sm font-bold tabular-nums mt-0.5">{formatCurrency(s.totalValue, "INR", true)}</p>
            </div>
            <Button size="sm" variant="ghost" className="h-7 gap-1 text-[11px]"
              onClick={() => toast.info(`View ${s.name}`, { description: `Opening supplier profile & order history.` })}
            >
              <ArrowUpRight className="h-3 w-3" /> View
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}
