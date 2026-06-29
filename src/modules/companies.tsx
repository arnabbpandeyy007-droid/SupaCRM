"use client"

import * as React from "react"
import {
  Building2, Plus, MoreHorizontal, Globe, Users, IndianRupee, Trash2,
  Eye, MapPin, Briefcase, Layers, Mail, Phone, Pencil, Download,
  Target, UserPlus, Star, FileText, ExternalLink, HeartPulse, Award, Sparkles, X,
} from "lucide-react"
import { toast } from "sonner"
import { motion, AnimatePresence } from "framer-motion"
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog"
import {
  AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction,
} from "@/components/ui/alert-dialog"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuTrigger, DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { ScrollArea } from "@/components/ui/scroll-area"
import { ModuleContainer } from "@/components/crm/module-container"
import { PageHeader } from "@/components/ui/page-header"
import { DataTable, type Column } from "@/components/crm/data-table"
import { StatCard } from "@/components/ui/stat-card"
import { StatusBadge } from "@/components/ui/status-badge"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/ui/empty-state"
import { useUIStore } from "@/lib/store"
import {
  formatCurrency, formatNumber, formatRelative, formatDateTime, formatDate,
  initials, colorFromString, healthTone, dealStageTone, type StatusTone,
} from "@/lib/format"
import { cn } from "@/lib/utils"

// ---- Types ----
interface Company {
  id: string
  name: string
  type: string
  email: string | null
  phone: string | null
  website: string | null
  industry: string | null
  employees: number | null
  annualRevenue: number | null
  gstNumber: string | null
  billingAddress: string | null
  shippingAddress: string | null
  country: string | null
  city: string | null
  status: string
  segment: string | null
  healthScore: number
  lifetimeValue: number
  ownerId: string | null
  tags: string | null
  notes: string | null
  createdAt: string
  _count?: { contacts: number; opportunities: number; tickets: number }
}

interface ContactLite {
  id: string
  firstName: string
  lastName: string
  email: string
  phone: string | null
  title: string | null
  department: string | null
  isPrimary: boolean
  customerId: string | null
  createdAt: string
}

interface DealLite {
  id: string
  title: string
  value: number
  stage: string
  probability: number
  expectedClose: string | null
  type: string
  customerId: string | null
  createdAt: string
}

interface CompanyFormState {
  name: string
  email: string
  phone: string
  website: string
  industry: string
  employees: string
  annualRevenue: string
  gstNumber: string
  billingAddress: string
  country: string
  city: string
  status: string
  segment: string
  tags: string
  notes: string
  healthScore: string
  lifetimeValue: string
}

const SEGMENTS = ["Enterprise", "SMB", "Startup", "VIP"]
const STATUSES = ["Active", "Inactive", "Churned", "Prospect"]
const INDUSTRIES = ["Technology", "Finance", "Healthcare", "Manufacturing", "Retail", "Education", "Media", "Energy", "Real Estate", "Logistics"]
const OWNERS = ["Sarah Chen", "Mike Ross", "Priya Patel", "James Lee", "Anna Smith"]

const PIE_COLORS = [
  "oklch(0.62 0.15 162)", "oklch(0.75 0.16 80)", "oklch(0.6 0.18 300)",
  "oklch(0.65 0.2 30)", "oklch(0.6 0.13 230)", "oklch(0.7 0.17 195)",
  "oklch(0.7 0.17 30)", "oklch(0.65 0.18 145)",
]

const EMPTY_FORM: CompanyFormState = {
  name: "", email: "", phone: "", website: "",
  industry: "", employees: "", annualRevenue: "",
  gstNumber: "", billingAddress: "", country: "", city: "",
  status: "Active", segment: "SMB", tags: "", notes: "",
  healthScore: "75", lifetimeValue: "0",
}

function companyToForm(c: Company): CompanyFormState {
  return {
    name: c.name || "",
    email: c.email || "",
    phone: c.phone || "",
    website: c.website || "",
    industry: c.industry || "",
    employees: c.employees != null ? String(c.employees) : "",
    annualRevenue: c.annualRevenue != null ? String(c.annualRevenue) : "",
    gstNumber: c.gstNumber || "",
    billingAddress: c.billingAddress || "",
    country: c.country || "",
    city: c.city || "",
    status: c.status || "Active",
    segment: c.segment || "SMB",
    tags: c.tags || "",
    notes: c.notes || "",
    healthScore: c.healthScore != null ? String(c.healthScore) : "75",
    lifetimeValue: c.lifetimeValue != null ? String(c.lifetimeValue) : "0",
  }
}

function companyStatusTone(status: string): StatusTone {
  switch (status) {
    case "Active": return "success"
    case "Prospect": return "info"
    case "Inactive": return "warning"
    case "Churned": return "danger"
    default: return "neutral"
  }
}

function segmentTone(segment: string | null): StatusTone {
  switch (segment) {
    case "Enterprise": return "brand"
    case "VIP": return "warning"
    case "SMB": return "info"
    case "Startup": return "success"
    default: return "neutral"
  }
}

function statusDot(status: string): string {
  switch (status) {
    case "Active": return "bg-emerald-400"
    case "Prospect": return "bg-sky-400"
    case "Inactive": return "bg-amber-400"
    case "Churned": return "bg-rose-400"
    default: return "bg-muted-foreground"
  }
}

// ---- CSV helpers ----
function csvEscape(val: unknown): string {
  if (val == null || val === "") return ""
  const s = String(val)
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`
  return s
}

function companiesToCSV(list: Company[]): string {
  const headers = [
    "Name", "Email", "Phone", "Website", "Industry", "Employees",
    "Annual Revenue", "GST Number", "Billing Address", "Country", "City",
    "Status", "Segment", "Health Score", "Lifetime Value", "Tags",
    "Owner", "Notes", "Created At",
  ]
  const rows = list.map((c) => [
    c.name, c.email, c.phone, c.website, c.industry,
    c.employees, c.annualRevenue, c.gstNumber, c.billingAddress,
    c.country, c.city, c.status, c.segment, c.healthScore,
    c.lifetimeValue, c.tags, c.ownerId,
    (c.notes || "").replace(/[\r\n]+/g, " "),
    formatDateTime(c.createdAt),
  ].map(csvEscape).join(","))
  return [headers.join(","), ...rows].join("\n")
}

function downloadFile(filename: string, content: string, mime = "text/csv;charset=utf-8") {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

// ============================================================
// Main Module
// ============================================================
export function CompaniesModule() {
  const setRoute = useUIStore((s) => s.setRoute)
  const [companies, setCompanies] = React.useState<Company[]>([])
  const [loading, setLoading] = React.useState(true)
  const [createOpen, setCreateOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<Company | null>(null)
  const [viewing, setViewing] = React.useState<Company | null>(null)
  const [industryFilter, setIndustryFilter] = React.useState("All")
  const [selectedIds, setSelectedIds] = React.useState<Set<string>>(new Set())
  const [bulkDeleteOpen, setBulkDeleteOpen] = React.useState(false)
  const [mergeOpen, setMergeOpen] = React.useState(false)

  const load = React.useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/customers?type=Company")
      if (res.ok) setCompanies(await res.json())
    } catch {
      toast.error("Failed to load companies")
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => { load() }, [load])

  const filtered = React.useMemo(() => {
    if (industryFilter === "All") return companies
    return companies.filter((c) => c.industry === industryFilter)
  }, [companies, industryFilter])

  // Stats
  const totalCompanies = companies.length
  const totalEmployees = companies.reduce((s, c) => s + (c.employees || 0), 0)
  const totalRevenue = companies.reduce((s, c) => s + (c.annualRevenue || 0), 0)
  const industries = Array.from(new Set(companies.map((c) => c.industry).filter(Boolean))) as string[]

  const industryData = React.useMemo(() => {
    const map = new Map<string, number>()
    companies.forEach((c) => {
      const ind = c.industry || "Other"
      map.set(ind, (map.get(ind) || 0) + 1)
    })
    return Array.from(map.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
  }, [companies])

  const deleteCompany = async (id: string) => {
    const prev = companies
    setCompanies((cs) => cs.filter((c) => c.id !== id))
    try {
      const res = await fetch(`/api/customers/${id}`, { method: "DELETE" })
      if (!res.ok) throw new Error()
      toast.success("Company deleted")
    } catch {
      setCompanies(prev)
      toast.error("Failed to delete company")
    }
  }

  const bulkDelete = async () => {
    const ids = Array.from(selectedIds)
    if (ids.length === 0) return
    const prev = companies
    setCompanies((cs) => cs.filter((c) => !selectedIds.has(c.id)))
    setBulkDeleteOpen(false)
    setSelectedIds(new Set())
    try {
      const responses = await Promise.all(ids.map((id) => fetch(`/api/customers/${id}`, { method: "DELETE" })))
      if (responses.some(r => !r.ok)) throw new Error()
      toast.success(`${ids.length} companies deleted`)
    } catch {
      setCompanies(prev)
      toast.error("Some companies could not be deleted")
    }
  }

  const bulkChangeStatus = async (status: string) => {
    const ids = Array.from(selectedIds)
    if (ids.length === 0) return
    const prev = companies
    setCompanies((cs) => cs.map((c) => (selectedIds.has(c.id) ? { ...c, status } : c)))
    try {
      const responses = await Promise.all(ids.map((id) =>
        fetch(`/api/customers/${id}`, {
          method: "PATCH", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        })
      ))
      if (responses.some(r => !r.ok)) throw new Error()
      toast.success(`${ids.length} companies status changed to ${status}`)
    } catch {
      setCompanies(prev)
      toast.error("Failed to update status")
    }
  }

  const exportCsv = (list = filtered) => {
    if (list.length === 0) {
      toast.error("No companies to export")
      return
    }
    const csv = companiesToCSV(list)
    downloadFile(`companies-${new Date().toISOString().slice(0, 10)}.csv`, csv)
    toast.success(`Exported ${list.length} companies to CSV`)
  }

  const handleEdit = (company: Company) => {
    setViewing(null)
    setEditing(company)
  }

  const allSelected = filtered.length > 0 && selectedIds.size === filtered.length

  const checkboxColumn: Column<Company> = {
    key: "__select",
    header: "",
    width: "36px",
    className: "pr-0",
    cell: (r) => (
      <Checkbox
        checked={selectedIds.has(r.id)}
        onCheckedChange={(v) => {
          setSelectedIds((s) => {
            const n = new Set(s)
            if (v) n.add(r.id); else n.delete(r.id)
            return n
          })
        }}
        onClick={(e) => e.stopPropagation()}
        aria-label={`Select ${r.name}`}
      />
    ),
  }

  const columns: Column<Company>[] = [
    checkboxColumn,
    {
      key: "name", header: "Company", sortable: true, sortValue: (r) => r.name,
      cell: (r) => (
        <div className="flex items-center gap-2.5 min-w-0">
          <Avatar className="h-9 w-9 shrink-0 rounded-md">
            <AvatarFallback className={cn("text-xs font-semibold rounded-md", colorFromString(r.name))}>
              {initials(r.name)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="text-sm font-medium truncate">{r.name}</p>
            {r.website ? (
              <a
                href={r.website.startsWith("http") ? r.website : `https://${r.website}`}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="text-xs text-muted-foreground hover:text-primary truncate flex items-center gap-0.5"
              >
                <Globe className="h-2.5 w-2.5" /> {r.website.replace(/^https?:\/\//, "")}
              </a>
            ) : (
              <p className="text-xs text-muted-foreground truncate">No website</p>
            )}
          </div>
        </div>
      ),
    },
    {
      key: "industry", header: "Industry", sortable: true, sortValue: (r) => r.industry || "",
      cell: (r) => r.industry ? <Badge variant="outline" className="text-[10px] gap-1"><Layers className="h-2.5 w-2.5" />{r.industry}</Badge> : <span className="text-xs text-muted-foreground">—</span>,
    },
    {
      key: "employees", header: "Employees", sortable: true, sortValue: (r) => r.employees || 0,
      cell: (r) => <span className="text-sm tabular-nums">{r.employees ? formatNumber(r.employees) : "—"}</span>,
    },
    {
      key: "annualRevenue", header: "Annual Revenue", sortable: true, sortValue: (r) => r.annualRevenue || 0,
      cell: (r) => (
        <span className="text-sm font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
          {r.annualRevenue ? formatCurrency(r.annualRevenue, "INR", true) : "—"}
        </span>
      ),
    },
    {
      key: "country", header: "Location", sortable: true, sortValue: (r) => r.country || "",
      cell: (r) => (
        <span className="text-xs text-muted-foreground flex items-center gap-1">
          <MapPin className="h-3 w-3" />
          {[r.city, r.country].filter(Boolean).join(", ") || "—"}
        </span>
      ),
    },
    {
      key: "status", header: "Status", sortable: true, sortValue: (r) => r.status,
      cell: (r) => <StatusBadge tone={companyStatusTone(r.status)} size="sm" dot>{r.status}</StatusBadge>,
    },
    {
      key: "segment", header: "Segment", sortable: true, sortValue: (r) => r.segment || "",
      cell: (r) => r.segment ? <StatusBadge tone={segmentTone(r.segment)} size="sm">{r.segment}</StatusBadge> : <span className="text-xs text-muted-foreground">—</span>,
    },
  ]

  return (
    <ModuleContainer>
      <PageHeader
        title="Companies"
        description="Manage your company accounts and key metrics"
        icon={Building2}
        actions={
          <>
            <Button size="sm" variant="outline" onClick={() => exportCsv()} disabled={companies.length === 0} className="gap-1.5">
              <Download className="h-4 w-4" /> Export
            </Button>
            <Button size="sm" className="gradient-brand text-white shadow-brand gap-1.5" onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" /> New Company
            </Button>
          </>
        }
      />

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="Total Companies" value={totalCompanies} icon={Building2} subtitle={`${industries.length} industries`} gradient="brand" delay={0} />
        <StatCard title="Industries" value={industries.length} icon={Briefcase} subtitle="Diverse portfolio" gradient="violet" delay={0.05} />
        <StatCard title="Total Employees" value={formatNumber(totalEmployees, true)} icon={Users} subtitle="Across all companies" gradient="teal" delay={0.1} />
        <StatCard title="Total Revenue" value={formatCurrency(totalRevenue, "INR", true)} icon={IndianRupee} change={8.6} changeLabel="vs last qtr" gradient="amber" delay={0.15} />
      </div>

      {/* Bulk action bar */}
      <AnimatePresence>
        {selectedIds.size > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="flex flex-wrap items-center gap-2 rounded-xl border border-primary/30 bg-primary/5 px-3 py-2 my-2 animate-in fade-in zoom-in-95"
          >
            <span className="text-sm font-medium">
              {selectedIds.size} selected
            </span>
            <div className="h-4 w-px bg-border mx-1" />
            <Button
              variant="ghost" size="sm" className="h-8 text-xs"
              onClick={() => allSelected ? setSelectedIds(new Set()) : setSelectedIds(new Set(filtered.map((c) => c.id)))}
            >
              {allSelected ? "Clear selection" : "Select all"}
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="h-8 text-xs gap-1.5">
                  <ExternalLink className="h-3.5 w-3.5" /> Change status
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                {STATUSES.map((s) => (
                  <DropdownMenuItem key={s} onClick={() => bulkChangeStatus(s)}>
                    <StatusBadge tone={companyStatusTone(s)} size="sm" dot>{s}</StatusBadge>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <Button
              variant="ghost" size="sm" className="h-8 text-xs gap-1.5"
              onClick={() => exportCsv(filtered.filter((c) => selectedIds.has(c.id)))}
            >
              <Download className="h-3.5 w-3.5" /> Export selected
            </Button>
            {selectedIds.size === 2 && (
              <Button
                variant="ghost" size="sm" className="h-8 text-xs gap-1.5 text-primary hover:bg-primary/10"
                onClick={() => setMergeOpen(true)}
              >
                <Sparkles className="h-3.5 w-3.5" /> Merge selected
              </Button>
            )}
            <div className="flex-1" />
            <Button
              variant="ghost" size="sm" className="h-8 text-xs gap-1.5 text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/30"
              onClick={() => setBulkDeleteOpen(true)}
            >
              <Trash2 className="h-3.5 w-3.5" /> Delete selected
            </Button>
            <Button
              variant="ghost" size="icon" className="h-8 w-8"
              onClick={() => setSelectedIds(new Set())}
              aria-label="Clear selection"
            >
              <X className="h-4 w-4" />
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Table */}
        <div className="lg:col-span-2">
          {loading ? (
            <Card>
              <CardContent className="p-3 space-y-2">
                {Array.from({ length: 8 }).map((_, i) => (
                  <Skeleton key={i} className="h-10 w-full rounded-md" />
                ))}
              </CardContent>
            </Card>
          ) : (
            <DataTable
              columns={columns}
              data={filtered}
              searchKeys={["name", "industry", "country", "city"]}
              searchPlaceholder="Search companies…"
              pageSize={10}
              loading={loading}
              emptyTitle="No companies found"
              emptyDescription="Create a new company or adjust your filters."
              toolbar={
                <Select value={industryFilter} onValueChange={(v) => { setIndustryFilter(v); setSelectedIds(new Set()); }}>
                  <SelectTrigger className="h-9 w-[160px]"><SelectValue placeholder="Industry" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="All">All Industries</SelectItem>
                    {INDUSTRIES.map((i) => <SelectItem key={i} value={i}>{i}</SelectItem>)}
                  </SelectContent>
                </Select>
              }
              rowActions={(company) => (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-7 w-7"><MoreHorizontal className="h-4 w-4" /></Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-44">
                    <DropdownMenuItem onClick={() => setViewing(company)}>
                      <Eye className="h-3.5 w-3.5 mr-2" /> View details
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setEditing(company)}>
                      <Pencil className="h-3.5 w-3.5 mr-2" /> Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => company.website && window.open(company.website.startsWith("http") ? company.website : `https://${company.website}`, "_blank")} disabled={!company.website}>
                      <Globe className="h-3.5 w-3.5 mr-2" /> Visit website
                    </DropdownMenuItem>
                    {company.email && (
                      <DropdownMenuItem onClick={() => window.location.href = `mailto:${company.email}`}>
                        <Mail className="h-3.5 w-3.5 mr-2" /> Email
                      </DropdownMenuItem>
                    )}
                    {company.phone && (
                      <DropdownMenuItem onClick={() => window.location.href = `tel:${company.phone}`}>
                        <Phone className="h-3.5 w-3.5 mr-2" /> Call
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="text-rose-600" onClick={() => deleteCompany(company.id)}>
                      <Trash2 className="h-3.5 w-3.5 mr-2" /> Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            />
          )}
        </div>

        {/* Industry distribution */}
        <Card className="h-fit">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Layers className="h-4 w-4 text-primary" />
              Industry Distribution
            </CardTitle>
            <CardDescription className="text-xs">Companies by industry sector</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-48 w-full rounded-lg" />
            ) : industryData.length === 0 ? (
              <EmptyState icon={Building2} title="No data" description="Add companies to see industry breakdown" />
            ) : (
              <>
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie
                      data={industryData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={72}
                      paddingAngle={2}
                      stroke="none"
                    >
                      {industryData.map((_, i) => (
                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.9 0 0)", fontSize: 12 }}
                      formatter={(v: number, n: string) => [`${v} ${v === 1 ? "company" : "companies"}`, n]}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="mt-3 space-y-1.5 max-h-44 overflow-y-auto pr-1 scrollbar-thin">
                  {industryData.map((d, i) => {
                    const pct = totalCompanies > 0 ? Math.round((d.value / totalCompanies) * 100) : 0
                    return (
                      <div key={d.name} className="flex items-center gap-2 text-xs">
                        <span className="h-2.5 w-2.5 rounded-sm shrink-0" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                        <span className="text-muted-foreground truncate flex-1">{d.name}</span>
                        <span className="font-medium tabular-nums">{d.value}</span>
                        <span className="text-muted-foreground tabular-nums w-8 text-right">{pct}%</span>
                      </div>
                    )
                  })}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Create dialog */}
      <CompanyFormDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSaved={load}
        company={null}
      />

      {/* Edit dialog */}
      <CompanyFormDialog
        open={!!editing}
        onOpenChange={(o) => !o && setEditing(null)}
        onSaved={load}
        company={editing}
      />

      {/* View details dialog */}
      <ViewCompanyDialog
        company={viewing}
        onOpenChange={(o) => !o && setViewing(null)}
        onEdit={handleEdit}
        onDelete={(id) => { setViewing(null); deleteCompany(id) }}
        onNewContact={() => { setViewing(null); setRoute("contacts") }}
        onNewDeal={() => { setViewing(null); setRoute("opportunities") }}
      />

      {/* Bulk delete confirmation */}
      <AlertDialog open={bulkDeleteOpen} onOpenChange={setBulkDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {selectedIds.size} companies?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the selected companies and all their associated contacts, deals, invoices, and activities. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-rose-600 hover:bg-rose-700 text-white"
              onClick={bulkDelete}
            >
              <Trash2 className="h-4 w-4 mr-2" /> Delete {selectedIds.size} companies
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {mergeOpen && (
        <MergeCompaniesDialog
          open={mergeOpen}
          onOpenChange={setMergeOpen}
          companyA={companies.find((c) => c.id === Array.from(selectedIds)[0])!}
          companyB={companies.find((c) => c.id === Array.from(selectedIds)[1])!}
          onMerged={() => {
            setSelectedIds(new Set())
            load()
          }}
        />
      )}
    </ModuleContainer>
  )
}

// ============================================================
// Company Form Dialog (Create + Edit, shared form)
// ============================================================
function CompanyFormDialog({
  open, onOpenChange, onSaved, company,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  onSaved: () => void
  company: Company | null
}) {
  const isEdit = !!company
  const [saving, setSaving] = React.useState(false)
  const [form, setForm] = React.useState<CompanyFormState>(EMPTY_FORM)

  // Sync form with company whenever dialog opens / company changes
  React.useEffect(() => {
    if (open) {
      setForm(company ? companyToForm(company) : EMPTY_FORM)
    }
  }, [open, company])

  const submit = async () => {
    if (!form.name.trim()) {
      toast.error("Company name is required")
      return
    }
    setSaving(true)
    const payload = {
      name: form.name.trim(),
      type: "Company",
      email: form.email || null,
      phone: form.phone || null,
      website: form.website || null,
      industry: form.industry || null,
      employees: form.employees ? Number(form.employees) : null,
      annualRevenue: form.annualRevenue ? Number(form.annualRevenue) : null,
      gstNumber: form.gstNumber || null,
      billingAddress: form.billingAddress || null,
      country: form.country || null,
      city: form.city || null,
      status: form.status,
      segment: form.segment,
      tags: form.tags || null,
      notes: form.notes || null,
      healthScore: Number(form.healthScore) || 0,
      lifetimeValue: Number(form.lifetimeValue) || 0,
      ownerId: isEdit && company?.ownerId ? company.ownerId : OWNERS[Math.floor(Math.random() * OWNERS.length)],
    }
    try {
      const res = isEdit && company
        ? await fetch(`/api/customers/${company.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          })
        : await fetch("/api/customers", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          })
      if (!res.ok) throw new Error()
      toast.success(isEdit ? "Company updated successfully" : "Company created successfully")
      onOpenChange(false)
      onSaved()
    } catch {
      toast.error(isEdit ? "Failed to update company" : "Failed to create company")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {isEdit ? <Pencil className="h-4 w-4 text-primary" /> : <Plus className="h-4 w-4 text-primary" />}
            {isEdit ? "Edit Company" : "Create New Company"}
          </DialogTitle>
          <DialogDescription>
            {isEdit ? "Update company information" : "Add a new company account to your CRM"}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 py-2">
          <div className="space-y-1.5">
            <Label className="text-xs">Company Name *</Label>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Acme Corporation" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Industry</Label>
              <Select value={form.industry} onValueChange={(v) => setForm({ ...form, industry: v })}>
                <SelectTrigger><SelectValue placeholder="Select industry" /></SelectTrigger>
                <SelectContent>
                  {INDUSTRIES.map((i) => <SelectItem key={i} value={i}>{i}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Segment</Label>
              <Select value={form.segment} onValueChange={(v) => setForm({ ...form, segment: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{SEGMENTS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label className="text-xs">Email</Label><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="info@acme.com" /></div>
            <div className="space-y-1.5"><Label className="text-xs">Phone</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91 98765 43210" /></div>
          </div>
          <div className="space-y-1.5"><Label className="text-xs">Website</Label><Input value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} placeholder="acme.com" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label className="text-xs">Employees</Label><Input type="number" value={form.employees} onChange={(e) => setForm({ ...form, employees: e.target.value })} placeholder="250" /></div>
            <div className="space-y-1.5"><Label className="text-xs">Annual Revenue (₹)</Label><Input type="number" value={form.annualRevenue} onChange={(e) => setForm({ ...form, annualRevenue: e.target.value })} placeholder="5000000" /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Status</Label>
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5"><Label className="text-xs">GST Number</Label><Input value={form.gstNumber} onChange={(e) => setForm({ ...form, gstNumber: e.target.value })} placeholder="29ABCDE1234F1Z5" /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label className="text-xs">Country</Label><Input value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} placeholder="India" /></div>
            <div className="space-y-1.5"><Label className="text-xs">City</Label><Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="Mumbai" /></div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Billing Address</Label>
            <Textarea value={form.billingAddress} onChange={(e) => setForm({ ...form, billingAddress: e.target.value })} placeholder="456 Link Road, Andheri West, Mumbai, 400053" rows={2} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label className="text-xs">Health Score (0-100)</Label><Input type="number" min={0} max={100} value={form.healthScore} onChange={(e) => setForm({ ...form, healthScore: e.target.value })} placeholder="75" /></div>
            <div className="space-y-1.5"><Label className="text-xs">Lifetime Value (₹)</Label><Input type="number" min={0} value={form.lifetimeValue} onChange={(e) => setForm({ ...form, lifetimeValue: e.target.value })} placeholder="50000" /></div>
          </div>
          <div className="space-y-1.5"><Label className="text-xs">Tags (comma-separated)</Label><Input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="VIP, Strategic" /></div>
          <div className="space-y-1.5"><Label className="text-xs">Notes</Label><Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Notes about this company…" rows={2} /></div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={submit} disabled={saving} className="gradient-brand text-white">
            {saving ? (isEdit ? "Saving…" : "Creating…") : (isEdit ? "Save Changes" : "Create Company")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ============================================================
// View Company Details Dialog (360° view)
// ============================================================
function ViewCompanyDialog({
  company, onOpenChange, onEdit, onDelete, onNewContact, onNewDeal,
}: {
  company: Company | null
  onOpenChange: (o: boolean) => void
  onEdit: (c: Company) => void
  onDelete: (id: string) => void
  onNewContact: () => void
  onNewDeal: () => void
}) {
  const [contacts, setContacts] = React.useState<ContactLite[]>([])
  const [deals, setDeals] = React.useState<DealLite[]>([])
  const [loadingRelated, setLoadingRelated] = React.useState(false)

  // Fetch related contacts + deals when company changes
  React.useEffect(() => {
    if (!company) { setContacts([]); setDeals([]); return }
    let cancelled = false
    setLoadingRelated(true)
    Promise.all([
      fetch(`/api/contacts?customerId=${company.id}`).then((r) => r.ok ? r.json() : []).catch(() => []),
      fetch(`/api/opportunities?customerId=${company.id}`).then((r) => r.ok ? r.json() : []).catch(() => []),
    ])
      .then(([companyContacts, companyDeals]) => {
        if (cancelled) return
        setContacts(companyContacts as ContactLite[])
        setDeals(companyDeals as DealLite[])
      })
      .catch(() => {
        if (!cancelled) { setContacts([]); setDeals([]) }
      })
      .finally(() => { if (!cancelled) setLoadingRelated(false) })
    return () => { cancelled = true }
  }, [company])

  if (!company) return null

  const tags = company.tags ? company.tags.split(",").map((t) => t.trim()).filter(Boolean) : []
  const dealsTotal = deals.reduce((s, d) => s + d.value, 0)
  const openDeals = deals.filter((d) => !d.stage.toLowerCase().includes("closed"))

  return (
    <Dialog open={!!company} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[92vh] overflow-hidden flex flex-col p-0">
        <DialogHeader className="sr-only">
          <DialogTitle>{company.name}</DialogTitle>
          <DialogDescription>Company 360° profile</DialogDescription>
        </DialogHeader>

        {/* Hero header */}
        <div className="relative overflow-hidden gradient-brand p-5 text-white shrink-0">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.25),transparent_55%)]" />
          <div className="absolute -right-6 -top-6 h-28 w-28 rounded-full bg-amber-400/20 blur-2xl" />
          <div className="relative flex items-start gap-4">
            <Avatar className="h-16 w-16 border-2 border-white/30 shrink-0 rounded-xl">
              <AvatarFallback className="bg-white/20 text-white text-lg font-bold backdrop-blur-sm rounded-xl">
                {initials(company.name)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h2 className="text-lg font-bold truncate">{company.name}</h2>
                <Building2 className="h-4 w-4 text-white/80 shrink-0" />
              </div>
              <p className="text-sm text-white/80 truncate">
                {company.industry || "Industry not specified"}
                {company.segment ? ` · ${company.segment}` : ""}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-medium backdrop-blur-sm">
                  <span className={cn("h-1.5 w-1.5 rounded-full", statusDot(company.status))} />
                  {company.status}
                </span>
                {company.website && (
                  <a
                    href={company.website.startsWith("http") ? company.website : `https://${company.website}`}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-medium backdrop-blur-sm hover:bg-white/25 transition-colors"
                  >
                    <Globe className="h-2.5 w-2.5" /> Website
                  </a>
                )}
                <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-medium backdrop-blur-sm">
                  <Briefcase className="h-2.5 w-2.5" /> 360° Profile
                </span>
              </div>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="text-white/80 hover:text-white h-8 w-8 flex items-center justify-center rounded-md hover:bg-white/10" aria-label="Actions">
                  <MoreHorizontal className="h-4 w-4" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuItem onClick={() => onEdit(company)}>
                  <Pencil className="h-3.5 w-3.5 mr-2" /> Edit
                </DropdownMenuItem>
                <DropdownMenuItem onClick={onNewContact}>
                  <UserPlus className="h-3.5 w-3.5 mr-2" /> New Contact
                </DropdownMenuItem>
                <DropdownMenuItem onClick={onNewDeal}>
                  <Target className="h-3.5 w-3.5 mr-2" /> New Deal
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-rose-600" onClick={() => onDelete(company.id)}>
                  <Trash2 className="h-3.5 w-3.5 mr-2" /> Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Quick metrics */}
          <div className="relative mt-5 grid grid-cols-3 sm:grid-cols-6 gap-2">
            <HeroMetric label="LTV" value={formatCurrency(company.lifetimeValue, "INR", true)} />
            <HeroMetric label="Health" value={`${company.healthScore}/100`} />
            <HeroMetric label="Revenue" value={company.annualRevenue ? formatCurrency(company.annualRevenue, "INR", true) : "—"} />
            <HeroMetric label="Employees" value={company.employees ? formatNumber(company.employees, true) : "—"} />
            <HeroMetric label="Contacts" value={String(contacts.length)} />
            <HeroMetric label="Deals" value={String(deals.length)} />
          </div>
        </div>

        {/* Scrollable body */}
        <ScrollArea className="flex-1">
          <div className="space-y-4 p-5">
            {/* Action buttons */}
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <Button size="sm" variant="outline" className="gap-1.5" onClick={() => onEdit(company)}>
                <Pencil className="h-3.5 w-3.5" /> Edit
              </Button>
              <Button size="sm" variant="outline" className="gap-1.5" onClick={onNewContact}>
                <UserPlus className="h-3.5 w-3.5" /> New Contact
              </Button>
              <Button size="sm" variant="outline" className="gap-1.5" onClick={onNewDeal}>
                <Target className="h-3.5 w-3.5" /> New Deal
              </Button>
              <Button size="sm" variant="outline" className="gap-1.5 text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/30" onClick={() => onDelete(company.id)}>
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </Button>
            </div>

            {/* Quick contact actions */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {company.email && (
                <a href={`mailto:${company.email}`} className="inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-card px-3 py-1 hover:bg-muted/50 transition-colors">
                  <Mail className="h-3 w-3 text-primary" /> {company.email}
                </a>
              )}
              {company.phone && (
                <a href={`tel:${company.phone}`} className="inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-card px-3 py-1 hover:bg-muted/50 transition-colors">
                  <Phone className="h-3 w-3 text-primary" /> {company.phone}
                </a>
              )}
              {company.gstNumber && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-card px-3 py-1">
                  <FileText className="h-3 w-3 text-muted-foreground" /> GST: {company.gstNumber}
                </span>
              )}
              <span className="ml-auto text-[10px] text-muted-foreground">
                Added {formatRelative(company.createdAt)}
              </span>
            </div>

            {/* Company details grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Overview */}
              <Card className="p-3 space-y-2.5">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Overview</p>
                <InfoRow icon={Layers} label="Industry" value={company.industry} />
                <InfoRow icon={Briefcase} label="Segment" value={company.segment} />
                <InfoRow icon={Users} label="Employees" value={company.employees ? formatNumber(company.employees) : null} />
                <InfoRow icon={IndianRupee} label="Annual Revenue" value={company.annualRevenue ? formatCurrency(company.annualRevenue, "INR", false) : null} />
                <InfoRow icon={Award} label="Lifetime Value" value={formatCurrency(company.lifetimeValue, "INR", false)} />
              </Card>

              {/* Location & GST */}
              <Card className="p-3 space-y-2.5">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Location & Tax</p>
                <InfoRow icon={MapPin} label="Location" value={[company.city, company.country].filter(Boolean).join(", ") || null} />
                <InfoRow icon={FileText} label="GST Number" value={company.gstNumber} />
                <InfoRow icon={Building2} label="Billing Address" value={company.billingAddress} />
                <InfoRow icon={Globe} label="Website" value={company.website} href={company.website ? (company.website.startsWith("http") ? company.website : `https://${company.website}`) : undefined} />
                <InfoRow icon={UserPlus} label="Owner" value={company.ownerId || "Unassigned"} />
              </Card>
            </div>

            {/* Health score card */}
            <Card className="p-3">
              <div className="flex items-center justify-between mb-1.5">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-1.5">
                  <HeartPulse className="h-3 w-3" /> Health Score
                </p>
                <StatusBadge tone={healthTone(company.healthScore)} size="sm">{company.healthScore}/100</StatusBadge>
              </div>
              <Progress value={company.healthScore} className="h-2" />
            </Card>

            {/* Tags */}
            {tags.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-medium text-muted-foreground mr-1">Tags:</span>
                {tags.map((t) => (
                  <Badge key={t} variant="secondary" className="text-[10px]">{t}</Badge>
                ))}
              </div>
            )}

            {/* Related contacts */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-1.5">
                  <Users className="h-3 w-3" /> Related Contacts
                  <Badge variant="secondary" className="text-[9px] h-4 px-1.5 ml-1">{contacts.length}</Badge>
                </p>
                <Button size="sm" variant="ghost" className="h-7 text-xs gap-1" onClick={onNewContact}>
                  <UserPlus className="h-3 w-3" /> Add
                </Button>
              </div>
              {loadingRelated ? (
                <div className="space-y-2">
                  {Array.from({ length: 2 }).map((_, i) => <Skeleton key={i} className="h-12 rounded-lg" />)}
                </div>
              ) : contacts.length === 0 ? (
                <Card className="p-4 text-center text-xs text-muted-foreground">
                  No contacts linked to this company yet.
                </Card>
              ) : (
                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1 scrollbar-thin">
                  {contacts.map((c) => (
                    <div key={c.id} className="flex items-center gap-2.5 rounded-lg border border-border/60 bg-card p-2 hover:bg-muted/40 transition-colors">
                      <Avatar className="h-7 w-7 shrink-0">
                        <AvatarFallback className={cn("text-[10px] font-semibold", colorFromString(`${c.firstName} ${c.lastName}`))}>
                          {initials(`${c.firstName} ${c.lastName}`)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium truncate flex items-center gap-1">
                          {c.firstName} {c.lastName}
                          {c.isPrimary && <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400" />}
                        </p>
                        <p className="text-[10px] text-muted-foreground truncate">
                          {c.title || "—"}{c.department ? ` · ${c.department}` : ""}
                        </p>
                      </div>
                      {c.email && (
                        <a href={`mailto:${c.email}`} onClick={(e) => e.stopPropagation()} className="text-muted-foreground hover:text-primary" aria-label="Email">
                          <Mail className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Related deals */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-1.5">
                  <Target className="h-3 w-3" /> Related Deals
                  <Badge variant="secondary" className="text-[9px] h-4 px-1.5 ml-1">{deals.length}</Badge>
                </p>
                <Button size="sm" variant="ghost" className="h-7 text-xs gap-1" onClick={onNewDeal}>
                  <Plus className="h-3 w-3" /> Add
                </Button>
              </div>
              {loadingRelated ? (
                <div className="space-y-2">
                  {Array.from({ length: 2 }).map((_, i) => <Skeleton key={i} className="h-12 rounded-lg" />)}
                </div>
              ) : deals.length === 0 ? (
                <Card className="p-4 text-center text-xs text-muted-foreground">
                  No deals linked to this company yet.
                </Card>
              ) : (
                <>
                  <div className="mb-2 grid grid-cols-3 gap-2">
                    <div className="rounded-lg border border-border/60 p-2 text-center">
                      <p className="text-[10px] uppercase text-muted-foreground">Pipeline</p>
                      <p className="text-sm font-bold tabular-nums">{formatCurrency(dealsTotal, "INR", true)}</p>
                    </div>
                    <div className="rounded-lg border border-border/60 p-2 text-center">
                      <p className="text-[10px] uppercase text-muted-foreground">Open</p>
                      <p className="text-sm font-bold tabular-nums">{openDeals.length}</p>
                    </div>
                    <div className="rounded-lg border border-border/60 p-2 text-center">
                      <p className="text-[10px] uppercase text-muted-foreground">Total</p>
                      <p className="text-sm font-bold tabular-nums">{deals.length}</p>
                    </div>
                  </div>
                  <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1 scrollbar-thin">
                    {deals.map((d) => (
                      <div key={d.id} className="flex items-center gap-2 rounded-lg border border-border/60 bg-card p-2 hover:bg-muted/40 transition-colors">
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-medium truncate">{d.title}</p>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <StatusBadge tone={dealStageTone(d.stage)} size="sm" dot>{d.stage}</StatusBadge>
                            <span className="text-[10px] text-muted-foreground">{d.type}</span>
                            {d.expectedClose && (
                              <span className="text-[10px] text-muted-foreground">· {formatDate(d.expectedClose, "MMM d")}</span>
                            )}
                          </div>
                        </div>
                        <span className="text-xs font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                          {formatCurrency(d.value, "INR", true)}
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Notes */}
            {company.notes && (
              <Card className="p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1.5">Notes</p>
                <p className="text-sm text-foreground/90 whitespace-pre-wrap leading-relaxed">{company.notes}</p>
              </Card>
            )}

            {/* Meta */}
            <div className="flex items-center justify-between border-t border-border/60 pt-2 text-[10px] text-muted-foreground">
              <span>Created {formatDate(company.createdAt, "MMM d, yyyy")}</span>
              <span>Owner: {company.ownerId || "Unassigned"}</span>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}

function HeroMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-white/15 backdrop-blur-sm p-2.5">
      <p className="text-[10px] uppercase tracking-wide text-white/70">{label}</p>
      <p className="text-sm font-bold truncate">{value}</p>
    </div>
  )
}

function InfoRow({
  icon: Icon, label, value, href,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  value: string | null | undefined
  href?: string
}) {
  const content = (
    <div className="flex items-start gap-2">
      <Icon className="h-3.5 w-3.5 mt-0.5 text-muted-foreground shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</p>
        <p className="text-sm truncate">{value || "—"}</p>
      </div>
      {href && value && <ExternalLink className="h-3 w-3 text-muted-foreground shrink-0" />}
    </div>
  )
  if (href && value) {
    return <a href={href} target="_blank" rel="noreferrer">{content}</a>
  }
  return content
}

// ============================================================
// Merge Companies Dialog (Side-by-side comparison & merge)
// ============================================================
function MergeCompaniesDialog({
  open, onOpenChange, companyA, companyB, onMerged,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  companyA: Company
  companyB: Company
  onMerged: () => void
}) {
  const [primaryId, setPrimaryId] = React.useState<string>(companyA.id)
  const [merging, setMerging] = React.useState(false)

  // Combined state of fields to keep
  const [fields, setFields] = React.useState<Record<string, any>>({
    name: companyA.name || "",
    type: "Company",
    email: companyA.email || "",
    phone: companyA.phone || "",
    website: companyA.website || "",
    industry: companyA.industry || "",
    employees: companyA.employees || 0,
    annualRevenue: companyA.annualRevenue || 0,
    segment: companyA.segment || "SMB",
    status: companyA.status || "Active",
    healthScore: companyA.healthScore || 75,
    lifetimeValue: companyA.lifetimeValue || 0,
    billingAddress: companyA.billingAddress || "",
    shippingAddress: companyA.shippingAddress || "",
    gstNumber: companyA.gstNumber || "",
    notes: companyA.notes || "",
    tags: companyA.tags || "",
    ownerId: companyA.ownerId || OWNERS[0],
  })

  React.useEffect(() => {
    if (open) {
      setPrimaryId(companyA.id)
      setFields({
        name: companyA.name || "",
        type: "Company",
        email: companyA.email || "",
        phone: companyA.phone || "",
        website: companyA.website || "",
        industry: companyA.industry || "",
        employees: companyA.employees || 0,
        annualRevenue: companyA.annualRevenue || 0,
        segment: companyA.segment || "SMB",
        status: companyA.status || "Active",
        healthScore: companyA.healthScore || 75,
        lifetimeValue: companyA.lifetimeValue || 0,
        billingAddress: companyA.billingAddress || "",
        shippingAddress: companyA.shippingAddress || "",
        gstNumber: companyA.gstNumber || "",
        notes: companyA.notes || "",
        tags: companyA.tags || "",
        ownerId: companyA.ownerId || OWNERS[0],
      })
    }
  }, [open, companyA, companyB])

  const duplicateId = primaryId === companyA.id ? companyB.id : companyA.id

  const selectFieldSource = (key: string, value: any) => {
    setFields((prev) => ({ ...prev, [key]: value }))
  }

  const handleMerge = async () => {
    setMerging(true)
    try {
      const res = await fetch("/api/customers/merge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          primaryId,
          duplicateId,
          fields,
        }),
      })
      if (!res.ok) throw new Error()
      toast.success("Companies merged successfully")
      onOpenChange(false)
      onMerged()
    } catch {
      toast.error("Failed to merge companies")
    } finally {
      setMerging(false)
    }
  }

  const renderCompareRow = (label: string, fieldKey: string) => {
    const valA = (companyA as any)[fieldKey] || ""
    const valB = (companyB as any)[fieldKey] || ""

    return (
      <div className="grid grid-cols-3 gap-3 items-center border-b border-border/40 py-2 text-xs">
        <span className="font-semibold text-muted-foreground">{label}</span>
        <button
          type="button"
          onClick={() => selectFieldSource(fieldKey, valA)}
          className={cn(
            "p-2 rounded text-left border transition-colors truncate",
            fields[fieldKey] === valA
              ? "border-primary bg-primary/5 font-medium text-primary"
              : "border-border/60 hover:bg-muted/50"
          )}
        >
          {String(valA) || <span className="italic text-muted-foreground/50">empty</span>}
        </button>
        <button
          type="button"
          onClick={() => selectFieldSource(fieldKey, valB)}
          className={cn(
            "p-2 rounded text-left border transition-colors truncate",
            fields[fieldKey] === valB
              ? "border-primary bg-primary/5 font-medium text-primary"
              : "border-border/60 hover:bg-muted/50"
          )}
        >
          {String(valB) || <span className="italic text-muted-foreground/50">empty</span>}
        </button>
      </div>
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] flex flex-col p-0 overflow-hidden">
        <DialogHeader className="p-5 pb-2 shrink-0">
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" /> Merge Duplicate Companies
          </DialogTitle>
          <DialogDescription>
            Select the primary company account to keep. The other company will be merged and deleted. All associated contacts, deals, tasks, activities, quotations, and orders will be moved to the primary account.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="flex-1 px-5 py-2">
          <div className="space-y-4">
            {/* Primary selection */}
            <div className="grid grid-cols-3 gap-3 items-center bg-muted/40 p-3 rounded-lg border">
              <span className="text-xs font-semibold text-muted-foreground">Select Primary Record</span>
              <button
                type="button"
                onClick={() => {
                  setPrimaryId(companyA.id)
                  setFields({
                    name: companyA.name || "",
                    type: "Company",
                    email: companyA.email || "",
                    phone: companyA.phone || "",
                    website: companyA.website || "",
                    industry: companyA.industry || "",
                    employees: companyA.employees || 0,
                    annualRevenue: companyA.annualRevenue || 0,
                    segment: companyA.segment || "SMB",
                    status: companyA.status || "Active",
                    healthScore: companyA.healthScore || 75,
                    lifetimeValue: companyA.lifetimeValue || 0,
                    billingAddress: companyA.billingAddress || "",
                    shippingAddress: companyA.shippingAddress || "",
                    gstNumber: companyA.gstNumber || "",
                    notes: companyA.notes || "",
                    tags: companyA.tags || "",
                    ownerId: companyA.ownerId || OWNERS[0],
                  })
                }}
                className={cn(
                  "p-2.5 rounded text-left border flex flex-col gap-0.5 min-w-0 transition-colors",
                  primaryId === companyA.id
                    ? "border-primary bg-primary/10 font-semibold text-primary"
                    : "border-border bg-background hover:bg-muted/50"
                )}
              >
                <span className="text-xs truncate font-medium">{companyA.name}</span>
                <span className="text-[10px] text-muted-foreground truncate">{companyA.website || "No Website"}</span>
                <span className="text-[9px] mt-1 text-primary-500 font-bold uppercase">Record A (Keep)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPrimaryId(companyB.id)
                  setFields({
                    name: companyB.name || "",
                    type: "Company",
                    email: companyB.email || "",
                    phone: companyB.phone || "",
                    website: companyB.website || "",
                    industry: companyB.industry || "",
                    employees: companyB.employees || 0,
                    annualRevenue: companyB.annualRevenue || 0,
                    segment: companyB.segment || "SMB",
                    status: companyB.status || "Active",
                    healthScore: companyB.healthScore || 75,
                    lifetimeValue: companyB.lifetimeValue || 0,
                    billingAddress: companyB.billingAddress || "",
                    shippingAddress: companyB.shippingAddress || "",
                    gstNumber: companyB.gstNumber || "",
                    notes: companyB.notes || "",
                    tags: companyB.tags || "",
                    ownerId: companyB.ownerId || OWNERS[0],
                  })
                }}
                className={cn(
                  "p-2.5 rounded text-left border flex flex-col gap-0.5 min-w-0 transition-colors",
                  primaryId === companyB.id
                    ? "border-primary bg-primary/10 font-semibold text-primary"
                    : "border-border bg-background hover:bg-muted/50"
                )}
              >
                <span className="text-xs truncate font-medium">{companyB.name}</span>
                <span className="text-[10px] text-muted-foreground truncate">{companyB.website || "No Website"}</span>
                <span className="text-[9px] mt-1 text-primary-500 font-bold uppercase">Record B (Keep)</span>
              </button>
            </div>

            {/* Field comparison table */}
            <div className="space-y-1 rounded-lg border border-border/60 bg-card p-3">
              <div className="grid grid-cols-3 gap-3 text-[10px] uppercase font-bold text-muted-foreground border-b pb-2 mb-2">
                <span>Field</span>
                <span>Values from Record A</span>
                <span>Values from Record B</span>
              </div>
              {renderCompareRow("Company Name", "name")}
              {renderCompareRow("Email", "email")}
              {renderCompareRow("Phone", "phone")}
              {renderCompareRow("Website", "website")}
              {renderCompareRow("Industry", "industry")}
              {renderCompareRow("Employees", "employees")}
              {renderCompareRow("Annual Revenue", "annualRevenue")}
              {renderCompareRow("Segment", "segment")}
              {renderCompareRow("Status", "status")}
              {renderCompareRow("Health Score", "healthScore")}
              {renderCompareRow("Lifetime Value", "lifetimeValue")}
              {renderCompareRow("GST Number", "gstNumber")}
              {renderCompareRow("Billing Address", "billingAddress")}
              {renderCompareRow("Shipping Address", "shippingAddress")}
              {renderCompareRow("Tags", "tags")}
              {renderCompareRow("Notes", "notes")}
              {renderCompareRow("Owner", "ownerId")}
            </div>
          </div>
        </ScrollArea>

        <DialogFooter className="p-5 pt-3 shrink-0 bg-muted/20 border-t border-border/40">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={merging}>
            Cancel
          </Button>
          <Button onClick={handleMerge} disabled={merging} className="gradient-brand text-white shadow-brand animate-in fade-in">
            {merging ? "Merging…" : "Merge Companies"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

