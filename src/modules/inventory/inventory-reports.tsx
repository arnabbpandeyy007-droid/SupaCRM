"use client"

import * as React from "react"
import {
  Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis,
  Area, AreaChart,
} from "recharts"
import {
  FileText, FileSpreadsheet, FileBarChart, Truck, Warehouse, Boxes, Layers,
  Package, CalendarClock, ScanBarcode, XCircle, TrendingUp, PieChart as PieIcon,
  Receipt, FileCheck, Download, FileDown, ChevronDown, Clock, Share2,
  History, Filter,
} from "lucide-react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { StatCard } from "@/components/ui/stat-card"
import { StatusBadge } from "@/components/ui/status-badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog"
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem,
} from "@/components/ui/dropdown-menu"
import { getInventoryCharts, getInventoryKPIs } from "@/lib/inventory-data"
import { formatCurrency, formatDate, formatRelative } from "@/lib/format"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

interface ReportTemplate {
  id: string
  title: string
  description: string
  icon: typeof FileText
  category: string
  lastGenerated: string
  format: "PDF" | "Excel" | "CSV"
  pages?: number
}

const TEMPLATES: ReportTemplate[] = [
  { id: "inv", title: "Inventory Report", description: "Complete stock snapshot with valuation, classification & status.", icon: Boxes, category: "Stock", lastGenerated: "2 hours ago", format: "PDF", pages: 28 },
  { id: "wh", title: "Warehouse Report", description: "Capacity, zones, bins & utilization per warehouse location.", icon: Warehouse, category: "Warehouse", lastGenerated: "5 hours ago", format: "Excel", pages: 12 },
  { id: "po", title: "Purchase Report", description: "All POs with status, supplier, value & expected delivery.", icon: Truck, category: "Procurement", lastGenerated: "1 day ago", format: "PDF", pages: 18 },
  { id: "sup", title: "Supplier Report", description: "Supplier performance, ratings, lead times & order history.", icon: FileCheck, category: "Vendor", lastGenerated: "1 day ago", format: "Excel", pages: 8 },
  { id: "ledger", title: "Stock Ledger", description: "Transactional record of every stock movement & adjustment.", icon: Layers, category: "Stock", lastGenerated: "30 min ago", format: "CSV", pages: 142 },
  { id: "move", title: "Movement Report", description: "In/out/transfer analysis by product, warehouse & period.", icon: TrendingUp, category: "Stock", lastGenerated: "3 hours ago", format: "PDF", pages: 22 },
  { id: "aging", title: "Inventory Aging", description: "Stock age distribution by 0-30/31-60/61-90/90+ day buckets.", icon: CalendarClock, category: "Analytics", lastGenerated: "4 hours ago", format: "Excel", pages: 6 },
  { id: "batch", title: "Batch Report", description: "Batch-wise inventory with manufacturing & expiry dates.", icon: Package, category: "Tracking", lastGenerated: "6 hours ago", format: "PDF", pages: 9 },
  { id: "serial", title: "Serial Report", description: "Serialised inventory with warranty & status per unit.", icon: ScanBarcode, category: "Tracking", lastGenerated: "8 hours ago", format: "Excel", pages: 14 },
  { id: "expiry", title: "Expiry Report", description: "Expiring & expired batches with action recommendations.", icon: CalendarClock, category: "Tracking", lastGenerated: "12 hours ago", format: "PDF", pages: 5 },
  { id: "dead", title: "Dead Stock Report", description: "Non-moving inventory (90+ days) with clearance value.", icon: XCircle, category: "Analytics", lastGenerated: "1 day ago", format: "PDF", pages: 7 },
  { id: "profit", title: "Profit Report", description: "Margin analysis per product, category & warehouse.", icon: TrendingUp, category: "Finance", lastGenerated: "2 days ago", format: "Excel", pages: 11 },
  { id: "abc", title: "ABC Analysis Report", description: "Pareto classification of inventory by annual value.", icon: PieIcon, category: "Analytics", lastGenerated: "1 day ago", format: "PDF", pages: 4 },
  { id: "fsn", title: "FSN Report", description: "Fast/Slow/Non-moving classification & turnover velocity.", icon: TrendingUp, category: "Analytics", lastGenerated: "1 day ago", format: "Excel", pages: 5 },
  { id: "gst", title: "GST Report", description: "GST-compliant HSN summary & tax liability statement.", icon: Receipt, category: "Compliance", lastGenerated: "3 days ago", format: "PDF", pages: 16 },
]

const RECENT_REPORTS = [
  { id: "r1", name: "Monthly Inventory Report — Dec 2024", type: "Inventory", by: "Rohit Gupta", date: "Dec 15, 2024 14:22", format: "PDF", status: "Generated" },
  { id: "r2", name: "Q3 Warehouse Utilization Summary", type: "Warehouse", by: "Rajesh Kumar", date: "Dec 14, 2024 11:08", format: "Excel", status: "Generated" },
  { id: "r3", name: "Stock Ledger Export — W1 Mumbai", type: "Stock Ledger", by: "System Auto", date: "Dec 15, 2024 06:00", format: "CSV", status: "Scheduled" },
  { id: "r4", name: "TechCorp Supplier Performance Review", type: "Supplier", by: "Priya Sharma", date: "Dec 13, 2024 16:45", format: "PDF", status: "Generated" },
  { id: "r5", name: "GST Monthly Return — Nov 2024", type: "GST", by: "Amit Singh", date: "Dec 12, 2024 10:30", format: "PDF", status: "Shared" },
  { id: "r6", name: "Inventory Aging Snapshot", type: "Aging", by: "System Auto", date: "Dec 15, 2024 04:00", format: "Excel", status: "Generated" },
  { id: "r7", name: "Dead Stock Clearance Plan Q4", type: "Dead Stock", by: "Suresh Reddy", date: "Dec 11, 2024 09:15", format: "PDF", status: "Failed" },
  { id: "r8", name: "Batch Expiry Notification Log", type: "Expiry", by: "Venkat Rao", date: "Dec 10, 2024 17:20", format: "CSV", status: "Generated" },
]

function statusTone(s: string): "success" | "info" | "warning" | "danger" | "neutral" {
  if (s === "Generated") return "success"
  if (s === "Scheduled") return "info"
  if (s === "Shared") return "brand" as any
  if (s === "Failed") return "danger"
  return "neutral"
}

function formatTone(f: string): "info" | "success" | "warning" {
  return f === "PDF" ? "danger" as any : f === "Excel" ? "success" : "warning"
}

const PREVIEW_COLORS = ["oklch(0.62 0.15 162)", "oklch(0.75 0.16 80)", "oklch(0.6 0.18 300)", "oklch(0.65 0.2 30)"]

export function InventoryReports() {
  const charts = getInventoryCharts()
  const kpis = getInventoryKPIs()
  const [loading, setLoading] = React.useState(true)
  const [search, setSearch] = React.useState("")
  const [activeTab, setActiveTab] = React.useState("All")
  const [genDialog, setGenDialog] = React.useState<ReportTemplate | null>(null)
  const [generating, setGenerating] = React.useState(false)

  React.useEffect(() => {
    const t = setTimeout(() => setLoading(false), 500)
    return () => clearTimeout(t)
  }, [])

  const categories = ["All", ...Array.from(new Set(TEMPLATES.map(t => t.category)))]
  const filtered = TEMPLATES.filter(t => {
    const okTab = activeTab === "All" || t.category === activeTab
    const okSearch = !search || t.title.toLowerCase().includes(search.toLowerCase()) || t.description.toLowerCase().includes(search.toLowerCase())
    return okTab && okSearch
  })

  const startGenerate = (t: ReportTemplate) => {
    setGenDialog(t)
    setGenerating(true)
    setTimeout(() => setGenerating(false), 1500)
  }

  const exportReport = (fmt: "PDF" | "Excel" | "CSV") => {
    toast.success(`Exporting as ${fmt}`, {
      description: genDialog ? `"${genDialog.title}" will download shortly.` : `Your report will download shortly.`,
    })
  }

  if (loading) {
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
        <Skeleton className="h-12 rounded-lg" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 9 }).map((_, i) => <Skeleton key={i} className="h-40 rounded-xl" />)}
        </div>
        <Skeleton className="h-80 rounded-xl" />
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4 }}
        className="relative overflow-hidden rounded-2xl gradient-brand p-5 text-white shadow-brand"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.25),transparent_55%)]" />
        <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-amber-400/20 blur-2xl" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-white/80 flex items-center gap-1.5">
              <FileBarChart className="h-3.5 w-3.5" /> Reports & Exports Center
            </span>
            <h2 className="text-xl sm:text-2xl font-bold">Inventory Reports</h2>
            <p className="text-sm text-white/80 max-w-lg">
              Generate, schedule & share {TEMPLATES.length}+ report types across stock, warehouse, procurement, compliance & analytics.
            </p>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="secondary" className="bg-white text-primary hover:bg-white/90 gap-1.5">
                <Download className="h-4 w-4" /> Export All
                <ChevronDown className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => toast.success("Exporting as PDF", { description: "Master report bundle (28 MB) generating…" })}>
                <FileText className="h-4 w-4 text-rose-500" /> Export as PDF
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => toast.success("Exporting as Excel", { description: "Multi-sheet workbook generating…" })}>
                <FileSpreadsheet className="h-4 w-4 text-emerald-500" /> Export as Excel
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => toast.success("Exporting as CSV", { description: "Raw data export generating…" })}>
                <FileDown className="h-4 w-4 text-amber-500" /> Export as CSV
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </motion.div>

      {/* StatCards */}
      <div className="grid grid-cols-1 gap-3 sm:gap-4 sm:grid-cols-3">
        <StatCard title="Reports Generated" value={248} icon={FileText} change={12.5} changeLabel="this month" gradient="brand" delay={0} />
        <StatCard title="Scheduled" value={18} icon={Clock} gradient="amber" subtitle="Auto-runs daily/weekly" delay={0.05} />
        <StatCard title="Shared Externally" value={42} icon={Share2} change={8.3} changeLabel="with auditors" gradient="teal" delay={0.1} />
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Filter className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            placeholder="Search reports…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="h-9 pl-8"
          />
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {categories.map(c => (
            <button
              key={c}
              onClick={() => setActiveTab(c)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                activeTab === c
                  ? "gradient-brand text-white border-transparent"
                  : "bg-background text-muted-foreground hover:bg-accent hover:text-foreground"
              )}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Report Templates Grid */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-base font-semibold flex items-center gap-2">
              <Layers className="h-4 w-4 text-primary" /> Report Templates
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">{filtered.length} of {TEMPLATES.length} templates available</p>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((t, i) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
            >
              <Card className="group h-full hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 overflow-hidden">
                <CardContent className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <t.icon className="h-4.5 w-4.5" />
                    </div>
                    <Badge variant="outline" className="text-[9px] py-0">{t.category}</Badge>
                  </div>
                  <div>
                    <p className="text-sm font-semibold leading-tight">{t.title}</p>
                    <p className="text-[11px] text-muted-foreground mt-1 leading-relaxed line-clamp-2">{t.description}</p>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] text-muted-foreground pt-1">
                    <Clock className="h-3 w-3" />
                    <span>Last: {t.lastGenerated}</span>
                    {t.pages && <><span>·</span><span>{t.pages}p</span></>}
                  </div>
                  <div className="flex items-center gap-1.5 pt-1">
                    <Button
                      size="sm"
                      className="h-7 text-[11px] flex-1 gradient-brand text-white border-0"
                      onClick={() => startGenerate(t)}
                    >
                      <FileDown className="h-3 w-3 mr-1" /> Generate
                    </Button>
                    <StatusBadge tone={formatTone(t.format)} size="sm">{t.format}</StatusBadge>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Recent Reports Table */}
      <Card>
        <CardHeader className="pb-2 flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              <History className="h-4 w-4 text-primary" /> Recent Reports
            </CardTitle>
            <CardDescription className="text-xs">Recently generated, scheduled & shared reports</CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={() => toast.info("Opening full report history")}>
            View all
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="pl-6">Report Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead className="hidden md:table-cell">Generated By</TableHead>
                <TableHead className="hidden sm:table-cell">Date</TableHead>
                <TableHead>Format</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="pr-6 text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {RECENT_REPORTS.map(r => (
                <TableRow key={r.id}>
                  <TableCell className="pl-6 font-medium max-w-[280px]">
                    <div className="flex items-center gap-2 min-w-0">
                      <FileText className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                      <span className="truncate text-xs">{r.name}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-[10px] py-0">{r.type}</Badge>
                  </TableCell>
                  <TableCell className="hidden md:table-cell text-xs text-muted-foreground">{r.by}</TableCell>
                  <TableCell className="hidden sm:table-cell text-xs text-muted-foreground">{r.date}</TableCell>
                  <TableCell>
                    <StatusBadge tone={formatTone(r.format) as any} size="sm">{r.format}</StatusBadge>
                  </TableCell>
                  <TableCell>
                    <StatusBadge tone={statusTone(r.status) as any} size="sm" dot>{r.status}</StatusBadge>
                  </TableCell>
                  <TableCell className="pr-6 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost" size="sm" className="h-7 w-7 p-0"
                        disabled={r.status === "Failed"}
                        onClick={() => toast.success("Downloading report", { description: r.name })}
                      >
                        <Download className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost" size="sm" className="h-7 w-7 p-0"
                        onClick={() => toast.success("Share link copied", { description: `Shareable link for "${r.name}" copied to clipboard.` })}
                      >
                        <Share2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Generate Dialog */}
      <Dialog open={!!genDialog} onOpenChange={(o) => !o && setGenDialog(null)}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {genDialog && <genDialog.icon className="h-5 w-5 text-primary" />}
              {genDialog?.title}
            </DialogTitle>
            <DialogDescription>
              {genDialog?.description} — preview & export below.
            </DialogDescription>
          </DialogHeader>

          {genDialog && (
            <div className="space-y-3">
              {/* Preview chart */}
              <div className="rounded-lg border bg-muted/20 p-3">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-semibold">Report Preview</p>
                  <Badge variant="outline" className="text-[9px]">{genDialog.pages || "—"} pages</Badge>
                </div>
                <ResponsiveContainer width="100%" height={220}>
                  {genDialog.id === "aging" ? (
                    <BarChart data={charts.aging} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0 0 / 0.5)" vertical={false} />
                      <XAxis dataKey="range" tick={{ fontSize: 10 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 10 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} tickFormatter={(v) => v >= 10000000 ? `₹${(v / 10000000).toFixed(0)}Cr` : `₹${(v / 100000).toFixed(0)}L`} />
                      <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.9 0 0)", fontSize: 12 }} formatter={(v: number) => formatCurrency(v, "INR", true)} />
                      <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                        {charts.aging.map((_, i) => <Cell key={i} fill={PREVIEW_COLORS[i]} />)}
                      </Bar>
                    </BarChart>
                  ) : (
                    <AreaChart data={charts.valueTrend} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
                      <defs>
                        <linearGradient id="repGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="oklch(0.62 0.15 162)" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="oklch(0.62 0.15 162)" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0 0 / 0.5)" vertical={false} />
                      <XAxis dataKey="month" tick={{ fontSize: 10 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 10 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} tickFormatter={(v) => v >= 10000000 ? `₹${(v / 10000000).toFixed(0)}Cr` : `₹${(v / 100000).toFixed(0)}L`} />
                      <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.9 0 0)", fontSize: 12 }} formatter={(v: number) => formatCurrency(v, "INR", true)} />
                      <Area type="monotone" dataKey="value" stroke="oklch(0.62 0.15 162)" strokeWidth={2} fill="url(#repGrad)" />
                    </AreaChart>
                  )}
                </ResponsiveContainer>
              </div>

              {/* Report meta */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                <div className="rounded-lg bg-muted/40 p-2">
                  <p className="text-[10px] uppercase text-muted-foreground">Type</p>
                  <p className="font-semibold">{genDialog.category}</p>
                </div>
                <div className="rounded-lg bg-muted/40 p-2">
                  <p className="text-[10px] uppercase text-muted-foreground">Pages</p>
                  <p className="font-semibold">{genDialog.pages || "—"}</p>
                </div>
                <div className="rounded-lg bg-muted/40 p-2">
                  <p className="text-[10px] uppercase text-muted-foreground">Last Gen.</p>
                  <p className="font-semibold">{genDialog.lastGenerated}</p>
                </div>
                <div className="rounded-lg bg-muted/40 p-2">
                  <p className="text-[10px] uppercase text-muted-foreground">Inventory Value</p>
                  <p className="font-semibold">{formatCurrency(kpis.inventoryValue, "INR", true)}</p>
                </div>
              </div>

              {/* Generating state */}
              {generating && (
                <div className="rounded-lg border border-primary/30 bg-primary/5 p-3 flex items-center gap-3">
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                  <p className="text-xs text-muted-foreground">Generating report — compiling data, building charts & formatting…</p>
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setGenDialog(null)}>Cancel</Button>
            <Button
              variant="outline"
              onClick={() => exportReport("Excel")}
              disabled={generating}
            >
              <FileSpreadsheet className="h-4 w-4 mr-1 text-emerald-500" /> Excel
            </Button>
            <Button
              variant="outline"
              onClick={() => exportReport("CSV")}
              disabled={generating}
            >
              <FileDown className="h-4 w-4 mr-1 text-amber-500" /> CSV
            </Button>
            <Button
              className="gradient-brand text-white border-0"
              onClick={() => exportReport("PDF")}
              disabled={generating}
            >
              <FileText className="h-4 w-4 mr-1" /> {generating ? "Generating…" : "Export PDF"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
