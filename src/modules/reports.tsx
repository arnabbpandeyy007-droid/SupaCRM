"use client"

import * as React from "react"
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts"
import {
  BarChart3, Download, FileText, FileSpreadsheet, FileDown, Calendar,
  DollarSign, Trophy, Filter, TrendingUp, Package, Megaphone, LineChart as LineChartIcon,
  Users, Play, Clock, Share2, CheckCircle2, MoreHorizontal,
} from "lucide-react"
import { motion } from "framer-motion"
import { toast } from "sonner"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { StatCard } from "@/components/ui/stat-card"
import { StatusBadge } from "@/components/ui/status-badge"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { ModuleContainer } from "@/components/crm/module-container"
import { PageHeader } from "@/components/ui/page-header"
import { DataTable, type Column } from "@/components/crm/data-table"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { formatCurrency, formatDate, formatRelative, initials, colorFromString } from "@/lib/format"
import { cn } from "@/lib/utils"

const PIE_COLORS = [
  "oklch(0.62 0.15 162)", "oklch(0.75 0.16 80)", "oklch(0.6 0.18 300)",
  "oklch(0.65 0.2 30)", "oklch(0.6 0.13 230)", "oklch(0.7 0.17 195)",
]

const ICONS: Record<string, typeof DollarSign> = {
  DollarSign, Trophy, Filter, TrendingUp, Package, Megaphone, LineChart: LineChartIcon, Users,
}

interface ReportData {
  range: string
  revenueByMonth: { label: string; revenue: number; target: number; deals: number }[]
  salesByRep: { id: string; name: string; role: string; deals: number; wonDeals: number; lostDeals: number; pipeline: number; revenue: number; quota: number; winRate: number }[]
  leadConversion: { stage: string; count: number }[]
  conversionSummary: { total: number; won: number; lost: number; open: number; conversionRate: number }
  customerGrowth: { label: string; new: number; total: number; churned: number }[]
  productSales: { id: string; name: string; sku: string; category: string; price: number; unitsSold: number; revenue: number; stock: number }[]
  marketingROI: { id: string; name: string; type: string; status: string; budget: number; spent: number; revenue: number; roi: number; leads: number; conversions: number; ctr: number; cac: number }[]
  recentReports: { id: string; name: string; type: string; generatedBy: string; date: string; format: string; status: string }[]
  templates: { id: string; name: string; description: string; icon: string; lastGenerated: string }[]
  stats: { reportsGenerated: number; scheduled: number; shared: number }
}

const FORMATS = ["PDF", "Excel", "CSV"] as const

export function ReportsModule() {
  const [data, setData] = React.useState<ReportData | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [range, setRange] = React.useState("365")
  const [activeTemplate, setActiveTemplate] = React.useState<ReportData["templates"][number] | null>(null)
  const [generating, setGenerating] = React.useState(false)

  const load = React.useCallback(() => {
    setLoading(true)
    fetch(`/api/reports?range=${range}`)
      .then((r) => r.json())
      .then((d) => setData(d))
      .finally(() => setLoading(false))
  }, [range])

  React.useEffect(() => { load() }, [load])

  const handleExport = (format: string, name?: string) => {
    toast.success(`Exporting ${name || "report"} as ${format}`, {
      description: "Your download will start shortly…",
    })
  }

  const handleGenerate = async (template: ReportData["templates"][number]) => {
    setGenerating(true)
    // Simulate generation delay
    await new Promise((r) => setTimeout(r, 700))
    setGenerating(false)
    setActiveTemplate(template)
    toast.success(`${template.name} generated`, { description: "Preview ready — export below" })
  }

  const tableColumns: Column<ReportData["recentReports"][number]>[] = [
    {
      key: "name",
      header: "Report",
      sortable: true,
      sortValue: (r) => r.name,
      cell: (r) => (
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <FileText className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium truncate">{r.name}</p>
            <p className="text-xs text-muted-foreground">{r.type}</p>
          </div>
        </div>
      ),
    },
    {
      key: "generatedBy",
      header: "Generated By",
      sortable: true,
      sortValue: (r) => r.generatedBy,
      cell: (r) => (
        <div className="flex items-center gap-2">
          <div className={cn("flex h-6 w-6 items-center justify-center rounded-full text-[9px] font-semibold", colorFromString(r.generatedBy))}>
            {initials(r.generatedBy)}
          </div>
          <span className="text-xs">{r.generatedBy}</span>
        </div>
      ),
    },
    {
      key: "date",
      header: "Date",
      sortable: true,
      sortValue: (r) => r.date,
      cell: (r) => (
        <div>
          <p className="text-xs">{formatDate(r.date, "MMM d, yyyy")}</p>
          <p className="text-[10px] text-muted-foreground">{formatRelative(r.date)}</p>
        </div>
      ),
    },
    {
      key: "format",
      header: "Format",
      cell: (r) => (
        <Badge variant="outline" className="text-[10px] gap-1">
          {r.format === "PDF" && <FileText className="h-3 w-3" />}
          {r.format === "Excel" && <FileSpreadsheet className="h-3 w-3" />}
          {r.format === "CSV" && <FileDown className="h-3 w-3" />}
          {r.format}
        </Badge>
      ),
    },
    {
      key: "status",
      header: "Status",
      cell: (r) => (
        <StatusBadge tone={r.status === "Ready" ? "success" : r.status === "Archived" ? "neutral" : "warning"} dot>
          {r.status}
        </StatusBadge>
      ),
    },
  ]

  return (
    <ModuleContainer>
      <PageHeader
        title="Reports"
        description="Generate, schedule, and share business reports"
        icon={BarChart3}
        actions={
          <>
            <Select value={range} onValueChange={setRange}>
              <SelectTrigger className="h-9 w-[150px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="30">Last 30 days</SelectItem>
                <SelectItem value="90">Last 90 days</SelectItem>
                <SelectItem value="365">Last 12 months</SelectItem>
              </SelectContent>
            </Select>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="sm" className="gradient-brand text-white shadow-brand gap-1.5">
                  <Download className="h-4 w-4" /> Export
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => handleExport("Excel")}>
                  <FileSpreadsheet className="h-3.5 w-3.5 mr-2" /> Excel (.xlsx)
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleExport("PDF")}>
                  <FileText className="h-3.5 w-3.5 mr-2" /> PDF (.pdf)
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleExport("CSV")}>
                  <FileDown className="h-3.5 w-3.5 mr-2" /> CSV (.csv)
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => toast.success("Share link copied to clipboard")}>
                  <Share2 className="h-3.5 w-3.5 mr-2" /> Copy share link
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        }
      />

      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        <StatCard title="Reports Generated" value={loading ? "—" : data!.stats.reportsGenerated} icon={FileText} change={14.2} changeLabel="this month" gradient="brand" delay={0} />
        <StatCard title="Scheduled" value={loading ? "—" : data!.stats.scheduled} icon={Calendar} subtitle="Recurring monthly" gradient="amber" delay={0.05} />
        <StatCard title="Shared" value={loading ? "—" : data!.stats.shared} icon={Share2} change={8.4} changeLabel="with team" gradient="violet" delay={0.1} />
      </div>

      {/* Report Templates */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold">Report Templates</h2>
            <p className="text-xs text-muted-foreground">Click Generate to preview & export</p>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {loading
            ? Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-40 rounded-xl" />)
            : data!.templates.map((t, i) => {
                const Icon = ICONS[t.icon] || FileText
                return (
                  <motion.div
                    key={t.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: i * 0.04 }}
                  >
                    <Card className="group h-full hover:shadow-lg hover:-translate-y-0.5 hover:border-primary/30 transition-all">
                      <CardContent className="flex h-full flex-col p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary group-hover:gradient-brand group-hover:text-white transition-colors">
                            <Icon className="h-5 w-5" />
                          </div>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleExport("Excel", t.name)}>Export Excel</DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleExport("PDF", t.name)}>Export PDF</DropdownMenuItem>
                              <DropdownMenuItem onClick={() => toast.success(`"${t.name}" scheduled`, { description: "Will run monthly on the 1st" })}>
                                Schedule
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem onClick={() => toast.success(`"${t.name}" shared with team`)}>Share</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                        <div className="mt-3 flex-1">
                          <p className="text-sm font-semibold">{t.name}</p>
                          <p className="mt-1 text-[11px] text-muted-foreground line-clamp-2">{t.description}</p>
                        </div>
                        <div className="mt-3 flex items-center justify-between gap-2">
                          <span className="text-[10px] text-muted-foreground">
                            {t.lastGenerated ? `Last: ${formatRelative(t.lastGenerated)}` : "Never generated"}
                          </span>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 text-xs gap-1"
                            disabled={generating}
                            onClick={() => handleGenerate(t)}
                          >
                            <Play className="h-3 w-3" /> Generate
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                )
              })}
        </div>
      </div>

      {/* Recent Reports Table */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Recent Reports</CardTitle>
          <CardDescription className="text-xs">Generated in the last 30 days</CardDescription>
        </CardHeader>
        <CardContent>
          {loading || !data ? (
            <div className="space-y-2">
              {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
          ) : (
            <DataTable
              columns={tableColumns}
              data={data.recentReports}
              searchKeys={["name", "type", "generatedBy"]}
              searchPlaceholder="Search reports…"
              pageSize={8}
              rowActions={(row) => (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-7 w-7">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => handleExport(row.format, row.name)}>
                      <Download className="h-3.5 w-3.5 mr-2" /> Download ({row.format})
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => toast.success(`"${row.name}" shared with team`)}>
                      <Share2 className="h-3.5 w-3.5 mr-2" /> Share
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      className="text-rose-600"
                      onClick={() => toast.success("Report archived")}
                    >
                      Archive
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            />
          )}
        </CardContent>
      </Card>

      <GenerateDialog
        template={activeTemplate}
        onOpenChange={(o) => !o && setActiveTemplate(null)}
        data={data}
        onExport={handleExport}
      />
    </ModuleContainer>
  )
}

// -------- Generate Dialog with preview chart --------
function GenerateDialog({
  template,
  onOpenChange,
  data,
  onExport,
}: {
  template: ReportData["templates"][number] | null
  onOpenChange: (v: boolean) => void
  data: ReportData | null
  onExport: (format: string, name?: string) => void
}) {
  const [format, setFormat] = React.useState<string>("PDF")
  const [emailTo, setEmailTo] = React.useState("")

  if (!template || !data) return null

  // Build chart data based on template type
  const chartNode = (() => {
    switch (template.name) {
      case "Revenue Report":
        return (
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={data.revenueByMonth} margin={{ top: 5, right: 5, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="rptRev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="oklch(0.62 0.15 162)" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="oklch(0.62 0.15 162)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0 0 / 0.5)" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 10 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} tickFormatter={(v) => v >= 100000 ? `₹${(v/100000).toFixed(0)}L` : v >= 1000 ? `₹${(v/1000).toFixed(0)}K` : `₹${v}`} />
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.9 0 0)", fontSize: 12 }} formatter={(v: number) => formatCurrency(v, "INR", true)} />
              <Area type="monotone" dataKey="revenue" stroke="oklch(0.62 0.15 162)" strokeWidth={2.5} fill="url(#rptRev)" />
              <Area type="monotone" dataKey="target" stroke="oklch(0.75 0.16 80)" strokeWidth={2} strokeDasharray="5 5" fill="none" />
            </AreaChart>
          </ResponsiveContainer>
        )
      case "Sales Performance":
      case "Team Performance":
        return (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart
              layout="vertical"
              data={[...data.salesByRep].sort((a, b) => b.revenue - a.revenue)}
              margin={{ top: 5, right: 10, left: 30, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0 0 / 0.5)" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 10 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} tickFormatter={(v) => v >= 100000 ? `₹${(v/100000).toFixed(0)}L` : v >= 1000 ? `₹${(v/1000).toFixed(0)}K` : `₹${v}`} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} width={80} />
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.9 0 0)", fontSize: 12 }} formatter={(v: number) => formatCurrency(v, "INR", true)} />
              <Bar dataKey="revenue" radius={[0, 6, 6, 0]} maxBarSize={24}>
                {data.salesByRep.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )
      case "Lead Conversion":
        return (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={data.leadConversion} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0 0 / 0.5)" vertical={false} />
              <XAxis dataKey="stage" tick={{ fontSize: 10 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} angle={-15} textAnchor="end" height={50} />
              <YAxis tick={{ fontSize: 10 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.9 0 0)", fontSize: 12 }} />
              <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={50}>
                {data.leadConversion.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )
      case "Customer Growth":
        return (
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={data.customerGrowth} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0 0 / 0.5)" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 10 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.9 0 0)", fontSize: 12 }} />
              <Line type="monotone" dataKey="total" stroke="oklch(0.62 0.15 162)" strokeWidth={2.5} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="new" stroke="oklch(0.75 0.16 80)" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        )
      case "Product Sales":
        return (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={data.productSales.slice(0, 8)} margin={{ top: 5, right: 5, left: -10, bottom: 30 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0 0 / 0.5)" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 9 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} interval={0} angle={-30} textAnchor="end" height={50} />
              <YAxis tick={{ fontSize: 10 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} tickFormatter={(v) => v >= 100000 ? `₹${(v/100000).toFixed(0)}L` : v >= 1000 ? `₹${(v/1000).toFixed(0)}K` : `₹${v}`} />
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.9 0 0)", fontSize: 12 }} formatter={(v: number) => formatCurrency(v, "INR", true)} />
              <Bar dataKey="revenue" radius={[6, 6, 0, 0]} maxBarSize={40}>
                {data.productSales.slice(0, 8).map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )
      case "Marketing ROI": {
        const pieData = data.marketingROI.slice(0, 5).map((c) => ({ name: c.name, value: c.revenue }))
        return (
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={2} stroke="none">
                {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.9 0 0)", fontSize: 12 }} formatter={(v: number) => formatCurrency(v, "INR", true)} />
            </PieChart>
          </ResponsiveContainer>
        )
      }
      case "Forecast Report":
        return (
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={data.revenueByMonth} margin={{ top: 5, right: 5, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="rptFc" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="oklch(0.6 0.18 300)" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="oklch(0.6 0.18 300)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0 0 / 0.5)" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 10 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} tickFormatter={(v) => v >= 100000 ? `₹${(v/100000).toFixed(0)}L` : v >= 1000 ? `₹${(v/1000).toFixed(0)}K` : `₹${v}`} />
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.9 0 0)", fontSize: 12 }} formatter={(v: number) => formatCurrency(v, "INR", true)} />
              <Area type="monotone" dataKey="revenue" stroke="oklch(0.62 0.15 162)" strokeWidth={2.5} fill="url(#rptFc)" />
              <Area type="monotone" dataKey="target" stroke="oklch(0.75 0.16 80)" strokeWidth={2} strokeDasharray="5 5" fill="none" />
            </AreaChart>
          </ResponsiveContainer>
        )
      default:
        return <div className="flex h-[280px] items-center justify-center text-sm text-muted-foreground">No preview available</div>
    }
  })()

  const Icon = ICONS[template.icon] || FileText

  return (
    <Dialog open={!!template} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl gradient-brand text-white shadow-brand">
              <Icon className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <DialogTitle>{template.name}</DialogTitle>
              <DialogDescription className="mt-0.5">{template.description}</DialogDescription>
            </div>
            <Badge variant="secondary" className="text-[10px] gap-1">
              <CheckCircle2 className="h-3 w-3" /> Generated
            </Badge>
          </div>
        </DialogHeader>

        <div className="space-y-3 py-2">
          {/* Chart preview */}
          <div className="rounded-xl border border-border/60 bg-card p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-medium">Preview</span>
              <span className="text-[10px] text-muted-foreground">{formatDate(new Date(), "MMM d, yyyy")}</span>
            </div>
            {chartNode}
          </div>

          {/* Export options */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label className="text-xs">Format</Label>
              <Select value={format} onValueChange={setFormat}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {FORMATS.map((f) => (
                    <SelectItem key={f} value={f}>{f}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Email to (optional)</Label>
              <Input value={emailTo} onChange={(e) => setEmailTo(e.target.value)} placeholder="sarah@company.com" />
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Close</Button>
          {emailTo && (
            <Button
              variant="outline"
              onClick={() => {
                onExport(format, template.name)
                toast.success(`Report emailed to ${emailTo}`)
              }}
            >
              <Share2 className="h-4 w-4 mr-1.5" /> Email
            </Button>
          )}
          <Button
            className="gradient-brand text-white"
            onClick={() => onExport(format, template.name)}
          >
            <Download className="h-4 w-4 mr-1.5" /> Download {format}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
