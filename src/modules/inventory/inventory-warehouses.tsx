"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { toast } from "sonner"
import {
  Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts"
import {
  Warehouse as WHIcon, Building2, Layers, Gauge, Plus, MapPin, Thermometer,
  Boxes, Grid3x3, User, Eye, Snowflake, ShieldCheck, Package,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { StatCard } from "@/components/ui/stat-card"
import { StatusBadge } from "@/components/ui/status-badge"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/ui/empty-state"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { WAREHOUSES, type Warehouse } from "@/lib/inventory-data"
import { formatNumber } from "@/lib/format"
import { cn } from "@/lib/utils"

// ---------- helpers ----------
const typeTone = (t: string): "info" | "brand" | "warning" | "neutral" =>
  t === "Cold Storage" ? "info" : t === "Bonded" ? "brand" : t === "Hazmat" ? "warning" : "neutral"

const statusTone = (s: string): "success" | "warning" | "danger" =>
  s === "Active" ? "success" : s === "Maintenance" ? "warning" : "danger"

function utilTone(pct: number): { bar: string; text: string; ring: string } {
  if (pct > 90) return { bar: "[&>div]:bg-rose-500", text: "text-rose-600 dark:text-rose-400", ring: "ring-rose-500/30" }
  if (pct >= 70) return { bar: "[&>div]:bg-amber-500", text: "text-amber-600 dark:text-amber-400", ring: "ring-amber-500/30" }
  return { bar: "[&>div]:bg-emerald-500", text: "text-emerald-600 dark:text-emerald-400", ring: "ring-emerald-500/30" }
}

// Static icon map for render safety (React Compiler: no components created during render)
const TYPE_ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  "Cold Storage": Snowflake,
  "Bonded": ShieldCheck,
  "Hazmat": ShieldCheck,
  "Standard": Building2,
}

function WarehouseTypeIcon({ type, className }: { type: string; className?: string }) {
  const Icon = TYPE_ICON_MAP[type] ?? Building2
  return <Icon className={className} />
}

// Generate mock bin fill levels deterministically from warehouse id + bin index
function binFills(warehouse: Warehouse, count = 64): number[] {
  let seed = 0
  for (let i = 0; i < warehouse.id.length; i++) seed = (seed * 31 + warehouse.id.charCodeAt(i)) >>> 0
  const avgUtil = warehouse.utilized / warehouse.capacity
  const out: number[] = []
  for (let i = 0; i < count; i++) {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff
    const noise = ((seed % 100) / 100 - 0.5) * 0.6
    out.push(Math.max(0, Math.min(1, avgUtil + noise)))
  }
  return out
}

function binColor(fill: number): string {
  if (fill > 0.9) return "bg-rose-500"
  if (fill > 0.7) return "bg-amber-500"
  if (fill > 0.4) return "bg-emerald-500"
  if (fill > 0.1) return "bg-primary/50"
  return "bg-muted/40"
}

// ---------- main ----------
export function InventoryWarehouses() {
  const [loading, setLoading] = React.useState(true)
  const [detail, setDetail] = React.useState<Warehouse | null>(null)

  React.useEffect(() => {
    const t = setTimeout(() => setLoading(false), 350)
    return () => clearTimeout(t)
  }, [])

  const total = WAREHOUSES.length
  const totalCapacity = WAREHOUSES.reduce((s, w) => s + w.capacity, 0)
  const totalUtilized = WAREHOUSES.reduce((s, w) => s + w.utilized, 0)
  const avgUtil = Math.round((totalUtilized / totalCapacity) * 100)
  const totalZones = WAREHOUSES.reduce((s, w) => s + w.zones, 0)
  const totalBins = WAREHOUSES.reduce((s, w) => s + w.bins, 0)

  const chartData = WAREHOUSES.map((w) => ({
    name: w.code,
    city: w.city,
    utilized: Math.round((w.utilized / w.capacity) * 100),
    capacity: w.capacity,
  }))

  return (
    <div className="space-y-5">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}
        className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Warehouses</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Distribution network — {total} facilities across India · {formatNumber(totalBins)} bins
          </p>
        </div>
        <Button className="gradient-brand text-white shadow-brand gap-1.5" onClick={() => toast.success("Add Warehouse", { description: "Warehouse creation form opened." })}>
          <Plus className="h-4 w-4" /> Add Warehouse
        </Button>
      </motion.div>

      {/* StatCards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="Total Warehouses" value={total} icon={WHIcon} gradient="brand" delay={0} />
        <StatCard title="Total Capacity" value={formatNumber(totalCapacity, true)} icon={Boxes} gradient="teal" subtitle={`${formatNumber(totalUtilized, true)} utilized`} delay={0.05} />
        <StatCard title="Avg Utilization" value={`${avgUtil}%`} icon={Gauge} gradient={avgUtil > 90 ? "rose" : avgUtil > 70 ? "amber" : "brand"} subtitle="Across all facilities" delay={0.1} />
        <StatCard title="Total Zones" value={totalZones} icon={Layers} gradient="violet" subtitle={`${formatNumber(totalBins)} bins`} delay={0.15} />
      </div>

      {/* Comparison + Heatmap */}
      <div className="grid gap-4 lg:grid-cols-5">
        {/* Comparison bar chart */}
        <Card className="lg:col-span-3">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Warehouse Utilization Comparison</CardTitle>
            <CardDescription className="text-xs">Capacity utilization by facility (%)</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-[260px] w-full rounded-md" />
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                  <defs>
                    <linearGradient id="whUtilGrad" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="oklch(0.62 0.15 162)" stopOpacity={0.9} />
                      <stop offset="100%" stopColor="oklch(0.75 0.16 80)" stopOpacity={0.9} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0 0 / 0.5)" horizontal={false} />
                  <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} unit="%" />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} width={70} />
                  <Tooltip
                    cursor={{ fill: "oklch(0.9 0 0 / 0.3)" }}
                    contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.9 0 0)", fontSize: 12 }}
                    formatter={(v: number, _n, item: any) => [`${v}% utilized`, `${item.payload.city}`]}
                  />
                  <Bar dataKey="utilized" radius={[0, 6, 6, 0]} barSize={18}>
                    {chartData.map((d, i) => (
                      <Cell key={i} fill={d.utilized > 90 ? "oklch(0.65 0.2 25)" : d.utilized >= 70 ? "oklch(0.75 0.16 80)" : "oklch(0.62 0.15 162)"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Heatmap for first warehouse */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2 flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">Bin Heatmap</CardTitle>
              <CardDescription className="text-xs">
                {WAREHOUSES[0].code} · {WAREHOUSES[0].city}
              </CardDescription>
            </div>
            <Grid3x3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-[260px] w-full rounded-md" />
            ) : (
              <WarehouseHeatmap warehouse={WAREHOUSES[0]} />
            )}
            <div className="mt-3 flex items-center justify-between gap-2 text-[10px] text-muted-foreground">
              <span>Fill level</span>
              <div className="flex items-center gap-1">
                <span className="h-2 w-3 rounded-sm bg-muted/40" /> Empty
                <span className="h-2 w-3 rounded-sm bg-primary/50 ml-1" /> Low
                <span className="h-2 w-3 rounded-sm bg-emerald-500 ml-1" /> Mid
                <span className="h-2 w-3 rounded-sm bg-amber-500 ml-1" /> High
                <span className="h-2 w-3 rounded-sm bg-rose-500 ml-1" /> Full
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Warehouse cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => <WarehouseCardSkeleton key={i} />)
          : WAREHOUSES.map((w, i) => (
              <WarehouseCard key={w.id} warehouse={w} delay={i * 0.05} onClick={() => setDetail(w)} />
            ))}
      </div>

      {/* Detail Dialog */}
      <WarehouseDetailDialog warehouse={detail} onClose={() => setDetail(null)} />
    </div>
  )
}

// ---------- warehouse card ----------
function WarehouseCard({ warehouse: w, delay, onClick }: { warehouse: Warehouse; delay: number; onClick: () => void }) {
  const pct = Math.round((w.utilized / w.capacity) * 100)
  const tone = utilTone(pct)

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay, ease: "easeOut" }}
    >
      <Card
        className="group relative overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 cursor-pointer h-full"
        onClick={onClick}
      >
        <CardContent className="p-5">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <WarehouseTypeIcon type={w.type} className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 mb-0.5">
                  <Badge variant="outline" className="font-mono text-[10px]">{w.code}</Badge>
                  <StatusBadge tone={typeTone(w.type)} size="sm">{w.type}</StatusBadge>
                </div>
                <p className="text-sm font-semibold truncate">{w.name}</p>
                <p className="text-[11px] text-muted-foreground flex items-center gap-1 truncate">
                  <MapPin className="h-3 w-3" /> {w.city}
                </p>
              </div>
            </div>
            <StatusBadge tone={statusTone(w.status)} size="sm" dot>{w.status}</StatusBadge>
          </div>

          {/* Utilization */}
          <div className="mb-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] uppercase tracking-wide text-muted-foreground">Utilization</span>
              <span className={cn("text-sm font-bold tabular-nums", tone.text)}>{pct}%</span>
            </div>
            <Progress value={pct} className={cn("h-2", tone.bar)} />
            <div className="flex items-center justify-between mt-1 text-[10px] text-muted-foreground">
              <span>{formatNumber(w.utilized)} used</span>
              <span>{formatNumber(w.capacity)} cap</span>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-2 text-center mb-3">
            <div className="rounded-lg bg-muted/40 py-1.5">
              <p className="text-[10px] uppercase text-muted-foreground">Zones</p>
              <p className="text-sm font-bold tabular-nums">{w.zones}</p>
            </div>
            <div className="rounded-lg bg-muted/40 py-1.5">
              <p className="text-[10px] uppercase text-muted-foreground">Bins</p>
              <p className="text-sm font-bold tabular-nums">{w.bins}</p>
            </div>
            <div className="rounded-lg bg-muted/40 py-1.5">
              <p className="text-[10px] uppercase text-muted-foreground">Temp</p>
              <p className="text-xs font-bold flex items-center justify-center gap-0.5">
                <Thermometer className="h-3 w-3" /> {w.temperature.split(" ")[0]}
              </p>
            </div>
          </div>

          {/* Manager */}
          <div className="flex items-center justify-between pt-3 border-t border-border/40">
            <div className="flex items-center gap-2 min-w-0">
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary text-[9px] font-semibold">
                {w.manager.split(" ").map((n) => n[0]).join("").slice(0, 2)}
              </div>
              <span className="text-xs text-muted-foreground truncate">{w.manager}</span>
            </div>
            <Button variant="ghost" size="sm" className="h-7 gap-1 text-xs">
              <Eye className="h-3.5 w-3.5" /> View
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

// ---------- heatmap ----------
function WarehouseHeatmap({ warehouse }: { warehouse: Warehouse }) {
  const fills = React.useMemo(() => binFills(warehouse, 64), [warehouse])
  return (
    <div className="grid grid-cols-8 gap-1">
      {fills.map((f, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: i * 0.005, duration: 0.2 }}
          className={cn("aspect-square rounded-[3px] transition-transform hover:scale-125", binColor(f))}
          title={`Bin ${i + 1}: ${Math.round(f * 100)}% full`}
        />
      ))}
    </div>
  )
}

// ---------- detail dialog ----------
function WarehouseDetailDialog({ warehouse, onClose }: { warehouse: Warehouse | null; onClose: () => void }) {
  if (!warehouse) return null
  const w = warehouse
  const pct = Math.round((w.utilized / w.capacity) * 100)
  const tone = utilTone(pct)

  // Mock zone breakdown
  const zoneNames = ["A", "B", "C", "D", "E", "F", "G", "H"].slice(0, w.zones)
  const zones = zoneNames.map((z, i) => ({
    name: `Zone ${z}`,
    bins: Math.round(w.bins / w.zones),
    utilized: Math.round((w.utilized / w.zones) * (0.8 + (i % 3) * 0.15)),
    capacity: Math.round(w.capacity / w.zones),
  }))

  // Stock distribution by category (mock based on warehouse id)
  const stockByCat = ["Electronics", "Industrial Supplies", "Safety Gear", "Packaging"].map((cat, i) => ({
    cat,
    qty: Math.floor(w.utilized * (0.3 - i * 0.06)),
    pct: Math.round((0.3 - i * 0.06) * 100),
  }))

  return (
    <Dialog open={!!warehouse} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl gradient-brand text-white shadow-brand">
              <WarehouseTypeIcon type={w.type} className="h-5 w-5" />
            </div>
            <div className="flex-1 min-w-0">
              <DialogTitle className="text-base sm:text-lg flex items-center gap-2 flex-wrap">
                {w.name}
                <Badge variant="outline" className="font-mono text-[10px]">{w.code}</Badge>
              </DialogTitle>
              <DialogDescription className="flex items-center gap-2 flex-wrap mt-1">
                <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {w.location}, {w.city}</span>
                <StatusBadge tone={typeTone(w.type)} size="sm">{w.type}</StatusBadge>
                <StatusBadge tone={statusTone(w.status)} size="sm" dot>{w.status}</StatusBadge>
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4">
          {/* Top stats */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <DetailStat label="Capacity" value={formatNumber(w.capacity)} icon={Boxes} />
            <DetailStat label="Utilized" value={formatNumber(w.utilized)} icon={Gauge} tone={tone.text} />
            <DetailStat label="Zones" value={w.zones} icon={Layers} />
            <DetailStat label="Bins" value={w.bins} icon={Grid3x3} />
          </div>

          {/* Utilization hero */}
          <div className="rounded-xl border border-border/60 p-4">
            <div className="flex items-center justify-between mb-2">
              <div>
                <p className="text-xs font-medium flex items-center gap-1.5">
                  <Gauge className="h-4 w-4 text-primary" /> Utilization Rate
                </p>
                <p className="text-[10px] text-muted-foreground mt-0.5">Current capacity usage</p>
              </div>
              <div className={cn("text-3xl font-bold tabular-nums", tone.text)}>{pct}%</div>
            </div>
            <Progress value={pct} className={cn("h-2.5", tone.bar)} />
            <div className="flex items-center justify-between mt-1.5 text-[10px] text-muted-foreground">
              <span>{formatNumber(w.capacity - w.utilized)} units free</span>
              <span>{Math.round(((w.capacity - w.utilized) / w.capacity) * 100)}% available</span>
            </div>
          </div>

          {/* Manager + Temp */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-muted/30 p-3 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <User className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[10px] uppercase text-muted-foreground">Warehouse Manager</p>
                <p className="text-sm font-semibold">{w.manager}</p>
              </div>
            </div>
            <div className="rounded-xl bg-muted/30 p-3 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400">
                <Thermometer className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[10px] uppercase text-muted-foreground">Storage Temperature</p>
                <p className="text-sm font-semibold">{w.temperature}</p>
              </div>
            </div>
          </div>

          {/* Zones */}
          <div className="rounded-xl border border-border/60 p-3">
            <p className="text-[10px] uppercase tracking-wide text-muted-foreground flex items-center gap-1 mb-2.5">
              <Layers className="h-3 w-3" /> Zone Breakdown
            </p>
            <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
              {zones.map((z, i) => {
                const zPct = Math.min(100, Math.round((z.utilized / z.capacity) * 100))
                const zTone = utilTone(zPct)
                return (
                  <div key={z.name} className="flex items-center gap-3">
                    <Badge variant="outline" className="w-20 text-[10px] justify-center">{z.name}</Badge>
                    <div className="flex-1">
                      <Progress value={zPct} className={cn("h-1.5", zTone.bar)} />
                    </div>
                    <div className="text-right w-28">
                      <span className="text-xs font-semibold tabular-nums">{formatNumber(z.utilized)}</span>
                      <span className="text-[10px] text-muted-foreground"> / {formatNumber(z.capacity)}</span>
                    </div>
                    <span className={cn("text-xs font-medium tabular-nums w-10 text-right", zTone.text)}>{zPct}%</span>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Stock distribution */}
          <div className="rounded-xl border border-border/60 p-3">
            <p className="text-[10px] uppercase tracking-wide text-muted-foreground flex items-center gap-1 mb-2.5">
              <Package className="h-3 w-3" /> Stock Distribution by Category
            </p>
            <div className="space-y-2">
              {stockByCat.map((s, i) => {
                const colors = ["bg-emerald-500", "bg-amber-500", "bg-violet-500", "bg-rose-500"]
                return (
                  <div key={s.cat} className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: `oklch(0.6${i} 0.15 ${i * 60})` }} />
                    <span className="text-xs text-muted-foreground w-32 sm:w-40 truncate">{s.cat}</span>
                    <div className="flex-1">
                      <Progress value={s.pct * 3} className={cn("h-1.5", colors[i] && `[&>div]:${colors[i]}`)} />
                    </div>
                    <span className="text-xs font-medium tabular-nums w-20 text-right">{formatNumber(s.qty)}</span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" size="sm" onClick={onClose}>Close</Button>
          <Button variant="outline" size="sm" className="gap-1" onClick={() => toast.success("Heatmap exported", { description: `${w.code} bin map saved as PDF` })}>
            <Grid3x3 className="h-3.5 w-3.5" /> Export Map
          </Button>
          <Button size="sm" className="gradient-brand text-white shadow-brand gap-1" onClick={() => toast.success("Stock transfer initiated", { description: `Transfer to ${w.code} queued` })}>
            <Boxes className="h-3.5 w-3.5" /> Transfer Stock
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function DetailStat({ label, value, icon: Icon, tone }: { label: string; value: string | number; icon: React.ComponentType<{ className?: string }>; tone?: string }) {
  return (
    <div className="rounded-xl bg-muted/40 p-3">
      <p className="text-[10px] uppercase text-muted-foreground flex items-center gap-1"><Icon className="h-3 w-3" /> {label}</p>
      <p className={cn("text-base font-bold tabular-nums", tone)}>{value}</p>
    </div>
  )
}

function WarehouseCardSkeleton() {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-start gap-3 mb-3">
          <Skeleton className="h-11 w-11 rounded-xl" />
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-3.5 w-32" />
            <Skeleton className="h-2.5 w-24" />
          </div>
        </div>
        <Skeleton className="h-2 w-full mb-1" />
        <div className="flex justify-between">
          <Skeleton className="h-2 w-16" />
          <Skeleton className="h-2 w-10" />
        </div>
        <div className="grid grid-cols-3 gap-2 mt-3">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-10 rounded-lg" />)}
        </div>
        <Skeleton className="h-8 w-full mt-3" />
      </CardContent>
    </Card>
  )
}
