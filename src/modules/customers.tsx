"use client"

import * as React from "react"
import {
  UserCircle, Plus, Search, Users, IndianRupee, HeartPulse, AlertTriangle,
  Mail, Phone, Globe, MapPin, Building2, Calendar, Trash2, Star, Tag,
  TrendingUp, FileText, MoreHorizontal, Pencil, Eye, Download, Target,
  Activity as ActivityIcon, CheckSquare, Clock, ChevronRight, Quote,
  ExternalLink, Award, Sparkles, LayoutGrid, List, X,
} from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { toast } from "sonner"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { Checkbox } from "@/components/ui/checkbox"
import { DataTable, type Column } from "@/components/crm/data-table"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuTrigger, DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog"
import {
  AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction,
} from "@/components/ui/alert-dialog"
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription,
} from "@/components/ui/sheet"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import { ModuleContainer } from "@/components/crm/module-container"
import { PageHeader } from "@/components/ui/page-header"
import { StatCard } from "@/components/ui/stat-card"
import { StatusBadge } from "@/components/ui/status-badge"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/ui/empty-state"
import { useUIStore } from "@/lib/store"
import {
  formatCurrency, formatDate, formatRelative, formatDateTime,
  initials, colorFromString, healthTone, dealStageTone,
  type StatusTone,
} from "@/lib/format"
import { cn } from "@/lib/utils"

// ---- Types ----
interface Customer {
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
  currency: string
  ownerId: string | null
  tags: string | null
  notes: string | null
  createdAt: string
  _count?: { contacts: number; opportunities: number; tickets: number }
}

interface Contact {
  id: string
  firstName: string
  lastName: string
  email: string
  phone: string | null
  title: string | null
  department: string | null
  isPrimary: boolean
  customerId: string | null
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
  wonAt: string | null
}

interface ActivityLite {
  id: string
  type: string
  title: string
  description: string | null
  performedBy: string | null
  occurredAt: string
  outcome: string | null
  customerId: string | null
  opportunityId: string | null
}

interface QuotationLite {
  id: string
  number: string
  subject: string
  status: string
  total: number
  customerId: string | null
  opportunityId: string | null
  createdAt: string
  validUntil: string | null
}

interface TaskLite {
  id: string
  title: string
  description: string | null
  priority: string
  status: string
  type: string
  dueDate: string | null
  customerId: string | null
  assigneeId: string | null
  completedAt: string | null
  createdAt: string
}

interface TimelineItem {
  id: string
  kind: "activity" | "deal" | "quotation" | "task"
  date: string
  title: string
  description?: string | null
  badge?: string
  tone?: StatusTone
}

const SEGMENTS = ["Enterprise", "SMB", "Startup", "VIP"]
const STATUSES = ["Active", "Inactive", "Churned", "Prospect"]
const INDUSTRIES = ["Technology", "Finance", "Healthcare", "Manufacturing", "Retail", "Education", "Media", "Energy", "Real Estate", "Logistics"]
const TYPES = ["Individual", "Company"]
const OWNERS = ["Sarah Chen", "Mike Ross", "Priya Patel", "James Lee", "Anna Smith"]

const ACTIVITY_TYPES = ["Call", "Email", "Meeting", "Note", "Task", "Visit", "WhatsApp"]

function customerStatusTone(status: string): StatusTone {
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

function quoteStatusTone(status: string): StatusTone {
  switch (status) {
    case "Accepted": return "success"
    case "Sent": return "info"
    case "Draft": return "neutral"
    case "Rejected": return "danger"
    case "Expired": return "warning"
    case "Invoiced": return "brand"
    default: return "neutral"
  }
}

function taskPriorityTone(priority: string): StatusTone {
  switch (priority) {
    case "Urgent": return "danger"
    case "High": return "warning"
    case "Medium": return "info"
    default: return "neutral"
  }
}

function taskStatusTone(status: string): StatusTone {
  switch (status) {
    case "Completed": return "success"
    case "In Progress": return "info"
    case "Cancelled": return "danger"
    default: return "neutral"
  }
}

// ============================================================
// Main Module
// ============================================================
export function CustomersModule() {
  const [customers, setCustomers] = React.useState<Customer[]>([])
  const [loading, setLoading] = React.useState(true)
  const [createOpen, setCreateOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<Customer | null>(null)
  const [selected, setSelected] = React.useState<Customer | null>(null)
  const [search, setSearch] = React.useState("")
  const [segment, setSegment] = React.useState("All")
  const [status, setStatus] = React.useState("All")
  const [view, setView] = React.useState<"grid" | "table">("grid")
  const [selectedIds, setSelectedIds] = React.useState<Set<string>>(new Set())
  const [bulkDeleteOpen, setBulkDeleteOpen] = React.useState(false)
  const [mergeOpen, setMergeOpen] = React.useState(false)

  const load = React.useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/customers")
      if (res.ok) setCustomers(await res.json())
    } catch {
      toast.error("Failed to load customers")
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => { load() }, [load])

  const filtered = React.useMemo(() => {
    return customers.filter((c) => {
      if (segment !== "All" && c.segment !== segment) return false
      if (status !== "All" && c.status !== status) return false
      if (search.trim()) {
        const q = search.toLowerCase()
        const match =
          c.name.toLowerCase().includes(q) ||
          (c.industry || "").toLowerCase().includes(q) ||
          (c.email || "").toLowerCase().includes(q)
        if (!match) return false
      }
      return true
    })
  }, [customers, segment, status, search])

  const allSelected = filtered.length > 0 && selectedIds.size === filtered.length

  const checkboxColumn: Column<Customer> = {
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

  const tableColumns: Column<Customer>[] = [
    checkboxColumn,
    {
      key: "name", header: "Customer", sortable: true, sortValue: (r) => r.name,
      cell: (r) => (
        <div className="flex items-center gap-2.5 min-w-0">
          <Avatar className="h-8 w-8 shrink-0">
            <AvatarFallback className={cn("text-[10px] font-semibold", colorFromString(r.name))}>
              {initials(r.name)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="text-sm font-medium truncate">{r.name}</p>
            <p className="text-xs text-muted-foreground truncate">{r.email || "—"}</p>
          </div>
        </div>
      ),
    },
    { key: "type", header: "Type", sortable: true, sortValue: (r) => r.type, cell: (r) => <Badge variant="outline" className="text-[10px]">{r.type}</Badge> },
    { key: "industry", header: "Industry", sortable: true, sortValue: (r) => r.industry || "", cell: (r) => <span className="text-sm">{r.industry || "—"}</span> },
    { key: "segment", header: "Segment", sortable: true, sortValue: (r) => r.segment || "", cell: (r) => r.segment ? <StatusBadge tone={segmentTone(r.segment)} size="sm">{r.segment}</StatusBadge> : <span className="text-xs text-muted-foreground">—</span> },
    { key: "healthScore", header: "Health", sortable: true, sortValue: (r) => r.healthScore, cell: (r) => (
      <div className="flex items-center gap-2 w-24">
        <Progress value={r.healthScore} className={cn("h-1.5 flex-1", healthProgressClass(r.healthScore))} />
        <span className="text-xs font-semibold shrink-0">{r.healthScore}</span>
      </div>
    )},
    { key: "ltv", header: "LTV", sortable: true, sortValue: (r) => r.lifetimeValue, cell: (r) => <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">{formatCurrency(r.lifetimeValue, "INR", true)}</span> },
    { key: "status", header: "Status", sortable: true, sortValue: (r) => r.status, cell: (r) => <StatusBadge tone={customerStatusTone(r.status)} size="sm" dot>{r.status}</StatusBadge> },
  ]

  // Stats
  const activeCount = customers.filter((c) => c.status === "Active").length
  const totalLTV = customers.reduce((s, c) => s + c.lifetimeValue, 0)
  const avgHealth = customers.length > 0
    ? Math.round(customers.reduce((s, c) => s + c.healthScore, 0) / customers.length)
    : 0
  const atRiskCount = customers.filter((c) => c.healthScore < 50).length

  const deleteCustomer = async (id: string) => {
    const prev = customers
    setCustomers((cs) => cs.filter((c) => c.id !== id))
    if (selected?.id === id) setSelected(null)
    try {
      await fetch(`/api/customers/${id}`, { method: "DELETE" })
      toast.success("Customer deleted")
    } catch {
      setCustomers(prev)
      toast.error("Failed to delete customer")
    }
  }

  const bulkDelete = async () => {
    const ids = Array.from(selectedIds)
    if (ids.length === 0) return
    const prev = customers
    setCustomers((cs) => cs.filter((c) => !selectedIds.has(c.id)))
    setBulkDeleteOpen(false)
    setSelectedIds(new Set())
    try {
      await Promise.all(ids.map((id) => fetch(`/api/customers/${id}`, { method: "DELETE" })))
      toast.success(`${ids.length} customer${ids.length > 1 ? "s" : ""} deleted`)
    } catch {
      setCustomers(prev)
      toast.error("Some customers could not be deleted")
    }
  }

  const bulkChangeStatus = async (status: string) => {
    const ids = Array.from(selectedIds)
    if (ids.length === 0) return
    const prev = customers
    setCustomers((cs) => cs.map((c) => (selectedIds.has(c.id) ? { ...c, status } : c)))
    try {
      await Promise.all(ids.map((id) =>
        fetch(`/api/customers/${id}`, {
          method: "PATCH", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        })
      ))
      toast.success(`${ids.length} customer${ids.length > 1 ? "s" : ""} status changed to ${status}`)
    } catch {
      setCustomers(prev)
      toast.error("Failed to update some customers")
    }
  }

  const exportCsv = (list = filtered) => {
    const headers = ["Name", "Type", "Email", "Phone", "Industry", "Segment", "Status", "Health", "LTV", "Revenue", "Employees", "Country", "City", "Owner", "Created"]
    const rows = list.map((c) => [
      c.name,
      c.type,
      c.email || "—",
      c.phone || "—",
      c.industry || "—",
      c.segment || "—",
      c.status,
      String(c.healthScore),
      String(c.lifetimeValue),
      c.annualRevenue ? String(c.annualRevenue) : "—",
      c.employees ? String(c.employees) : "—",
      c.country || "—",
      c.city || "—",
      c.ownerId || "—",
      formatDate(c.createdAt, "yyyy-MM-dd"),
    ])
    const csv = [headers, ...rows]
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
      .join("\n")
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `customers-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast.success(`Exported ${rows.length} customers`)
  }

  const openEdit = (c: Customer) => {
    setEditing(c)
    setCreateOpen(true)
  }

  return (
    <ModuleContainer>
      <PageHeader
        title="Customers"
        description="Manage your customer relationships and accounts"
        icon={UserCircle}
        actions={
          <>
            <Button size="sm" variant="outline" className="gap-1.5" onClick={() => exportCsv()} disabled={loading || customers.length === 0}>
              <Download className="h-4 w-4" /> Export
            </Button>
            <Button
              size="sm"
              className="gradient-brand text-white shadow-brand gap-1.5"
              onClick={() => { setEditing(null); setCreateOpen(true) }}
            >
              <Plus className="h-4 w-4" /> New Customer
            </Button>
          </>
        }
      />

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="Active Customers" value={activeCount} icon={Users} subtitle={`${customers.length} total`} gradient="brand" delay={0} />
        <StatCard title="Total LTV" value={formatCurrency(totalLTV, "INR", true)} icon={IndianRupee} change={12.4} changeLabel="vs last qtr" gradient="amber" delay={0.05} />
        <StatCard title="Avg Health Score" value={avgHealth} icon={HeartPulse} subtitle="out of 100" gradient="teal" delay={0.1} />
        <StatCard title="At-Risk Accounts" value={atRiskCount} icon={AlertTriangle} subtitle="Health < 50" gradient="rose" delay={0.15} />
      </div>

      {/* Filters */}
      <Card className="p-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, industry, email…"
              className="pl-9 h-9"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Tabs value={segment} onValueChange={setSegment}>
              <TabsList className="h-9">
                <TabsTrigger value="All" className="text-xs">All</TabsTrigger>
                {SEGMENTS.map((s) => (
                  <TabsTrigger key={s} value={s} className="text-xs">{s}</TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="h-9 w-[130px]"><SelectValue placeholder="Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Status</SelectItem>
                {STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="flex-1" />
          <div className="flex items-center gap-1 rounded-lg border bg-muted/40 p-0.5 shrink-0">
            <Button
              variant={view === "grid" ? "secondary" : "ghost"} size="sm" className="h-8 w-8 p-0"
              onClick={() => setView("grid")} aria-label="Grid view"
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
            <Button
              variant={view === "table" ? "secondary" : "ghost"} size="sm" className="h-8 w-8 p-0"
              onClick={() => setView("table")} aria-label="Table view"
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </Card>

      {/* Bulk action bar (table view only) */}
      <AnimatePresence>
        {view === "table" && selectedIds.size > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="flex flex-wrap items-center gap-2 rounded-xl border border-primary/30 bg-primary/5 px-3 py-2 animate-in fade-in zoom-in-95"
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
                    <StatusBadge tone={customerStatusTone(s)} size="sm" dot>{s}</StatusBadge>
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

      {/* Grid or Table Representation */}
      {loading ? (
        view === "grid" ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-56 rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-border/60 overflow-hidden bg-card">
            <DataTable
              columns={tableColumns}
              data={[]}
              searchPlaceholder="Search customers…"
              pageSize={10}
              loading={true}
            />
          </div>
        )
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <EmptyState
              icon={UserCircle}
              title="No customers found"
              description="Try adjusting your search or filters, or create a new customer."
              action={
                <Button size="sm" className="gradient-brand text-white" onClick={() => { setEditing(null); setCreateOpen(true) }}>
                  <Plus className="h-4 w-4 mr-1.5" /> New Customer
                </Button>
              }
            />
          </CardContent>
        </Card>
      ) : view === "grid" ? (
        <motion.div
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
          initial="hidden"
          animate="show"
          variants={{ show: { transition: { staggerChildren: 0.04 } } }}
        >
          {filtered.map((c) => (
            <CustomerCard
              key={c.id}
              customer={c}
              onClick={() => setSelected(c)}
              onEdit={() => openEdit(c)}
              onDelete={() => deleteCustomer(c.id)}
            />
          ))}
        </motion.div>
      ) : (
        <div className="rounded-xl border border-border/60 overflow-hidden bg-card">
          <DataTable
            columns={tableColumns}
            data={filtered}
            searchPlaceholder="Search customers…"
            pageSize={10}
            loading={loading}
            onRowClick={(c) => setSelected(c)}
            rowActions={(c) => (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-7 w-7"><MoreHorizontal className="h-4 w-4" /></Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-40">
                  <DropdownMenuItem onClick={() => setSelected(c)}><Eye className="h-3.5 w-3.5 mr-2" /> View 360° Profile</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => openEdit(c)}><Pencil className="h-3.5 w-3.5 mr-2" /> Edit</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="text-rose-600" onClick={() => deleteCustomer(c.id)}>
                    <Trash2 className="h-3.5 w-3.5 mr-2" /> Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          />
        </div>
      )}

      {/* 360° profile sheet */}
      <Customer360Sheet
        customer={selected}
        open={!!selected}
        onOpenChange={(o) => !o && setSelected(null)}
        onEdit={(c) => { setSelected(null); openEdit(c) }}
        onDelete={deleteCustomer}
      />

      {/* Create / Edit dialog */}
      <CreateEditCustomerDialog
        open={createOpen}
        onOpenChange={(o) => { setCreateOpen(o); if (!o) setEditing(null) }}
        customer={editing}
        onSaved={load}
      />

      {/* Bulk delete confirmation */}
      <AlertDialog open={bulkDeleteOpen} onOpenChange={setBulkDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {selectedIds.size} customer{selectedIds.size > 1 ? "s" : ""}?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the selected customer{selectedIds.size > 1 ? "s" : ""} and all associated contacts, opportunities, and invoices. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-rose-600 hover:bg-rose-700 text-white"
              onClick={bulkDelete}
            >
              <Trash2 className="h-4 w-4 mr-2" /> Delete {selectedIds.size} customer{selectedIds.size > 1 ? "s" : ""}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {mergeOpen && (
        <MergeCustomersDialog
          open={mergeOpen}
          onOpenChange={setMergeOpen}
          customerA={customers.find((c) => c.id === Array.from(selectedIds)[0])!}
          customerB={customers.find((c) => c.id === Array.from(selectedIds)[1])!}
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
// Customer Card
// ============================================================
function CustomerCard({
  customer, onClick, onEdit, onDelete,
}: {
  customer: Customer
  onClick: () => void
  onEdit: () => void
  onDelete: () => void
}) {
  const health = customer.healthScore
  const tags = customer.tags ? customer.tags.split(",").map((t) => t.trim()).filter(Boolean) : []

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 12 },
        show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
      }}
    >
      <Card
        onClick={onClick}
        className="group relative overflow-hidden cursor-pointer hover:shadow-lg hover:-translate-y-0.5 hover:border-primary/30 transition-all duration-300"
      >
        {/* top accent */}
        <div className={cn("absolute inset-x-0 top-0 h-1", healthToneBar(health))} />

        <CardContent className="relative p-5 space-y-4">
          {/* header */}
          <div className="flex items-start gap-3">
            <Avatar className="h-11 w-11 shrink-0 border">
              <AvatarFallback className={cn("text-sm font-semibold", colorFromString(customer.name))}>
                {initials(customer.name)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <h3 className="text-sm font-semibold truncate">{customer.name}</h3>
                {customer.type === "Company" && <Building2 className="h-3 w-3 text-muted-foreground shrink-0" />}
              </div>
              <p className="text-xs text-muted-foreground truncate">{customer.industry || "—"}</p>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  onClick={(e) => e.stopPropagation()}
                  className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-foreground h-7 w-7 flex items-center justify-center rounded-md hover:bg-muted"
                >
                  <MoreHorizontal className="h-4 w-4" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40" onClick={(e) => e.stopPropagation()}>
                <DropdownMenuItem onClick={onClick}><Eye className="h-3.5 w-3.5 mr-2" /> View 360° Profile</DropdownMenuItem>
                <DropdownMenuItem onClick={onEdit}><Pencil className="h-3.5 w-3.5 mr-2" /> Edit</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-rose-600" onClick={onDelete}>
                  <Trash2 className="h-3.5 w-3.5 mr-2" /> Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* badges */}
          <div className="flex flex-wrap items-center gap-1.5">
            {customer.segment && <StatusBadge tone={segmentTone(customer.segment)} size="sm">{customer.segment}</StatusBadge>}
            <StatusBadge tone={customerStatusTone(customer.status)} size="sm" dot>{customer.status}</StatusBadge>
          </div>

          {/* health */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground flex items-center gap-1">
                <HeartPulse className="h-3 w-3" /> Health
              </span>
              <span className="font-semibold tabular-nums">{health}</span>
            </div>
            <Progress
              value={health}
              className={cn("h-1.5", healthProgressClass(health))}
            />
          </div>

          {/* metrics */}
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg bg-muted/40 p-2">
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Lifetime Value</p>
              <p className="text-sm font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                {formatCurrency(customer.lifetimeValue, "INR", true)}
              </p>
            </div>
            <div className="rounded-lg bg-muted/40 p-2">
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Employees</p>
              <p className="text-sm font-bold tabular-nums">{customer.employees ? customer.employees.toLocaleString() : "—"}</p>
            </div>
          </div>

          {/* footer */}
          <div className="flex items-center justify-between pt-1 border-t border-border/50">
            <div className="flex items-center gap-1 text-[10px] text-muted-foreground min-w-0">
              <Avatar className="h-4 w-4">
                <AvatarFallback className={cn("text-[7px] font-semibold", colorFromString(customer.ownerId || "Owner"))}>
                  {initials(customer.ownerId || "Unassigned")}
                </AvatarFallback>
              </Avatar>
              <span className="truncate">{customer.ownerId || "Unassigned"}</span>
            </div>
            {customer._count && (
              <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                <span className="flex items-center gap-0.5"><Users className="h-2.5 w-2.5" />{customer._count.contacts}</span>
                <span className="flex items-center gap-0.5"><TrendingUp className="h-2.5 w-2.5" />{customer._count.opportunities}</span>
              </div>
            )}
          </div>

          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {tags.slice(0, 3).map((t) => (
                <Badge key={t} variant="outline" className="text-[9px] py-0 px-1.5">
                  <Tag className="h-2 w-2 mr-0.5" />{t}
                </Badge>
              ))}
              {tags.length > 3 && <span className="text-[9px] text-muted-foreground">+{tags.length - 3}</span>}
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  )
}

// helpers for progress bar coloring — return full Tailwind class tokens so the JIT picks them up
function healthToneBar(score: number) {
  if (score >= 75) return "bg-emerald-500"
  if (score >= 50) return "bg-amber-500"
  return "bg-rose-500"
}
function healthProgressClass(score: number) {
  if (score >= 75) return "[&>[data-slot=progress-indicator]]:bg-emerald-500"
  if (score >= 50) return "[&>[data-slot=progress-indicator]]:bg-amber-500"
  return "[&>[data-slot=progress-indicator]]:bg-rose-500"
}

// ============================================================
// 360° Customer Profile Sheet
// ============================================================
function Customer360Sheet({
  customer, open, onOpenChange, onEdit, onDelete,
}: {
  customer: Customer | null
  open: boolean
  onOpenChange: (o: boolean) => void
  onEdit: (c: Customer) => void
  onDelete: (id: string) => void
}) {
  const setRoute = useUIStore((s) => s.setRoute)
  const [tab, setTab] = React.useState("overview")
  const [contacts, setContacts] = React.useState<Contact[]>([])
  const [deals, setDeals] = React.useState<DealLite[]>([])
  const [activities, setActivities] = React.useState<ActivityLite[]>([])
  const [quotations, setQuotations] = React.useState<QuotationLite[]>([])
  const [tasks, setTasks] = React.useState<TaskLite[]>([])
  const [loading, setLoading] = React.useState(false)
  const [logOpen, setLogOpen] = React.useState(false)

  // Reset to overview tab when customer changes
  React.useEffect(() => {
    if (open) setTab("overview")
  }, [open, customer?.id])

  // Fetch all related data when customer changes
  const loadRelated = React.useCallback(async () => {
    if (!customer) return
    setLoading(true)
    try {
      const [cRes, dRes, aRes, qRes, tRes] = await Promise.all([
        fetch(`/api/contacts?customerId=${customer.id}`).then((r) => r.ok ? r.json() : []).catch(() => []),
        fetch(`/api/opportunities?customerId=${customer.id}`).then((r) => r.ok ? r.json() : []).catch(() => []),
        fetch(`/api/activities?customerId=${customer.id}`).then((r) => r.ok ? r.json() : []).catch(() => []),
        fetch(`/api/quotations?customerId=${customer.id}`).then((r) => r.ok ? r.json() : []).catch(() => []),
        fetch(`/api/tasks?customerId=${customer.id}`).then((r) => r.ok ? r.json() : []).catch(() => []),
      ])
      setContacts(cRes as Contact[])
      setDeals(dRes as DealLite[])
      setActivities(aRes as ActivityLite[])
      setQuotations(qRes as QuotationLite[])
      setTasks(tRes as TaskLite[])
    } catch {
      toast.error("Failed to load related data")
    } finally {
      setLoading(false)
    }
  }, [customer])

  React.useEffect(() => {
    if (open && customer) loadRelated()
  }, [open, customer, loadRelated])

  // Build combined timeline (computed before any early return so hook order is stable)
  const timeline: TimelineItem[] = React.useMemo(() => {
    const items: TimelineItem[] = []
    for (const a of activities) {
      items.push({
        id: `act-${a.id}`,
        kind: "activity",
        date: a.occurredAt,
        title: a.title,
        description: a.description,
        badge: a.type,
        tone: "info",
      })
    }
    for (const d of deals) {
      items.push({
        id: `deal-${d.id}`,
        kind: "deal",
        date: d.wonAt || d.createdAt,
        title: `${d.title} — ${formatCurrency(d.value, "INR", true)}`,
        description: `Deal ${d.stage.toLowerCase()} · ${d.type}`,
        badge: d.stage,
        tone: dealStageTone(d.stage),
      })
    }
    for (const q of quotations) {
      items.push({
        id: `quote-${q.id}`,
        kind: "quotation",
        date: q.createdAt,
        title: `${q.number} — ${q.subject}`,
        description: `Total: ${formatCurrency(q.total, "INR", true)}`,
        badge: q.status,
        tone: quoteStatusTone(q.status),
      })
    }
    for (const t of tasks) {
      items.push({
        id: `task-${t.id}`,
        kind: "task",
        date: t.completedAt || t.dueDate || t.createdAt,
        title: t.title,
        description: t.description,
        badge: t.status,
        tone: taskStatusTone(t.status),
      })
    }
    return items.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  }, [activities, deals, quotations, tasks])

  if (!customer) return null
  const tags = customer.tags ? customer.tags.split(",").map((t) => t.trim()).filter(Boolean) : []

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-2xl p-0 flex flex-col">
        <SheetHeader className="p-0">
          <SheetTitle className="sr-only">{customer.name}</SheetTitle>
          <SheetDescription className="sr-only">Customer 360° profile</SheetDescription>
        </SheetHeader>

        {/* Hero header */}
        <div className="relative overflow-hidden gradient-brand p-6 text-white shrink-0">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.25),transparent_55%)]" />
          <div className="absolute -right-6 -top-6 h-28 w-28 rounded-full bg-amber-400/20 blur-2xl" />
          <div className="relative flex items-start gap-4">
            <Avatar className="h-16 w-16 border-2 border-white/30 shrink-0">
              <AvatarFallback className="bg-white/20 text-white text-lg font-bold backdrop-blur-sm">
                {initials(customer.name)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h2 className="text-lg font-bold truncate">{customer.name}</h2>
                {customer.type === "Company" && <Building2 className="h-4 w-4 text-white/80 shrink-0" />}
              </div>
              <p className="text-sm text-white/80 truncate">{customer.industry || "—"}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {customer.segment && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-medium backdrop-blur-sm">
                    {customer.segment}
                  </span>
                )}
                <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-medium backdrop-blur-sm">
                  <span className={cn("h-1.5 w-1.5 rounded-full", statusDot(customer.status))} />
                  {customer.status}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-medium backdrop-blur-sm">
                  <Sparkles className="h-2.5 w-2.5" /> 360° Profile
                </span>
              </div>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="text-white/80 hover:text-white h-8 w-8 flex items-center justify-center rounded-md hover:bg-white/10">
                  <MoreHorizontal className="h-4 w-4" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuItem onClick={() => onEdit(customer)}>
                  <Pencil className="h-3.5 w-3.5 mr-2" /> Edit Customer
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => { onOpenChange(false); setRoute("opportunities") }}>
                  <Target className="h-3.5 w-3.5 mr-2" /> New Deal
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => { onOpenChange(false); setRoute("quotations") }}>
                  <FileText className="h-3.5 w-3.5 mr-2" /> New Quotation
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setLogOpen(true)}>
                  <ActivityIcon className="h-3.5 w-3.5 mr-2" /> Log Activity
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => { onOpenChange(false); setRoute("tasks") }}>
                  <CheckSquare className="h-3.5 w-3.5 mr-2" /> New Task
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-rose-600" onClick={() => { onDelete(customer.id); onOpenChange(false) }}>
                  <Trash2 className="h-3.5 w-3.5 mr-2" /> Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* quick metrics */}
          <div className="relative mt-5 grid grid-cols-3 gap-2">
            <div className="rounded-xl bg-white/15 backdrop-blur-sm p-2.5">
              <p className="text-[10px] uppercase tracking-wide text-white/70">LTV</p>
              <p className="text-sm font-bold">{formatCurrency(customer.lifetimeValue, "INR", true)}</p>
            </div>
            <div className="rounded-xl bg-white/15 backdrop-blur-sm p-2.5">
              <p className="text-[10px] uppercase tracking-wide text-white/70">Health</p>
              <p className="text-sm font-bold">{customer.healthScore}/100</p>
            </div>
            <div className="rounded-xl bg-white/15 backdrop-blur-sm p-2.5">
              <p className="text-[10px] uppercase tracking-wide text-white/70">Revenue</p>
              <p className="text-sm font-bold">{customer.annualRevenue ? formatCurrency(customer.annualRevenue, "INR", true) : "—"}</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-border/60 px-3 shrink-0">
          <Tabs value={tab} onValueChange={setTab}>
            <ScrollArea className="w-full">
              <TabsList className="h-10 bg-transparent p-0 gap-1 justify-start">
                <TabsTrigger value="overview" className="text-xs">Overview</TabsTrigger>
                <TabsTrigger value="contacts" className="text-xs gap-1">
                  Contacts{contacts.length > 0 && <Badge variant="secondary" className="text-[9px] h-3.5 px-1 ml-0.5">{contacts.length}</Badge>}
                </TabsTrigger>
                <TabsTrigger value="deals" className="text-xs gap-1">
                  Deals{deals.length > 0 && <Badge variant="secondary" className="text-[9px] h-3.5 px-1 ml-0.5">{deals.length}</Badge>}
                </TabsTrigger>
                <TabsTrigger value="activities" className="text-xs gap-1">
                  Activities{activities.length > 0 && <Badge variant="secondary" className="text-[9px] h-3.5 px-1 ml-0.5">{activities.length}</Badge>}
                </TabsTrigger>
                <TabsTrigger value="quotations" className="text-xs gap-1">
                  Quotes{quotations.length > 0 && <Badge variant="secondary" className="text-[9px] h-3.5 px-1 ml-0.5">{quotations.length}</Badge>}
                </TabsTrigger>
                <TabsTrigger value="tasks" className="text-xs gap-1">
                  Tasks{tasks.length > 0 && <Badge variant="secondary" className="text-[9px] h-3.5 px-1 ml-0.5">{tasks.length}</Badge>}
                </TabsTrigger>
                <TabsTrigger value="timeline" className="text-xs gap-1">
                  Timeline
                </TabsTrigger>
              </TabsList>
            </ScrollArea>
          </Tabs>
        </div>

        {/* Tab content */}
        <ScrollArea className="flex-1 min-h-0">
          <div className="p-5">
            {loading ? (
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-lg" />)}
              </div>
            ) : (
              <>
                {tab === "overview" && (
                  <OverviewTab customer={customer} tags={tags} />
                )}
                {tab === "contacts" && (
                  <ContactsTab
                    contacts={contacts}
                    onNew={() => { onOpenChange(false); setRoute("contacts") }}
                    onOpenContact={() => { onOpenChange(false); setRoute("contacts") }}
                  />
                )}
                {tab === "deals" && (
                  <DealsTab
                    deals={deals}
                    onNew={() => { onOpenChange(false); setRoute("opportunities") }}
                    onOpenDeal={() => { onOpenChange(false); setRoute("opportunities") }}
                  />
                )}
                {tab === "activities" && (
                  <ActivitiesTab activities={activities} onLog={() => setLogOpen(true)} />
                )}
                {tab === "quotations" && (
                  <QuotationsTab
                    quotations={quotations}
                    onNew={() => { onOpenChange(false); setRoute("quotations") }}
                    onOpenQuote={() => { onOpenChange(false); setRoute("quotations") }}
                  />
                )}
                {tab === "tasks" && (
                  <TasksTab
                    tasks={tasks}
                    onNew={() => { onOpenChange(false); setRoute("tasks") }}
                    onOpenTask={() => { onOpenChange(false); setRoute("tasks") }}
                  />
                )}
                {tab === "timeline" && (
                  <TimelineTab items={timeline} />
                )}
              </>
            )}
          </div>
        </ScrollArea>

        {/* Action bar */}
        <div className="border-t border-border/60 p-3 shrink-0 bg-muted/30">
          <div className="flex flex-wrap gap-2">
            <Button size="sm" className="gradient-brand text-white gap-1.5" onClick={() => onEdit(customer)}>
              <Pencil className="h-3.5 w-3.5" /> Edit
            </Button>
            <Button size="sm" variant="outline" className="gap-1.5" onClick={() => { onOpenChange(false); setRoute("opportunities") }}>
              <Target className="h-3.5 w-3.5" /> New Deal
            </Button>
            <Button size="sm" variant="outline" className="gap-1.5" onClick={() => { onOpenChange(false); setRoute("quotations") }}>
              <FileText className="h-3.5 w-3.5" /> New Quotation
            </Button>
            <Button size="sm" variant="outline" className="gap-1.5" onClick={() => setLogOpen(true)}>
              <ActivityIcon className="h-3.5 w-3.5" /> Log Activity
            </Button>
            <Button size="sm" variant="outline" className="gap-1.5" onClick={() => { onOpenChange(false); setRoute("tasks") }}>
              <CheckSquare className="h-3.5 w-3.5" /> New Task
            </Button>
          </div>
        </div>
      </SheetContent>

      {/* Inline log activity dialog */}
      <LogActivityDialog
        open={logOpen}
        onOpenChange={setLogOpen}
        customerId={customer.id}
        customerName={customer.name}
        onLogged={loadRelated}
      />
    </Sheet>
  )
}

// ---- Overview Tab ----
function OverviewTab({ customer, tags }: { customer: Customer; tags: string[] }) {
  return (
    <div className="space-y-5">
      {/* Health bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold flex items-center gap-1.5">
            <HeartPulse className="h-4 w-4 text-primary" /> Customer Health
          </h3>
          <StatusBadge tone={healthTone(customer.healthScore)} size="sm">
            {customer.healthScore >= 75 ? "Healthy" : customer.healthScore >= 50 ? "At Risk" : "Critical"}
          </StatusBadge>
        </div>
        <Progress value={customer.healthScore} className={cn("h-2", healthProgressClass(customer.healthScore))} />
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <StatMini icon={IndianRupee} label="LTV" value={formatCurrency(customer.lifetimeValue, "INR", true)} tone="text-emerald-600 dark:text-emerald-400" />
        <StatMini icon={Award} label="Segment" value={customer.segment || "—"} />
        <StatMini icon={TrendingUp} label="Status" value={customer.status} />
        <StatMini icon={Star} label="Owner" value={customer.ownerId || "Unassigned"} />
      </div>

      {/* Contact info */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold">Contact Information</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
          <InfoRow icon={Mail} label="Email" value={customer.email} />
          <InfoRow icon={Phone} label="Phone" value={customer.phone} />
          <InfoRow icon={Globe} label="Website" value={customer.website} />
          <InfoRow icon={MapPin} label="Location" value={[customer.city, customer.country].filter(Boolean).join(", ") || null} />
          <InfoRow icon={Users} label="Employees" value={customer.employees ? customer.employees.toLocaleString() : null} />
          <InfoRow icon={IndianRupee} label="Annual Revenue" value={customer.annualRevenue ? formatCurrency(customer.annualRevenue, "INR", true) : null} />
        </div>
      </div>

      {/* Addresses */}
      {(customer.billingAddress || customer.shippingAddress) && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold">Addresses</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
            <InfoRow icon={MapPin} label="Billing" value={customer.billingAddress} />
            <InfoRow icon={MapPin} label="Shipping" value={customer.shippingAddress} />
          </div>
        </div>
      )}

      {/* Tags */}
      {tags.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold flex items-center gap-1.5">
            <Tag className="h-4 w-4 text-primary" /> Tags
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {tags.map((t) => (
              <Badge key={t} variant="secondary" className="text-xs">{t}</Badge>
            ))}
          </div>
        </div>
      )}

      {/* Notes */}
      {customer.notes && (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold flex items-center gap-1.5">
            <FileText className="h-4 w-4 text-primary" /> Notes
          </h3>
          <div className="rounded-lg border border-border/60 bg-muted/30 p-3 text-sm text-muted-foreground whitespace-pre-wrap">
            {customer.notes}
          </div>
        </div>
      )}

      <Separator />

      {/* Meta */}
      <div className="grid grid-cols-2 gap-3 text-xs text-muted-foreground">
        <div className="flex items-center gap-1.5">
          <Calendar className="h-3.5 w-3.5" />
          <span>Customer since {formatDate(customer.createdAt)}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Star className="h-3.5 w-3.5" />
          <span>{customer.ownerId ? `Owner: ${customer.ownerId}` : "Unassigned"}</span>
        </div>
      </div>

      {/* Counts */}
      {customer._count && (
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-lg border border-border/60 p-3 text-center">
            <p className="text-lg font-bold tabular-nums">{customer._count.contacts}</p>
            <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Contacts</p>
          </div>
          <div className="rounded-lg border border-border/60 p-3 text-center">
            <p className="text-lg font-bold tabular-nums">{customer._count.opportunities}</p>
            <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Deals</p>
          </div>
          <div className="rounded-lg border border-border/60 p-3 text-center">
            <p className="text-lg font-bold tabular-nums">{customer._count.tickets}</p>
            <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Tickets</p>
          </div>
        </div>
      )}

      {/* Quick actions */}
      <div className="flex gap-2">
        {customer.email && (
          <Button variant="outline" size="sm" className="flex-1 gap-1.5" asChild>
            <a href={`mailto:${customer.email}`}><Mail className="h-3.5 w-3.5" /> Email</a>
          </Button>
        )}
        {customer.phone && (
          <Button variant="outline" size="sm" className="flex-1 gap-1.5" asChild>
            <a href={`tel:${customer.phone}`}><Phone className="h-3.5 w-3.5" /> Call</a>
          </Button>
        )}
      </div>
    </div>
  )
}

function StatMini({ icon: Icon, label, value, tone }: { icon: typeof Mail; label: string; value: string; tone?: string }) {
  return (
    <div className="rounded-lg border border-border/40 bg-muted/20 p-2.5">
      <p className="text-[10px] uppercase tracking-wide text-muted-foreground flex items-center gap-1">
        <Icon className="h-3 w-3" /> {label}
      </p>
      <p className={cn("text-sm font-bold mt-0.5 truncate", tone)}>{value}</p>
    </div>
  )
}

function InfoRow({
  icon: Icon, label, value,
}: {
  icon: typeof Mail
  label: string
  value: string | null
}) {
  return (
    <div className="flex items-start gap-2.5 rounded-lg border border-border/40 p-2.5">
      <Icon className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
      <div className="min-w-0">
        <p className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</p>
        <p className="text-sm font-medium truncate">{value || "—"}</p>
      </div>
    </div>
  )
}

// ---- Contacts Tab ----
function ContactsTab({ contacts, onNew, onOpenContact }: { contacts: Contact[]; onNew: () => void; onOpenContact: (c: Contact) => void }) {
  if (contacts.length === 0) {
    return <EmptyTabState icon={Users} title="No contacts yet" description="Add contacts for this customer to keep track of key people." actionLabel="Add Contact" onAction={onNew} />
  }
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between mb-1">
        <h3 className="text-sm font-semibold">{contacts.length} Contacts</h3>
        <Button variant="ghost" size="sm" className="h-7 text-xs gap-1" onClick={onNew}>
          <Plus className="h-3 w-3" /> Add
        </Button>
      </div>
      {contacts.map((c) => (
        <div
          key={c.id}
          onClick={() => onOpenContact(c)}
          className="flex items-start gap-3 rounded-lg border border-border/50 p-3 hover:border-primary/30 hover:bg-primary/5 transition-colors cursor-pointer"
        >
          <Avatar className="h-9 w-9">
            <AvatarFallback className={cn("text-xs font-semibold", colorFromString(`${c.firstName} ${c.lastName}`))}>
              {initials(`${c.firstName} ${c.lastName}`)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <p className="text-sm font-semibold truncate">{c.firstName} {c.lastName}</p>
              {c.isPrimary && <Badge className="text-[9px] py-0 px-1.5 gradient-brand text-white">Primary</Badge>}
            </div>
            {c.title && <p className="text-xs text-muted-foreground">{c.title}{c.department ? ` · ${c.department}` : ""}</p>}
            <div className="flex flex-col gap-0.5 mt-1 text-xs text-muted-foreground">
              <a href={`mailto:${c.email}`} onClick={(e) => e.stopPropagation()} className="flex items-center gap-1 hover:text-primary truncate">
                <Mail className="h-3 w-3" /> {c.email}
              </a>
              {c.phone && <a href={`tel:${c.phone}`} onClick={(e) => e.stopPropagation()} className="flex items-center gap-1 hover:text-primary"><Phone className="h-3 w-3" /> {c.phone}</a>}
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-muted-foreground/40 shrink-0 mt-1" />
        </div>
      ))}
    </div>
  )
}

// ---- Deals Tab ----
function DealsTab({ deals, onNew, onOpenDeal }: { deals: DealLite[]; onNew: () => void; onOpenDeal: (d: DealLite) => void }) {
  if (deals.length === 0) {
    return <EmptyTabState icon={Target} title="No deals yet" description="Create a deal for this customer to start tracking the pipeline." actionLabel="New Deal" onAction={onNew} />
  }
  const totalValue = deals.reduce((s, d) => s + d.value, 0)
  const wonValue = deals.filter((d) => d.stage === "Closed Won").reduce((s, d) => s + d.value, 0)
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2">
        <StatMini icon={Target} label="Total Deals" value={String(deals.length)} />
        <StatMini icon={IndianRupee} label="Total Value" value={formatCurrency(totalValue, "INR", true)} tone="text-emerald-600 dark:text-emerald-400" />
        <StatMini icon={Award} label="Won Value" value={formatCurrency(wonValue, "INR", true)} tone="text-emerald-600 dark:text-emerald-400" />
      </div>
      <div className="space-y-2">
        {deals.map((d) => (
          <div
            key={d.id}
            onClick={() => onOpenDeal(d)}
            className="rounded-lg border border-border/50 p-3 hover:border-primary/30 hover:bg-primary/5 transition-colors cursor-pointer"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-semibold truncate">{d.title}</p>
              <StatusBadge tone={dealStageTone(d.stage)} size="sm" dot>{d.stage}</StatusBadge>
            </div>
            <div className="flex items-center justify-between mt-1.5">
              <span className={cn(
                "text-sm font-bold tabular-nums",
                d.stage === "Closed Won" && "text-emerald-600 dark:text-emerald-400",
                d.stage === "Closed Lost" && "text-rose-500 line-through",
              )}>
                {formatCurrency(d.value, "INR", true)}
              </span>
              <Badge variant="outline" className="text-[9px]">{d.type}</Badge>
            </div>
            <div className="flex items-center justify-between mt-1.5 text-[10px] text-muted-foreground">
              <span className="flex items-center gap-0.5"><Calendar className="h-2.5 w-2.5" /> Close: {d.expectedClose ? formatDate(d.expectedClose, "MMM d, yyyy") : "—"}</span>
              <span className="flex items-center gap-0.5"><TrendingUp className="h-2.5 w-2.5" />{d.probability}% prob.</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ---- Activities Tab ----
function ActivitiesTab({ activities, onLog }: { activities: ActivityLite[]; onLog: () => void }) {
  if (activities.length === 0) {
    return <EmptyTabState icon={ActivityIcon} title="No activities yet" description="Log calls, emails, meetings, and notes for this customer." actionLabel="Log Activity" onAction={onLog} />
  }
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between mb-1">
        <h3 className="text-sm font-semibold">{activities.length} Activities</h3>
        <Button variant="ghost" size="sm" className="h-7 text-xs gap-1" onClick={onLog}>
          <Plus className="h-3 w-3" /> Log
        </Button>
      </div>
      <div className="space-y-2">
        {activities.map((a) => (
          <div key={a.id} className="flex gap-3 rounded-lg border border-border/50 p-2.5">
            <div className={cn("flex h-7 w-7 items-center justify-center rounded-full shrink-0", activityColor(a.type))}>
              <ActivityIcon className="h-3.5 w-3.5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium truncate">{a.title}</p>
                <span className="text-[10px] text-muted-foreground shrink-0">{formatRelative(a.occurredAt)}</span>
              </div>
              {a.description && <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{a.description}</p>}
              <div className="flex items-center gap-2 mt-1 text-[10px] text-muted-foreground">
                <Badge variant="outline" className="text-[9px] py-0 px-1.5">{a.type}</Badge>
                {a.performedBy && <span className="flex items-center gap-0.5"><Star className="h-2.5 w-2.5" />{a.performedBy}</span>}
                {a.outcome && <span className="truncate">→ {a.outcome}</span>}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function activityColor(type: string): string {
  switch (type) {
    case "Call": return "bg-sky-500/15 text-sky-700 dark:text-sky-300"
    case "Email": return "bg-violet-500/15 text-violet-700 dark:text-violet-300"
    case "Meeting": return "bg-amber-500/15 text-amber-700 dark:text-amber-300"
    case "Note": return "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
    case "Task": return "bg-primary/15 text-primary"
    case "Visit": return "bg-rose-500/15 text-rose-700 dark:text-rose-300"
    case "WhatsApp": return "bg-teal-500/15 text-teal-700 dark:text-teal-300"
    default: return "bg-muted text-muted-foreground"
  }
}

// ---- Quotations Tab ----
function QuotationsTab({ quotations, onNew, onOpenQuote }: { quotations: QuotationLite[]; onNew: () => void; onOpenQuote: (q: QuotationLite) => void }) {
  if (quotations.length === 0) {
    return <EmptyTabState icon={Quote} title="No quotations yet" description="Generate quotes and proposals for this customer." actionLabel="New Quotation" onAction={onNew} />
  }
  const totalValue = quotations.reduce((s, q) => s + q.total, 0)
  const acceptedValue = quotations.filter((q) => q.status === "Accepted").reduce((s, q) => s + q.total, 0)
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2">
        <StatMini icon={FileText} label="Total Quotes" value={String(quotations.length)} />
        <StatMini icon={IndianRupee} label="Quoted" value={formatCurrency(totalValue, "INR", true)} />
        <StatMini icon={Award} label="Accepted" value={formatCurrency(acceptedValue, "INR", true)} tone="text-emerald-600 dark:text-emerald-400" />
      </div>
      <div className="space-y-2">
        {quotations.map((q) => (
          <div
            key={q.id}
            onClick={() => onOpenQuote(q)}
            className="rounded-lg border border-border/50 p-3 hover:border-primary/30 hover:bg-primary/5 transition-colors cursor-pointer"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-mono text-muted-foreground">{q.number}</p>
                <p className="text-sm font-semibold truncate">{q.subject}</p>
              </div>
              <StatusBadge tone={quoteStatusTone(q.status)} size="sm" dot>{q.status}</StatusBadge>
            </div>
            <div className="flex items-center justify-between mt-2 text-xs">
              <span className="font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                {formatCurrency(q.total, "INR", true)}
              </span>
              <span className="text-muted-foreground flex items-center gap-1">
                <Calendar className="h-3 w-3" /> {formatDate(q.createdAt, "MMM d, yyyy")}
                {q.validUntil && <span className="opacity-60">· until {formatDate(q.validUntil, "MMM d")}</span>}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ---- Tasks Tab ----
function TasksTab({ tasks, onNew, onOpenTask }: { tasks: TaskLite[]; onNew: () => void; onOpenTask: (t: TaskLite) => void }) {
  if (tasks.length === 0) {
    return <EmptyTabState icon={CheckSquare} title="No tasks yet" description="Create follow-up tasks and reminders for this customer." actionLabel="New Task" onAction={onNew} />
  }
  const open = tasks.filter((t) => t.status !== "Completed" && t.status !== "Cancelled").length
  const completed = tasks.filter((t) => t.status === "Completed").length
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2">
        <StatMini icon={CheckSquare} label="Total" value={String(tasks.length)} />
        <StatMini icon={Clock} label="Open" value={String(open)} tone="text-amber-600 dark:text-amber-400" />
        <StatMini icon={Award} label="Done" value={String(completed)} tone="text-emerald-600 dark:text-emerald-400" />
      </div>
      <div className="space-y-2">
        {tasks.map((t) => (
          <div
            key={t.id}
            onClick={() => onOpenTask(t)}
            className="rounded-lg border border-border/50 p-3 hover:border-primary/30 hover:bg-primary/5 transition-colors cursor-pointer"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-semibold truncate">{t.title}</p>
              <StatusBadge tone={taskStatusTone(t.status)} size="sm" dot>{t.status}</StatusBadge>
            </div>
            {t.description && <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{t.description}</p>}
            <div className="flex items-center gap-2 mt-1.5 text-[10px] text-muted-foreground">
              <StatusBadge tone={taskPriorityTone(t.priority)} size="sm">{t.priority}</StatusBadge>
              <Badge variant="outline" className="text-[9px] py-0 px-1.5">{t.type}</Badge>
              {t.dueDate && (
                <span className="flex items-center gap-0.5"><Calendar className="h-2.5 w-2.5" />Due {formatDate(t.dueDate, "MMM d, yyyy")}</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ---- Timeline Tab ----
function TimelineTab({ items }: { items: TimelineItem[] }) {
  if (items.length === 0) {
    return (
      <div className="text-center py-10">
        <Clock className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
        <p className="text-sm font-medium">No timeline events yet</p>
        <p className="text-xs text-muted-foreground mt-1">Activities, deals, quotations, and tasks will appear here in chronological order.</p>
      </div>
    )
  }
  const kindIcon: Record<TimelineItem["kind"], typeof Mail> = {
    activity: ActivityIcon,
    deal: Target,
    quotation: Quote,
    task: CheckSquare,
  }
  const kindColor: Record<TimelineItem["kind"], string> = {
    activity: "bg-sky-500/15 text-sky-700 dark:text-sky-300",
    deal: "bg-primary/15 text-primary",
    quotation: "bg-violet-500/15 text-violet-700 dark:text-violet-300",
    task: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  }
  return (
    <div className="relative">
      <p className="text-xs text-muted-foreground mb-3">{items.length} events · sorted by date (newest first)</p>
      <div className="relative pl-6 space-y-3 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-px before:bg-border">
        {items.map((item) => {
          const Icon = kindIcon[item.kind]
          return (
            <div key={item.id} className="relative">
              <div className={cn("absolute -left-[1.15rem] top-1 flex h-4 w-4 items-center justify-center rounded-full ring-2 ring-background", kindColor[item.kind])}>
                <Icon className="h-2 w-2" />
              </div>
              <div className="rounded-lg border border-border/50 p-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium truncate">{item.title}</p>
                  {item.badge && item.tone && <StatusBadge tone={item.tone} size="sm">{item.badge}</StatusBadge>}
                </div>
                {item.description && <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{item.description}</p>}
                <p className="text-[10px] text-muted-foreground mt-1 flex items-center gap-1">
                  <Clock className="h-2.5 w-2.5" /> {formatDateTime(item.date)}
                </p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function EmptyTabState({ icon: Icon, title, description, actionLabel, onAction }: { icon: typeof Mail; title: string; description: string; actionLabel: string; onAction: () => void }) {
  return (
    <div className="text-center py-10">
      <Icon className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
      <p className="text-sm font-medium">{title}</p>
      <p className="text-xs text-muted-foreground mt-1 max-w-xs mx-auto">{description}</p>
      <Button size="sm" variant="outline" className="mt-4 gap-1.5" onClick={onAction}>
        <Plus className="h-3.5 w-3.5" /> {actionLabel}
      </Button>
    </div>
  )
}

function statusDot(status: string) {
  switch (status) {
    case "Active": return "bg-emerald-400"
    case "Prospect": return "bg-sky-400"
    case "Inactive": return "bg-amber-400"
    case "Churned": return "bg-rose-400"
    default: return "bg-muted-foreground"
  }
}

// ============================================================
// Create / Edit Customer Dialog
// ============================================================
function CreateEditCustomerDialog({
  open, onOpenChange, onSaved, customer,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  onSaved: () => void
  customer: Customer | null
}) {
  const isEdit = !!customer
  const [saving, setSaving] = React.useState(false)
  const [form, setForm] = React.useState({
    name: "", type: "Company", email: "", phone: "", website: "",
    industry: "", employees: "", annualRevenue: "", segment: "SMB",
    country: "", city: "", status: "Active", notes: "", tags: "",
    ownerId: OWNERS[0],
    healthScore: "75",
    lifetimeValue: "0",
    billingAddress: "",
    shippingAddress: "",
    gstNumber: "",
  })

  React.useEffect(() => {
    if (!open) return
    if (customer) {
      setForm({
        name: customer.name || "",
        type: customer.type || "Company",
        email: customer.email || "",
        phone: customer.phone || "",
        website: customer.website || "",
        industry: customer.industry || "",
        employees: customer.employees ? String(customer.employees) : "",
        annualRevenue: customer.annualRevenue ? String(customer.annualRevenue) : "",
        segment: customer.segment || "SMB",
        country: customer.country || "",
        city: customer.city || "",
        status: customer.status || "Active",
        notes: customer.notes || "",
        tags: customer.tags || "",
        ownerId: customer.ownerId || OWNERS[0],
        healthScore: customer.healthScore != null ? String(customer.healthScore) : "75",
        lifetimeValue: customer.lifetimeValue != null ? String(customer.lifetimeValue) : "0",
        billingAddress: customer.billingAddress || "",
        shippingAddress: customer.shippingAddress || "",
        gstNumber: customer.gstNumber || "",
      })
    } else {
      setForm({
        name: "", type: "Company", email: "", phone: "", website: "",
        industry: "", employees: "", annualRevenue: "", segment: "SMB",
        country: "", city: "", status: "Active", notes: "", tags: "",
        ownerId: OWNERS[0],
        healthScore: "75",
        lifetimeValue: "0",
        billingAddress: "",
        shippingAddress: "",
        gstNumber: "",
      })
    }
  }, [open, customer])

  const submit = async () => {
    if (!form.name.trim()) {
      toast.error("Customer name is required")
      return
    }
    setSaving(true)
    const payload = {
      name: form.name.trim(),
      type: form.type,
      email: form.email || null,
      phone: form.phone || null,
      website: form.website || null,
      industry: form.industry || null,
      employees: form.employees ? Number(form.employees) : null,
      annualRevenue: form.annualRevenue ? Number(form.annualRevenue) : null,
      country: form.country || null,
      city: form.city || null,
      segment: form.segment || null,
      status: form.status,
      notes: form.notes || null,
      tags: form.tags || null,
      ownerId: form.ownerId,
      healthScore: Number(form.healthScore) || 0,
      lifetimeValue: Number(form.lifetimeValue) || 0,
      billingAddress: form.billingAddress || null,
      shippingAddress: form.shippingAddress || null,
      gstNumber: form.gstNumber || null,
    }
    try {
      const res = isEdit && customer
        ? await fetch(`/api/customers/${customer.id}`, {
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
      toast.success(isEdit ? "Customer updated successfully" : "Customer created successfully")
      onOpenChange(false)
      onSaved()
    } catch {
      toast.error(isEdit ? "Failed to update customer" : "Failed to create customer")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Customer" : "Create New Customer"}</DialogTitle>
          <DialogDescription>
            {isEdit ? "Update customer information" : "Add a new customer or company to your CRM"}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 py-2">
          <div className="space-y-1.5">
            <Label className="text-xs">Name *</Label>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Acme Corporation" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Type</Label>
              <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Industry</Label>
              <Select value={form.industry} onValueChange={(v) => setForm({ ...form, industry: v })}>
                <SelectTrigger><SelectValue placeholder="Select industry" /></SelectTrigger>
                <SelectContent>
                  {INDUSTRIES.map((i) => <SelectItem key={i} value={i}>{i}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label className="text-xs">Email</Label><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="info@acme.com" /></div>
            <div className="space-y-1.5"><Label className="text-xs">Phone</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+1 555-0100" /></div>
          </div>
          <div className="space-y-1.5"><Label className="text-xs">Website</Label><Input value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} placeholder="https://acme.com" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label className="text-xs">Employees</Label><Input type="number" value={form.employees} onChange={(e) => setForm({ ...form, employees: e.target.value })} placeholder="250" /></div>
            <div className="space-y-1.5"><Label className="text-xs">Annual Revenue (₹)</Label><Input type="number" value={form.annualRevenue} onChange={(e) => setForm({ ...form, annualRevenue: e.target.value })} placeholder="5000000" /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Segment</Label>
              <Select value={form.segment} onValueChange={(v) => setForm({ ...form, segment: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{SEGMENTS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Status</Label>
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Owner</Label>
              <Select value={form.ownerId} onValueChange={(v) => setForm({ ...form, ownerId: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{OWNERS.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5"><Label className="text-xs">Tags (comma-separated)</Label><Input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="VIP, Enterprise" /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label className="text-xs">Country</Label><Input value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} placeholder="United States" /></div>
            <div className="space-y-1.5"><Label className="text-xs">City</Label><Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="San Francisco" /></div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Health Score (0-100)</Label>
              <Input type="number" min={0} max={100} value={form.healthScore} onChange={(e) => setForm({ ...form, healthScore: e.target.value })} placeholder="75" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Lifetime Value (₹)</Label>
              <Input type="number" min={0} value={form.lifetimeValue} onChange={(e) => setForm({ ...form, lifetimeValue: e.target.value })} placeholder="50000" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">GST Number</Label>
              <Input value={form.gstNumber} onChange={(e) => setForm({ ...form, gstNumber: e.target.value })} placeholder="29ABCDE1234F1Z5" />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Billing Address</Label>
              <Textarea value={form.billingAddress} onChange={(e) => setForm({ ...form, billingAddress: e.target.value })} placeholder="123 Main St, San Francisco, CA 94103" rows={2} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Shipping Address</Label>
              <Textarea value={form.shippingAddress} onChange={(e) => setForm({ ...form, shippingAddress: e.target.value })} placeholder="123 Main St, San Francisco, CA 94103" rows={2} />
            </div>
          </div>
          <div className="space-y-1.5"><Label className="text-xs">Notes</Label><Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Notes about this customer…" rows={2} /></div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={submit} disabled={saving} className="gradient-brand text-white">
            {saving ? (isEdit ? "Saving…" : "Creating…") : (isEdit ? "Save Changes" : "Create Customer")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ============================================================
// Log Activity Dialog (inline)
// ============================================================
function LogActivityDialog({
  open, onOpenChange, customerId, customerName, onLogged,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  customerId: string
  customerName: string
  onLogged: () => void
}) {
  const [saving, setSaving] = React.useState(false)
  const [form, setForm] = React.useState({
    type: "Call",
    title: "",
    description: "",
    outcome: "",
    performedBy: OWNERS[0],
  })

  React.useEffect(() => {
    if (open) {
      setForm({ type: "Call", title: "", description: "", outcome: "", performedBy: OWNERS[0] })
    }
  }, [open])

  const submit = async () => {
    if (!form.title.trim()) {
      toast.error("Activity title is required")
      return
    }
    setSaving(true)
    try {
      const res = await fetch("/api/activities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: form.type,
          title: form.title.trim(),
          description: form.description || null,
          outcome: form.outcome || null,
          performedBy: form.performedBy,
          customerId,
          occurredAt: new Date().toISOString(),
        }),
      })
      if (!res.ok) throw new Error()
      toast.success(`Activity logged for ${customerName}`)
      onOpenChange(false)
      onLogged()
    } catch {
      toast.error("Failed to log activity")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Log Activity — {customerName}</DialogTitle>
          <DialogDescription>Record a call, email, meeting, or note for this customer</DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 py-2">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Type</Label>
              <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {ACTIVITY_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Performed By</Label>
              <Select value={form.performedBy} onValueChange={(v) => setForm({ ...form, performedBy: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {OWNERS.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Title *</Label>
            <Input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Quarterly business review"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Description</Label>
            <Textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Notes about this activity…"
              rows={3}
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Outcome</Label>
            <Input
              value={form.outcome}
              onChange={(e) => setForm({ ...form, outcome: e.target.value })}
              placeholder="Positive, follow-up next week"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={submit} disabled={saving} className="gradient-brand text-white">
            {saving ? "Saving…" : "Log Activity"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ============================================================
// Merge Customers Dialog (Side-by-side comparison & merge)
// ============================================================
function MergeCustomersDialog({
  open, onOpenChange, customerA, customerB, onMerged,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  customerA: Customer
  customerB: Customer
  onMerged: () => void
}) {
  const [primaryId, setPrimaryId] = React.useState<string>(customerA.id)
  const [merging, setMerging] = React.useState(false)

  // Combined state of fields to keep
  const [fields, setFields] = React.useState<Record<string, any>>({
    name: customerA.name || "",
    type: customerA.type || "Company",
    email: customerA.email || "",
    phone: customerA.phone || "",
    website: customerA.website || "",
    industry: customerA.industry || "",
    employees: customerA.employees || 0,
    annualRevenue: customerA.annualRevenue || 0,
    segment: customerA.segment || "SMB",
    status: customerA.status || "Active",
    healthScore: customerA.healthScore || 75,
    lifetimeValue: customerA.lifetimeValue || 0,
    billingAddress: customerA.billingAddress || "",
    shippingAddress: customerA.shippingAddress || "",
    gstNumber: customerA.gstNumber || "",
    notes: customerA.notes || "",
    tags: customerA.tags || "",
    ownerId: customerA.ownerId || OWNERS[0],
  })

  const duplicateId = primaryId === customerA.id ? customerB.id : customerA.id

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
      toast.success("Customers merged successfully")
      onOpenChange(false)
      onMerged()
    } catch {
      toast.error("Failed to merge customers")
    } finally {
      setMerging(false)
    }
  }

  const renderCompareRow = (label: string, fieldKey: string) => {
    const valA = (customerA as any)[fieldKey] || ""
    const valB = (customerB as any)[fieldKey] || ""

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
            <Sparkles className="h-5 w-5 text-primary" /> Merge Duplicate Customers
          </DialogTitle>
          <DialogDescription>
            Select the primary customer account to preserve. The other account will be merged and deleted. All associated contacts, deals, tasks, activities, quotations, and orders will be moved to the primary account.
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
                  setPrimaryId(customerA.id)
                  setFields({
                    name: customerA.name || "",
                    type: customerA.type || "Company",
                    email: customerA.email || "",
                    phone: customerA.phone || "",
                    website: customerA.website || "",
                    industry: customerA.industry || "",
                    employees: customerA.employees || 0,
                    annualRevenue: customerA.annualRevenue || 0,
                    segment: customerA.segment || "SMB",
                    status: customerA.status || "Active",
                    healthScore: customerA.healthScore || 75,
                    lifetimeValue: customerA.lifetimeValue || 0,
                    billingAddress: customerA.billingAddress || "",
                    shippingAddress: customerA.shippingAddress || "",
                    gstNumber: customerA.gstNumber || "",
                    notes: customerA.notes || "",
                    tags: customerA.tags || "",
                    ownerId: customerA.ownerId || OWNERS[0],
                  })
                }}
                className={cn(
                  "p-2.5 rounded text-left border flex flex-col gap-0.5 min-w-0 transition-colors",
                  primaryId === customerA.id
                    ? "border-primary bg-primary/10 font-semibold text-primary"
                    : "border-border bg-background hover:bg-muted/50"
                )}
              >
                <span className="text-xs truncate font-medium">{customerA.name}</span>
                <span className="text-[10px] text-muted-foreground truncate">{customerA.email || "No Email"}</span>
                <span className="text-[9px] mt-1 text-primary-500 font-bold uppercase">Record A (Keep)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPrimaryId(customerB.id)
                  setFields({
                    name: customerB.name || "",
                    type: customerB.type || "Company",
                    email: customerB.email || "",
                    phone: customerB.phone || "",
                    website: customerB.website || "",
                    industry: customerB.industry || "",
                    employees: customerB.employees || 0,
                    annualRevenue: customerB.annualRevenue || 0,
                    segment: customerB.segment || "SMB",
                    status: customerB.status || "Active",
                    healthScore: customerB.healthScore || 75,
                    lifetimeValue: customerB.lifetimeValue || 0,
                    billingAddress: customerB.billingAddress || "",
                    shippingAddress: customerB.shippingAddress || "",
                    gstNumber: customerB.gstNumber || "",
                    notes: customerB.notes || "",
                    tags: customerB.tags || "",
                    ownerId: customerB.ownerId || OWNERS[0],
                  })
                }}
                className={cn(
                  "p-2.5 rounded text-left border flex flex-col gap-0.5 min-w-0 transition-colors",
                  primaryId === customerB.id
                    ? "border-primary bg-primary/10 font-semibold text-primary"
                    : "border-border bg-background hover:bg-muted/50"
                )}
              >
                <span className="text-xs truncate font-medium">{customerB.name}</span>
                <span className="text-[10px] text-muted-foreground truncate">{customerB.email || "No Email"}</span>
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
              {renderCompareRow("Customer Name", "name")}
              {renderCompareRow("Type", "type")}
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
          <Button onClick={handleMerge} disabled={merging} className="gradient-brand text-white shadow-brand">
            {merging ? "Merging…" : "Merge Customers"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

