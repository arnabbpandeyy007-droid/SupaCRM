"use client"

import * as React from "react"
import {
  Building2, Plus, MoreHorizontal, Globe, Users, DollarSign, Trash2,
  Eye, MapPin, Briefcase, Layers,
} from "lucide-react"
import { toast } from "sonner"
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuTrigger, DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { ModuleContainer } from "@/components/crm/module-container"
import { PageHeader } from "@/components/ui/page-header"
import { DataTable, type Column } from "@/components/crm/data-table"
import { StatCard } from "@/components/ui/stat-card"
import { StatusBadge } from "@/components/ui/status-badge"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/ui/empty-state"
import { formatCurrency, formatNumber, initials, colorFromString, type StatusTone } from "@/lib/format"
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
  country: string | null
  city: string | null
  status: string
  segment: string | null
  healthScore: number
  lifetimeValue: number
  ownerId: string | null
  notes: string | null
  createdAt: string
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

// ============================================================
// Main Module
// ============================================================
export function CompaniesModule() {
  const [companies, setCompanies] = React.useState<Company[]>([])
  const [loading, setLoading] = React.useState(true)
  const [createOpen, setCreateOpen] = React.useState(false)
  const [industryFilter, setIndustryFilter] = React.useState("All")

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
      await fetch(`/api/customers/${id}`, { method: "DELETE" })
      toast.success("Company deleted")
    } catch {
      setCompanies(prev)
      toast.error("Failed to delete company")
    }
  }

  const columns: Column<Company>[] = [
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
          {r.annualRevenue ? formatCurrency(r.annualRevenue, "USD", true) : "—"}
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
          <Button size="sm" className="gradient-brand text-white shadow-brand gap-1.5" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" /> New Company
          </Button>
        }
      />

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="Total Companies" value={totalCompanies} icon={Building2} subtitle={`${industries.length} industries`} gradient="brand" delay={0} />
        <StatCard title="Industries" value={industries.length} icon={Briefcase} subtitle="Diverse portfolio" gradient="violet" delay={0.05} />
        <StatCard title="Total Employees" value={formatNumber(totalEmployees, true)} icon={Users} subtitle="Across all companies" gradient="teal" delay={0.1} />
        <StatCard title="Total Revenue" value={formatCurrency(totalRevenue, "USD", true)} icon={DollarSign} change={8.6} changeLabel="vs last qtr" gradient="amber" delay={0.15} />
      </div>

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
                <Select value={industryFilter} onValueChange={setIndustryFilter}>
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
                    <DropdownMenuItem onClick={() => company.website && window.open(company.website.startsWith("http") ? company.website : `https://${company.website}`, "_blank")}>
                      <Eye className="h-3.5 w-3.5 mr-2" /> Visit website
                    </DropdownMenuItem>
                    {company.email && (
                      <DropdownMenuItem onClick={() => window.location.href = `mailto:${company.email}`}>
                        <Briefcase className="h-3.5 w-3.5 mr-2" /> Email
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
                <div className="mt-3 space-y-1.5 max-h-44 overflow-y-auto pr-1">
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
      <CreateCompanyDialog open={createOpen} onOpenChange={setCreateOpen} onCreated={load} />
    </ModuleContainer>
  )
}

// ============================================================
// Create Company Dialog
// ============================================================
function CreateCompanyDialog({
  open, onOpenChange, onCreated,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  onCreated: () => void
}) {
  const [saving, setSaving] = React.useState(false)
  const [form, setForm] = React.useState({
    name: "", website: "", email: "", phone: "",
    industry: "", employees: "", annualRevenue: "",
    segment: "SMB", status: "Active", country: "", city: "", notes: "",
  })

  const submit = async () => {
    if (!form.name) {
      toast.error("Company name is required")
      return
    }
    setSaving(true)
    try {
      const res = await fetch("/api/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          type: "Company",
          employees: form.employees ? Number(form.employees) : null,
          annualRevenue: form.annualRevenue ? Number(form.annualRevenue) : null,
          healthScore: Math.floor(Math.random() * 35) + 55,
          lifetimeValue: Math.floor(Math.random() * 80000) + 10000,
          ownerId: OWNERS[Math.floor(Math.random() * OWNERS.length)],
        }),
      })
      if (!res.ok) throw new Error()
      toast.success("Company created successfully")
      setForm({
        name: "", website: "", email: "", phone: "",
        industry: "", employees: "", annualRevenue: "",
        segment: "SMB", status: "Active", country: "", city: "", notes: "",
      })
      onOpenChange(false)
      onCreated()
    } catch {
      toast.error("Failed to create company")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Company</DialogTitle>
          <DialogDescription>Add a new company account to your CRM</DialogDescription>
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
          <div className="space-y-1.5"><Label className="text-xs">Website</Label><Input value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} placeholder="acme.com" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label className="text-xs">Email</Label><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="info@acme.com" /></div>
            <div className="space-y-1.5"><Label className="text-xs">Phone</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+1 555-0100" /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label className="text-xs">Employees</Label><Input type="number" value={form.employees} onChange={(e) => setForm({ ...form, employees: e.target.value })} placeholder="250" /></div>
            <div className="space-y-1.5"><Label className="text-xs">Annual Revenue ($)</Label><Input type="number" value={form.annualRevenue} onChange={(e) => setForm({ ...form, annualRevenue: e.target.value })} placeholder="5000000" /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label className="text-xs">Country</Label><Input value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} placeholder="United States" /></div>
            <div className="space-y-1.5"><Label className="text-xs">City</Label><Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="San Francisco" /></div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Status</Label>
            <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5"><Label className="text-xs">Notes</Label><Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Notes about this company…" rows={2} /></div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={submit} disabled={saving} className="gradient-brand text-white">
            {saving ? "Creating…" : "Create Company"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
