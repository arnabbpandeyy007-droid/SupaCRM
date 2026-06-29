"use client"

import * as React from "react"
import {
  Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip,
  XAxis, YAxis, CartesianGrid,
} from "recharts"
import {
  Plus, ShieldCheck, CheckCircle2, XCircle, AlertTriangle, ClipboardList,
  Eye, Star, Mail, Phone, Users, Calendar, Package, Beaker, FileText,
} from "lucide-react"
import { motion } from "framer-motion"
import { toast } from "sonner"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { StatCard } from "@/components/ui/stat-card"
import { StatusBadge } from "@/components/ui/status-badge"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Progress } from "@/components/ui/progress"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DataTable, type Column } from "@/components/crm/data-table"

import { QC_INSPECTIONS, SUPPLIERS, type QCInspection } from "@/lib/inventory-data"
import { formatDate, colorFromString, initials } from "@/lib/format"
import { cn } from "@/lib/utils"

type QCStatus = QCInspection["status"]

const QC_STATUS_TONE: Record<QCStatus, "success" | "danger" | "warning" | "neutral"> = {
  Passed: "success",
  Failed: "danger",
  Quarantine: "warning",
  Pending: "neutral",
}

const QC_FILTER_TABS: { label: string; value: QCStatus | "All" }[] = [
  { label: "All", value: "All" },
  { label: "Pending", value: "Pending" },
  { label: "Passed", value: "Passed" },
  { label: "Failed", value: "Failed" },
  { label: "Quarantine", value: "Quarantine" },
]

const DONUT_COLORS = {
  Passed: "oklch(0.62 0.15 162)",
  Failed: "oklch(0.65 0.22 25)",
  Quarantine: "oklch(0.75 0.16 80)",
  Pending: "oklch(0.7 0.01 250)",
}

// ---------- Main ----------
export function InventoryQuality() {
  const [loading, setLoading] = React.useState(true)
  const [filter, setFilter] = React.useState<QCStatus | "All">("All")
  const [detail, setDetail] = React.useState<QCInspection | null>(null)

  React.useEffect(() => {
    const t = setTimeout(() => setLoading(false), 400)
    return () => clearTimeout(t)
  }, [])

  const total = QC_INSPECTIONS.length
  const passed = QC_INSPECTIONS.filter((q) => q.status === "Passed").length
  const failed = QC_INSPECTIONS.filter((q) => q.status === "Failed").length
  const quarantined = QC_INSPECTIONS.filter((q) => q.status === "Quarantine").length

  const filtered = React.useMemo(
    () => (filter === "All" ? QC_INSPECTIONS : QC_INSPECTIONS.filter((q) => q.status === filter)),
    [filter]
  )

  // Donut data
  const donutData = [
    { name: "Passed", value: passed, color: DONUT_COLORS.Passed },
    { name: "Failed", value: failed, color: DONUT_COLORS.Failed },
    { name: "Quarantine", value: quarantined, color: DONUT_COLORS.Quarantine },
    { name: "Pending", value: QC_INSPECTIONS.filter((q) => q.status === "Pending").length, color: DONUT_COLORS.Pending },
  ].filter((d) => d.value > 0)

  // Pass rate by inspector (bar chart)
  const inspectorStats = React.useMemo(() => {
    const map = new Map<string, { passed: number; failed: number }>()
    QC_INSPECTIONS.forEach((q) => {
      if (q.inspector === "—") return
      const cur = map.get(q.inspector) || { passed: 0, failed: 0 }
      cur.passed += q.passed
      cur.failed += q.failed
      map.set(q.inspector, cur)
    })
    return Array.from(map.entries()).map(([name, v]) => ({
      name: name.split(" ")[0],
      fullName: name,
      passed: v.passed,
      failed: v.failed,
    }))
  }, [])

  return (
    <div className="space-y-5">
      {/* Header row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl gradient-brand text-white shadow-brand">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold leading-tight">Quality Control</h2>
            <p className="text-xs text-muted-foreground">Inspection results, defect tracking & supplier quality</p>
          </div>
        </div>
        <Button
          size="sm"
          className="gradient-brand text-white shadow-brand hover:opacity-95"
          onClick={() => toast.info("New Inspection", { description: "Select batch & product to start QC checklist." })}
        >
          <Plus className="h-4 w-4" /> New Inspection
        </Button>
      </div>

      {/* Stat cards */}
      {loading ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}><CardContent className="p-5"><Skeleton className="h-20 w-full" /></CardContent></Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <StatCard title="Total Inspections" value={total} icon={ClipboardList} gradient="brand" subtitle="All time" delay={0} />
          <StatCard title="Passed" value={passed} icon={CheckCircle2} gradient="teal" subtitle={`${Math.round((passed / total) * 100)}% pass rate`} delay={0.05} />
          <StatCard title="Failed" value={failed} icon={XCircle} gradient="rose" subtitle="Needs rework / reject" delay={0.1} />
          <StatCard title="Quarantined" value={quarantined} icon={AlertTriangle} gradient="amber" subtitle="Held for review" delay={0.15} />
        </div>
      )}

      {/* Charts row */}
      {!loading && (
        <div className="grid gap-4 lg:grid-cols-3">
          {/* Donut: pass/fail rate */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Inspection Outcomes</CardTitle>
              <CardDescription className="text-xs">Distribution by status</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={donutData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={3} stroke="none">
                    {donutData.map((d, i) => <Cell key={i} fill={d.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.9 0 0)", fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-2 grid grid-cols-2 gap-1.5">
                {donutData.map((d) => (
                  <div key={d.name} className="flex items-center gap-1.5 text-[11px]">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: d.color }} />
                    <span className="text-muted-foreground">{d.name}</span>
                    <span className="ml-auto font-semibold tabular-nums">{d.value}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Inspector performance */}
          <Card className="lg:col-span-2">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Inspector Performance</CardTitle>
              <CardDescription className="text-xs">Units passed vs failed by inspector</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={inspectorStats} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0 0 / 0.5)" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.9 0 0)", fontSize: 12 }}
                    labelFormatter={(_, p) => (p && p[0] ? (p[0].payload as { fullName: string }).fullName : "")}
                  />
                  <Bar dataKey="passed" stackId="a" fill="oklch(0.62 0.15 162)" name="Passed" radius={[0, 0, 0, 0]} barSize={28} />
                  <Bar dataKey="failed" stackId="a" fill="oklch(0.65 0.22 25)" name="Failed" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
              <div className="mt-1 flex items-center justify-center gap-4 text-xs">
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-primary" />Passed</span>
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: "oklch(0.65 0.22 25)" }} />Failed</span>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filter tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 -mb-1">
        {QC_FILTER_TABS.map((t) => {
          const count = t.value === "All" ? QC_INSPECTIONS.length : QC_INSPECTIONS.filter((q) => q.status === t.value).length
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

      {/* Table */}
      {loading ? (
        <Card><CardContent className="p-4 space-y-3">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}
        </CardContent></Card>
      ) : (
        <QualityTable inspections={filtered} onView={setDetail} />
      )}

      {/* Detail dialog */}
      <QCDetailDialog inspection={detail} onClose={() => setDetail(null)} />
    </div>
  )
}

// ---------- Table ----------
function QualityTable({
  inspections, onView,
}: {
  inspections: QCInspection[]
  onView: (q: QCInspection) => void
}) {
  const columns: Column<QCInspection>[] = [
    {
      key: "number",
      header: "QC Number",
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
      key: "product",
      header: "Product",
      sortable: true,
      sortValue: (r) => r.productName,
      cell: (r) => (
        <div className="flex items-center gap-2 min-w-0">
          <Package className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
          <span className="truncate max-w-[200px] text-sm">{r.productName}</span>
        </div>
      ),
    },
    {
      key: "batch",
      header: "Batch",
      cell: (r) => <Badge variant="outline" className="font-mono text-[10px]">{r.batchNumber}</Badge>,
    },
    {
      key: "supplier",
      header: "Supplier",
      sortable: true,
      sortValue: (r) => r.supplier,
      cell: (r) => (
        <div className="flex items-center gap-2">
          <span className={cn("flex h-5 w-5 shrink-0 items-center justify-center rounded text-[9px] font-semibold", colorFromString(r.supplier))}>
            {initials(r.supplier)}
          </span>
          <span className="truncate max-w-[150px] text-xs">{r.supplier}</span>
        </div>
      ),
    },
    {
      key: "qty",
      header: "Qty",
      sortable: true,
      sortValue: (r) => r.qty,
      headerClassName: "text-right",
      className: "text-right",
      cell: (r) => <span className="text-sm tabular-nums">{r.qty}</span>,
    },
    {
      key: "passed",
      header: "Passed",
      sortable: true,
      sortValue: (r) => r.passed,
      headerClassName: "text-right",
      className: "text-right",
      cell: (r) => r.passed > 0 ? (
        <span className="text-sm font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">{r.passed}</span>
      ) : <span className="text-muted-foreground">—</span>,
    },
    {
      key: "failed",
      header: "Failed",
      sortable: true,
      sortValue: (r) => r.failed,
      headerClassName: "text-right",
      className: "text-right",
      cell: (r) => r.failed > 0 ? (
        <span className="text-sm font-semibold tabular-nums text-rose-600 dark:text-rose-400">{r.failed}</span>
      ) : <span className="text-muted-foreground">—</span>,
    },
    {
      key: "status",
      header: "Status",
      sortable: true,
      sortValue: (r) => r.status,
      cell: (r) => <StatusBadge tone={QC_STATUS_TONE[r.status]} size="sm" dot>{r.status}</StatusBadge>,
    },
    {
      key: "inspector",
      header: "Inspector",
      cell: (r) => r.inspector === "—" ? <span className="text-xs text-muted-foreground">Unassigned</span> : (
        <span className="text-xs">{r.inspector}</span>
      ),
    },
    {
      key: "date",
      header: "Date",
      sortable: true,
      sortValue: (r) => r.date,
      cell: (r) => <span className="text-xs text-muted-foreground">{formatDate(r.date)}</span>,
    },
  ]

  return (
    <DataTable
      columns={columns}
      data={inspections}
      searchKeys={["number", "productName", "supplier", "inspector", "batchNumber"]}
      searchPlaceholder="Search QC, product, batch, supplier…"
      pageSize={8}
      onRowClick={onView}
      emptyTitle="No inspections"
      emptyDescription="No QC inspections match the selected filter."
    />
  )
}

// ---------- Detail Dialog ----------
function QCDetailDialog({ inspection, onClose }: { inspection: QCInspection | null; onClose: () => void }) {
  const supplier = inspection ? SUPPLIERS.find((s) => s.name === inspection.supplier) : null
  const passRate = inspection && inspection.qty > 0 ? Math.round((inspection.passed / inspection.qty) * 100) : 0
  const checklistPassed = inspection?.checklist.filter((c) => c.result === "Pass").length ?? 0
  const checklistTotal = inspection?.checklist.length ?? 0

  return (
    <Dialog open={!!inspection} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        {inspection && (
          <>
            <DialogHeader>
              <div className="flex flex-wrap items-center gap-2">
                <DialogTitle className="text-lg font-bold">{inspection.number}</DialogTitle>
                <StatusBadge tone={QC_STATUS_TONE[inspection.status]} dot>{inspection.status}</StatusBadge>
              </div>
              <DialogDescription>{inspection.productName} · Batch {inspection.batchNumber}</DialogDescription>
            </DialogHeader>

            {/* Pass rate hero */}
            <div className={cn(
              "rounded-xl p-4 border",
              inspection.status === "Passed" && "bg-emerald-500/5 border-emerald-500/20",
              inspection.status === "Failed" && "bg-rose-500/5 border-rose-500/20",
              inspection.status === "Quarantine" && "bg-amber-500/5 border-amber-500/20",
              inspection.status === "Pending" && "bg-muted/40 border-border",
            )}>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">Pass Rate</p>
                  <p className={cn(
                    "text-3xl font-bold tabular-nums",
                    passRate >= 90 ? "text-emerald-600 dark:text-emerald-400"
                      : passRate >= 70 ? "text-amber-600 dark:text-amber-400"
                      : "text-rose-600 dark:text-rose-400"
                  )}>
                    {passRate}%
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {inspection.passed} passed · {inspection.failed} failed · {inspection.qty} total
                  </p>
                </div>
                <div className="w-32">
                  <Progress
                    value={passRate}
                    className={cn(
                      "h-2",
                      passRate >= 90 && "[&>div]:bg-emerald-500",
                      passRate >= 70 && passRate < 90 && "[&>div]:bg-amber-500",
                      passRate < 70 && "[&>div]:bg-rose-500",
                    )}
                  />
                  <p className="text-[10px] text-muted-foreground mt-1 text-center">Checklist: {checklistPassed}/{checklistTotal} passed</p>
                </div>
              </div>
            </div>

            {/* Meta */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <MetaTile icon={Calendar} label="Inspection Date" value={formatDate(inspection.date)} />
              <MetaTile icon={Users} label="Inspector" value={inspection.inspector === "—" ? "Unassigned" : inspection.inspector} />
              <MetaTile icon={Package} label="Quantity" value={`${inspection.qty} units`} />
              <MetaTile icon={Beaker} label="Batch" value={inspection.batchNumber} />
            </div>

            {/* Supplier card */}
            <div className="rounded-xl border bg-card p-3">
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground mb-2">Supplier</p>
              <div className="flex items-start gap-2.5">
                <div className={cn("flex h-9 w-9 items-center justify-center rounded-lg text-xs font-semibold", colorFromString(inspection.supplier))}>
                  {initials(inspection.supplier)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold">{inspection.supplier}</p>
                  {supplier && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-0.5 mt-1 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1.5"><Users className="h-3 w-3" /> {supplier.contactPerson}</span>
                      <span className="flex items-center gap-1.5"><Mail className="h-3 w-3" /> {supplier.email}</span>
                      <span className="flex items-center gap-1.5"><Phone className="h-3 w-3" /> {supplier.phone}</span>
                      <span className="flex items-center gap-1.5"><Star className="h-3 w-3 fill-amber-400 text-amber-400" /> {supplier.rating.toFixed(1)} rating · {supplier.qualityRate}% quality</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Checklist */}
            <div>
              <p className="text-sm font-semibold mb-2">Inspection Checklist</p>
              <div className="rounded-xl border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs">Checklist Item</TableHead>
                      <TableHead className="text-xs text-right">Result</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {inspection.checklist.map((c, i) => {
                      const tone = c.result === "Pass" ? "success" : c.result === "Fail" ? "danger" : "neutral"
                      const Icon = c.result === "Pass" ? CheckCircle2 : c.result === "Fail" ? XCircle : AlertTriangle
                      return (
                        <TableRow key={i}>
                          <TableCell className="text-sm py-2.5">
                            <div className="flex items-center gap-2">
                              <Icon className={cn(
                                "h-3.5 w-3.5 shrink-0",
                                c.result === "Pass" && "text-emerald-500",
                                c.result === "Fail" && "text-rose-500",
                                c.result === "N/A" && "text-muted-foreground",
                              )} />
                              {c.item}
                            </div>
                          </TableCell>
                          <TableCell className="text-right py-2.5">
                            <StatusBadge tone={tone} size="sm">{c.result}</StatusBadge>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>
            </div>

            <DialogFooter className="gap-2">
              <Button variant="outline" onClick={() => toast.info("Export Report", { description: `${inspection.number}.pdf QC report will be generated.` })}>
                <FileText className="h-4 w-4" /> Export Report
              </Button>
              {inspection.status === "Pending" ? (
                <>
                  <Button variant="outline" className="text-rose-600 hover:text-rose-700 dark:text-rose-400"
                    onClick={() => toast.error("Inspection Failed", { description: `${inspection.number} marked as failed. Quarantine initiated.` })}
                  >
                    <XCircle className="h-4 w-4" /> Mark Failed
                  </Button>
                  <Button className="gradient-brand text-white shadow-brand"
                    onClick={() => toast.success("Inspection Passed", { description: `${inspection.number} approved for inventory.` })}
                  >
                    <CheckCircle2 className="h-4 w-4" /> Mark Passed
                  </Button>
                </>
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
