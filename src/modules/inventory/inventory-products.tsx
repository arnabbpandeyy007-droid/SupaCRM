"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { toast } from "sonner"
import {
  Package, Boxes, DollarSign, AlertTriangle, Plus, Search, Eye, Barcode,
  Truck, ShieldCheck, Layers, MapPin, Building2, Tag, Ruler,
  Weight, Percent, FileText, ClipboardCheck, X,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { StatCard } from "@/components/ui/stat-card"
import { StatusBadge } from "@/components/ui/status-badge"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/ui/empty-state"
import { DataTable, type Column } from "@/components/crm/data-table"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import {
  PRODUCTS, WAREHOUSES, SUPPLIERS, CATEGORIES, type InventoryProduct,
} from "@/lib/inventory-data"
import { formatCurrency, formatNumber } from "@/lib/format"
import { cn } from "@/lib/utils"

// ---------- helpers ----------
const abcTone = (abc: string) =>
  abc === "A" ? "success" : abc === "B" ? "info" : "neutral"

const fsnTone = (fsn: string) =>
  fsn === "F" ? "success" : fsn === "S" ? "warning" : "danger"

const statusTone = (s: string) =>
  s === "Active" ? "success" : s === "Inactive" ? "warning" : "neutral"

// Stable deterministic barcode bar pattern from the numeric barcode
function barcodeBars(code: string, bars = 36): number[] {
  let seed = 0
  for (let i = 0; i < code.length; i++) seed = (seed * 31 + code.charCodeAt(i)) >>> 0
  const out: number[] = []
  for (let i = 0; i < bars; i++) {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff
    out.push(1 + (seed % 4)) // widths 1..4
  }
  return out
}

// ---------- row type ----------
type Row = InventoryProduct

// ---------- main component ----------
export function InventoryProducts() {
  const [loading, setLoading] = React.useState(true)
  const [search, setSearch] = React.useState("")
  const [category, setCategory] = React.useState<string>("all")
  const [abc, setAbc] = React.useState<string>("all")
  const [detail, setDetail] = React.useState<InventoryProduct | null>(null)

  React.useEffect(() => {
    const t = setTimeout(() => setLoading(false), 350)
    return () => clearTimeout(t)
  }, [])

  // KPIs
  const totalProducts = PRODUCTS.length
  const activeProducts = PRODUCTS.filter((p) => p.status === "Active").length
  const inventoryValue = PRODUCTS.reduce((s, p) => s + p.cost * p.totalStock, 0)
  const lowStock = PRODUCTS.filter((p) => p.totalStock <= p.reorderLevel).length

  // Filter
  const q = search.trim().toLowerCase()
  const filtered = PRODUCTS.filter((p) => {
    if (q && !p.name.toLowerCase().includes(q) && !p.sku.toLowerCase().includes(q) && !p.barcode.includes(q)) return false
    if (category !== "all" && p.category !== category) return false
    if (abc !== "all" && p.abcClass !== abc) return false
    return true
  })

  const columns: Column<Row>[] = [
    {
      key: "name",
      header: "Product",
      sortable: true,
      sortValue: (r) => r.name,
      cell: (r) => (
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Package className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium truncate max-w-[220px]">{r.name}</p>
            <Badge variant="outline" className="mt-0.5 text-[10px] font-mono">{r.sku}</Badge>
          </div>
        </div>
      ),
    },
    {
      key: "category",
      header: "Category",
      cell: (r) => <span className="text-xs text-muted-foreground">{r.category}</span>,
    },
    {
      key: "brand",
      header: "Brand",
      cell: (r) => <Badge variant="secondary" className="text-[10px]">{r.brand}</Badge>,
    },
    {
      key: "cost",
      header: "Cost",
      sortable: true,
      sortValue: (r) => r.cost,
      cell: (r) => <span className="text-sm tabular-nums">{formatCurrency(r.cost, "INR", true)}</span>,
    },
    {
      key: "price",
      header: "Price",
      sortable: true,
      sortValue: (r) => r.price,
      cell: (r) => <span className="text-sm font-semibold tabular-nums">{formatCurrency(r.price, "INR", true)}</span>,
    },
    {
      key: "margin",
      header: "Margin",
      sortable: true,
      sortValue: (r) => ((r.price - r.cost) / r.price) * 100,
      cell: (r) => {
        const m = ((r.price - r.cost) / r.price) * 100
        return (
          <span className={cn("text-xs font-medium tabular-nums", m >= 60 ? "text-emerald-600 dark:text-emerald-400" : m >= 30 ? "text-amber-600 dark:text-amber-400" : "text-rose-600 dark:text-rose-400")}>
            {m.toFixed(1)}%
          </span>
        )
      },
    },
    {
      key: "stock",
      header: "Stock",
      sortable: true,
      sortValue: (r) => r.totalStock,
      cell: (r) => {
        const isLow = r.totalStock <= r.reorderLevel
        const pct = Math.min(100, Math.round((r.totalStock / Math.max(1, r.reorderLevel * 2)) * 100))
        return (
          <div className="w-28">
            <div className="flex items-center justify-between mb-1">
              <span className={cn("text-xs font-semibold tabular-nums", isLow && "text-rose-600 dark:text-rose-400")}>
                {formatNumber(r.totalStock)}
              </span>
              <span className="text-[10px] text-muted-foreground">/ {formatNumber(r.reorderLevel)}</span>
            </div>
            <Progress value={pct} className={cn("h-1.5", isLow ? "[&>div]:bg-rose-500" : pct > 80 ? "[&>div]:bg-amber-500" : "[&>div]:bg-emerald-500")} />
          </div>
        )
      },
    },
    {
      key: "abc",
      header: "ABC",
      cell: (r) => <StatusBadge tone={abcTone(r.abcClass)} size="sm">{r.abcClass}</StatusBadge>,
    },
    {
      key: "fsn",
      header: "FSN",
      cell: (r) => <StatusBadge tone={fsnTone(r.fsnClass)} size="sm">{r.fsnClass}</StatusBadge>,
    },
    {
      key: "status",
      header: "Status",
      cell: (r) => <StatusBadge tone={statusTone(r.status)} size="sm" dot>{r.status}</StatusBadge>,
    },
    {
      key: "actions",
      header: "",
      width: "w-12",
      cell: () => null,
    },
  ]

  return (
    <div className="space-y-5">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}
        className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Products Catalog</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Manage your inventory items — {totalProducts} products across {CATEGORIES.length} categories
          </p>
        </div>
        <Button className="gradient-brand text-white shadow-brand gap-1.5" onClick={() => toast.success("Add Product", { description: "Product creation form opened." })}>
          <Plus className="h-4 w-4" /> Add Product
        </Button>
      </motion.div>

      {/* StatCards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="Total Products" value={totalProducts} icon={Package} gradient="brand" delay={0} />
        <StatCard title="Active Products" value={activeProducts} icon={Boxes} gradient="teal" subtitle={`${Math.round((activeProducts / totalProducts) * 100)}% of catalog`} delay={0.05} />
        <StatCard title="Inventory Value" value={formatCurrency(inventoryValue, "INR", true)} icon={DollarSign} gradient="amber" subtitle="At cost price" delay={0.1} />
        <StatCard title="Low Stock" value={lowStock} icon={AlertTriangle} gradient="rose" subtitle="Below reorder level" delay={0.15} />
      </div>

      {/* Filter toolbar */}
      <Card>
        <CardContent className="p-3 sm:p-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, SKU, or barcode…"
                className="pl-9 h-9"
              />
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger size="sm" className="w-[170px]">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={abc} onValueChange={setAbc}>
                <SelectTrigger size="sm" className="w-[130px]">
                  <SelectValue placeholder="ABC Class" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Classes</SelectItem>
                  <SelectItem value="A">A — High Value</SelectItem>
                  <SelectItem value="B">B — Medium Value</SelectItem>
                  <SelectItem value="C">C — Low Value</SelectItem>
                </SelectContent>
              </Select>
              {(search || category !== "all" || abc !== "all") && (
                <Button variant="ghost" size="sm" className="h-8" onClick={() => { setSearch(""); setCategory("all"); setAbc("all") }}>
                  <X className="h-3.5 w-3.5" /> Clear
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardHeader className="pb-2 flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base">Products</CardTitle>
            <CardDescription className="text-xs">
              {loading ? "Loading…" : `${filtered.length} of ${totalProducts} products shown`}
            </CardDescription>
          </div>
          <Badge variant="outline" className="text-[10px]">SKU · ABC · FSN</Badge>
        </CardHeader>
        <CardContent>
          {loading ? (
            <ProductTableSkeleton />
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={Package}
              title="No products found"
              description="Try adjusting your search or filters."
            />
          ) : (
            <DataTable
              columns={columns}
              data={filtered}
              pageSize={8}
              onRowClick={(r) => setDetail(r)}
              rowActions={(r) => (
                <Button variant="ghost" size="sm" className="h-8 gap-1" onClick={() => setDetail(r)}>
                  <Eye className="h-3.5 w-3.5" /> View
                </Button>
              )}
            />
          )}
        </CardContent>
      </Card>

      {/* Detail Dialog */}
      <ProductDetailDialog product={detail} onClose={() => setDetail(null)} />
    </div>
  )
}

// ---------- detail dialog ----------
function ProductDetailDialog({ product, onClose }: { product: InventoryProduct | null; onClose: () => void }) {
  if (!product) return null
  const p = product
  const margin = ((p.price - p.cost) / p.price) * 100
  const bars = barcodeBars(p.barcode)
  const suppliers = p.supplierIds.map((id) => SUPPLIERS.find((s) => s.id === id)).filter(Boolean)
  const warehouses = p.warehouseIds.map((id) => WAREHOUSES.find((w) => w.id === id)).filter(Boolean)

  return (
    <Dialog open={!!product} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl gradient-brand text-white shadow-brand">
              <Package className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <DialogTitle className="text-base sm:text-lg truncate">{p.name}</DialogTitle>
              <DialogDescription className="flex flex-wrap items-center gap-2 mt-1">
                <Badge variant="outline" className="font-mono text-[10px]">{p.sku}</Badge>
                <StatusBadge tone={statusTone(p.status)} size="sm" dot>{p.status}</StatusBadge>
                <StatusBadge tone={abcTone(p.abcClass)} size="sm">ABC {p.abcClass}</StatusBadge>
                <StatusBadge tone={fsnTone(p.fsnClass)} size="sm">FSN {p.fsnClass}</StatusBadge>
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4">
          {/* Pricing + Stock summary */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl bg-muted/40 p-3">
              <p className="text-[10px] uppercase text-muted-foreground flex items-center gap-1"><DollarSign className="h-3 w-3" /> Cost</p>
              <p className="text-base font-bold tabular-nums">{formatCurrency(p.cost, "INR", true)}</p>
            </div>
            <div className="rounded-xl bg-muted/40 p-3">
              <p className="text-[10px] uppercase text-muted-foreground flex items-center gap-1"><Tag className="h-3 w-3" /> Price</p>
              <p className="text-base font-bold tabular-nums">{formatCurrency(p.price, "INR", true)}</p>
            </div>
            <div className="rounded-xl bg-muted/40 p-3">
              <p className="text-[10px] uppercase text-muted-foreground flex items-center gap-1"><Percent className="h-3 w-3" /> Margin</p>
              <p className={cn("text-base font-bold tabular-nums", margin >= 60 ? "text-emerald-600 dark:text-emerald-400" : margin >= 30 ? "text-amber-600 dark:text-amber-400" : "text-rose-600 dark:text-rose-400")}>
                {margin.toFixed(1)}%
              </p>
            </div>
            <div className="rounded-xl bg-muted/40 p-3">
              <p className="text-[10px] uppercase text-muted-foreground flex items-center gap-1"><Boxes className="h-3 w-3" /> Total Stock</p>
              <p className={cn("text-base font-bold tabular-nums", p.totalStock <= p.reorderLevel && "text-rose-600 dark:text-rose-400")}>
                {formatNumber(p.totalStock)}
              </p>
            </div>
          </div>

          {/* Stock breakdown */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <StockPill label="Reserved" value={p.reservedStock} tone="warning" />
            <StockPill label="In Transit" value={p.inTransit} tone="info" />
            <StockPill label="Damaged" value={p.damaged} tone="danger" />
            <StockPill label="Reorder Level" value={p.reorderLevel} tone="neutral" />
          </div>

          {/* Barcode / QR */}
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2 rounded-xl border border-border/60 bg-white dark:bg-zinc-950 p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-[10px] uppercase tracking-wide text-muted-foreground flex items-center gap-1">
                  <Barcode className="h-3 w-3" /> Barcode (EAN-13)
                </p>
                <Badge variant="outline" className="text-[10px] font-mono">{p.barcode.slice(0, 3)}-{p.barcode.slice(3, 7)}-{p.barcode.slice(7)}</Badge>
              </div>
              <div className="flex items-end justify-center gap-[2px] h-16 bg-white py-2 rounded-md">
                {bars.map((w, i) => (
                  <div key={i} className="bg-zinc-900" style={{ width: `${w}px`, height: "100%" }} />
                ))}
              </div>
              <div className="flex justify-between mt-2 px-1">
                <span className="text-[10px] font-mono tracking-widest text-zinc-900">{p.barcode.slice(0, 7)}</span>
                <span className="text-[10px] font-mono tracking-widest text-zinc-900">{p.barcode.slice(7)}</span>
              </div>
            </div>
            <div className="rounded-xl border border-border/60 bg-white dark:bg-zinc-950 p-4 flex flex-col items-center justify-center">
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground flex items-center gap-1 mb-2 self-start">
                <Barcode className="h-3 w-3" /> QR Code
              </p>
              <div className="grid grid-cols-7 gap-[2px] p-2 bg-white rounded-md">
                {Array.from({ length: 49 }).map((_, i) => {
                  const corner = (i === 0 || i === 6 || i === 42 || i === 48)
                  const filled = (i * 7 + p.barcode.charCodeAt(i % p.barcode.length)) % 3 !== 0
                  return <div key={i} className={cn("h-2 w-2", (filled || corner) ? "bg-zinc-900" : "bg-transparent")} />
                })}
              </div>
              <p className="text-[10px] font-mono mt-2 text-zinc-900">{p.sku}</p>
            </div>
          </div>

          {/* Compliance + tracking */}
          <div className="grid gap-3 sm:grid-cols-2">
            <InfoCard title="Compliance & Tax" icon={FileText}>
              <InfoRow label="HSN Code" value={p.hsnCode} mono />
              <InfoRow label="GST Rate" value={`${p.gstRate}%`} />
              <InfoRow label="Currency" value={p.currency} />
              <InfoRow label="Unit" value={p.unit} />
            </InfoCard>
            <InfoCard title="Physical Attributes" icon={Ruler}>
              <InfoRow label="Weight" value={`${p.weight} kg`} icon={Weight} />
              <InfoRow label="Dimensions" value={`${p.length} × ${p.width} × ${p.height} cm`} />
              <InfoRow label="Type" value={p.type} />
            </InfoCard>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <InfoCard title="Tracking & Safety" icon={ShieldCheck}>
              <div className="grid grid-cols-2 gap-2">
                <TrackFlag label="Batch Tracked" on={p.batchTracked} />
                <TrackFlag label="Serial Tracked" on={p.serialTracked} />
                <TrackFlag label="Expiry Tracked" on={p.expiryTracked} />
                <TrackFlag label="Safety Stock" on value={`${p.safetyStock} units`} />
              </div>
            </InfoCard>
            <InfoCard title="Suppliers" icon={Truck}>
              {suppliers.length === 0 ? (
                <p className="text-xs text-muted-foreground">No suppliers mapped</p>
              ) : (
                <div className="space-y-2">
                  {suppliers.map((s) => s && (
                    <div key={s.id} className="flex items-center gap-2 rounded-lg bg-muted/40 px-2.5 py-1.5">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary text-[10px] font-semibold">
                        {s.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium truncate">{s.name}</p>
                        <p className="text-[10px] text-muted-foreground truncate">{s.contactPerson} · {s.leadTime}d lead</p>
                      </div>
                      <StatusBadge tone={s.onTimeRate >= 90 ? "success" : "warning"} size="sm">{s.onTimeRate}%</StatusBadge>
                    </div>
                  ))}
                </div>
              )}
            </InfoCard>
          </div>

          {/* Warehouse mapping */}
          <InfoCard title="Warehouse Mapping" icon={MapPin}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {warehouses.map((w) => w && (
                <div key={w.id} className="flex items-center gap-2 rounded-lg bg-muted/40 px-2.5 py-2">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400">
                    <Building2 className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <Badge variant="outline" className="text-[9px] font-mono">{w.code}</Badge>
                      <span className="text-xs font-medium truncate">{w.city}</span>
                    </div>
                    <p className="text-[10px] text-muted-foreground truncate">{w.name}</p>
                  </div>
                  <StatusBadge tone={w.status === "Active" ? "success" : "warning"} size="sm">{w.status}</StatusBadge>
                </div>
              ))}
            </div>
          </InfoCard>

          {/* Description */}
          <div className="rounded-xl bg-muted/30 p-3">
            <p className="text-[10px] uppercase tracking-wide text-muted-foreground flex items-center gap-1 mb-1">
              <ClipboardCheck className="h-3 w-3" /> Description
            </p>
            <p className="text-xs text-foreground/80 leading-relaxed">{p.description}</p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" size="sm" onClick={onClose}>Close</Button>
          <Button variant="outline" size="sm" className="gap-1" onClick={() => toast.success("Stock card printed", { description: `${p.sku} sent to label printer` })}>
            <Barcode className="h-3.5 w-3.5" /> Print Label
          </Button>
          <Button size="sm" className="gradient-brand text-white shadow-brand gap-1" onClick={() => toast.success("Product saved", { description: `${p.name} updated successfully.` })}>
            <Layers className="h-3.5 w-3.5" /> Edit Product
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ---------- subcomponents ----------
function StockPill({ label, value, tone }: { label: string; value: number; tone: "warning" | "info" | "danger" | "neutral" }) {
  const tones = {
    warning: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
    info: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
    danger: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
    neutral: "bg-muted text-muted-foreground",
  }
  return (
    <div className={cn("rounded-lg p-2.5", tones[tone])}>
      <p className="text-[10px] uppercase tracking-wide opacity-80">{label}</p>
      <p className="text-sm font-bold tabular-nums">{formatNumber(value)}</p>
    </div>
  )
}

function InfoCard({ title, icon: Icon, children }: { title: string; icon: React.ComponentType<{ className?: string }>; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-border/60 p-3">
      <p className="text-[10px] uppercase tracking-wide text-muted-foreground flex items-center gap-1 mb-2">
        <Icon className="h-3 w-3" /> {title}
      </p>
      <div className="space-y-1.5">{children}</div>
    </div>
  )
}

function InfoRow({ label, value, mono, icon: Icon }: { label: string; value: string | number; mono?: boolean; icon?: React.ComponentType<{ className?: string }> }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-xs text-muted-foreground flex items-center gap-1">
        {Icon && <Icon className="h-3 w-3" />} {label}
      </span>
      <span className={cn("text-xs font-medium tabular-nums", mono && "font-mono")}>{value}</span>
    </div>
  )
}

function TrackFlag({ label, on, value }: { label: string; on: boolean; value?: string }) {
  return (
    <div className={cn("rounded-lg p-2 border", on ? "border-emerald-500/30 bg-emerald-500/5" : "border-border/60 bg-muted/20")}>
      <div className="flex items-center gap-1.5">
        <div className={cn("h-2 w-2 rounded-full", on ? "bg-emerald-500" : "bg-muted-foreground/40")} />
        <span className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</span>
      </div>
      <p className="text-xs font-semibold mt-0.5">{value ?? (on ? "Enabled" : "Disabled")}</p>
    </div>
  )
}

function ProductTableSkeleton() {
  return (
    <div className="space-y-2">
      {Array.from({ length: 7 }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 py-2.5">
          <Skeleton className="h-9 w-9 rounded-lg" />
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-3.5 w-40" />
            <Skeleton className="h-2.5 w-20" />
          </div>
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-4 w-20" />
        </div>
      ))}
    </div>
  )
}
