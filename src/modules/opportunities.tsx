"use client"

import * as React from "react"
import {
  Target, Plus, TrendingUp, IndianRupee, Trophy, Calendar, MoreHorizontal,
  Trash2, Building2, Pencil, Eye, Download, LayoutGrid, List, Clock,
  User, Tag, Activity as ActivityIcon, FileText, Phone, Mail, Globe,
  Percent, ArrowRight, AlertTriangle,
} from "lucide-react"
import { motion } from "framer-motion"
import { toast } from "sonner"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Slider } from "@/components/ui/slider"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuTrigger, DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import { ModuleContainer } from "@/components/crm/module-container"
import { PageHeader } from "@/components/ui/page-header"
import { KanbanBoard, type KanbanColumn } from "@/components/crm/kanban-board"
import { DataTable, type Column } from "@/components/crm/data-table"
import { StatCard } from "@/components/ui/stat-card"
import { StatusBadge } from "@/components/ui/status-badge"
import { Skeleton } from "@/components/ui/skeleton"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { useUIStore } from "@/lib/store"
import {
  dealStageTone, formatCurrency, formatDate, formatRelative,
  formatDateTime, colorFromString, initials,
} from "@/lib/format"
import { cn } from "@/lib/utils"

// ---- Types ----
interface Opportunity {
  id: string
  title: string
  value: number
  currency: string
  stage: string
  probability: number
  expectedClose: string | null
  source: string | null
  type: string
  ownerId: string | null
  competitors: string | null
  lostReason: string | null
  wonAt: string | null
  createdAt: string
  updatedAt?: string
  customer: { id: string; name: string; email?: string | null; phone?: string | null; segment?: string | null } | null
}

interface CustomerOption { id: string; name: string; email?: string | null; segment?: string | null }

interface Activity {
  id: string
  type: string
  title: string
  description: string | null
  performedBy: string | null
  occurredAt: string
  outcome: string | null
  direction: string | null
  duration: number | null
}

// ---- Constants ----
const STAGES = ["Prospecting", "Qualification", "Proposal", "Negotiation", "Closed Won", "Closed Lost"]
const STAGE_COLORS: Record<string, string> = {
  Prospecting: "bg-muted-foreground",
  Qualification: "bg-violet-500",
  Proposal: "bg-sky-500",
  Negotiation: "bg-primary",
  "Closed Won": "bg-emerald-500",
  "Closed Lost": "bg-rose-500",
}
const DEAL_TYPES = ["New Business", "Expansion", "Renewal", "Upsell"]
const SOURCES = ["Website", "Referral", "Cold Call", "LinkedIn", "Event", "Email Campaign", "Google Ads", "Partner", "Existing Customer", "Trade Show"]
const OWNERS = [
  { id: "u1", name: "Sarah Chen" },
  { id: "u2", name: "Marcus Reed" },
  { id: "u3", name: "Priya Patel" },
  { id: "u4", name: "Diego Torres" },
  { id: "u5", name: "Aiko Tanaka" },
]
const ACTIVITY_TYPES = ["Call", "Email", "Meeting", "Note", "Task", "Visit", "WhatsApp"]

function ownerName(id: string | null | undefined): string {
  return OWNERS.find((o) => o.id === id)?.name || id || "Unassigned"
}

// ============================================================
// Main Module
// ============================================================
export function OpportunitiesModule() {
  const setRoute = useUIStore((s) => s.setRoute)
  const [opps, setOpps] = React.useState<Opportunity[]>([])
  const [loading, setLoading] = React.useState(true)
  const [view, setView] = React.useState<"kanban" | "table">("kanban")
  const [createOpen, setCreateOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<Opportunity | null>(null)
  const [viewing, setViewing] = React.useState<Opportunity | null>(null)

  const load = React.useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/opportunities")
      if (res.ok) setOpps(await res.json())
    } catch {
      toast.error("Failed to load deals")
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => { load() }, [load])

  const moveOpp = async (id: string, _from: string, to: string) => {
    const prev = opps
    setOpps((os) => os.map((o) => (o.id === id ? { ...o, stage: to } : o)))
    try {
      const res = await fetch(`/api/opportunities/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stage: to }),
      })
      if (!res.ok) throw new Error()
      toast.success(`Deal moved to ${to}`)
    } catch {
      setOpps(prev)
      toast.error("Failed to update deal")
    }
  }

  const deleteOpp = async (id: string) => {
    const prev = opps
    setOpps((os) => os.filter((o) => o.id !== id))
    if (viewing?.id === id) setViewing(null)
    try {
      const res = await fetch(`/api/opportunities/${id}`, { method: "DELETE" })
      if (!res.ok) throw new Error()
      toast.success("Deal deleted")
    } catch {
      setOpps(prev)
      toast.error("Failed to delete deal")
    }
  }

  const exportCsv = () => {
    const headers = ["Title", "Customer", "Stage", "Value", "Probability", "Type", "Source", "Owner", "Expected Close", "Won At", "Lost Reason", "Created"]
    const rows = opps.map((o) => [
      o.title,
      o.customer?.name || "—",
      o.stage,
      String(o.value),
      `${o.probability}%`,
      o.type,
      o.source || "—",
      ownerName(o.ownerId),
      o.expectedClose ? formatDate(o.expectedClose, "yyyy-MM-dd") : "—",
      o.wonAt ? formatDate(o.wonAt, "yyyy-MM-dd") : "—",
      o.lostReason || "—",
      formatDate(o.createdAt, "yyyy-MM-dd"),
    ])
    const csv = [headers, ...rows]
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
      .join("\n")
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `deals-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast.success(`Exported ${rows.length} deals`)
  }

  // Stats
  const activeOpps = opps.filter((o) => !o.stage.startsWith("Closed"))
  const wonOpps = opps.filter((o) => o.stage === "Closed Won")
  const totalPipeline = activeOpps.reduce((s, o) => s + o.value, 0)
  const totalWon = wonOpps.reduce((s, o) => s + o.value, 0)
  const weightedPipeline = activeOpps.reduce((s, o) => s + (o.value * o.probability) / 100, 0)
  const avgDeal = wonOpps.length > 0 ? totalWon / wonOpps.length : 0

  const columns: KanbanColumn<Opportunity>[] = STAGES.map((stage) => ({
    id: stage,
    title: stage,
    color: STAGE_COLORS[stage],
    items: opps.filter((o) => o.stage === stage),
  }))

  const tableColumns: Column<Opportunity>[] = [
    {
      key: "title",
      header: "Deal",
      sortable: true,
      sortValue: (r) => r.title.toLowerCase(),
      cell: (r) => (
        <div className="min-w-0">
          <p className="text-sm font-semibold truncate">{r.title}</p>
          {r.customer && (
            <p className="text-xs text-muted-foreground flex items-center gap-1 truncate">
              <Building2 className="h-3 w-3 shrink-0" /> {r.customer.name}
            </p>
          )}
        </div>
      ),
    },
    {
      key: "stage",
      header: "Stage",
      sortable: true,
      sortValue: (r) => r.stage,
      cell: (r) => <StatusBadge tone={dealStageTone(r.stage)} size="sm" dot>{r.stage}</StatusBadge>,
    },
    {
      key: "value",
      header: "Value",
      sortable: true,
      sortValue: (r) => r.value,
      cell: (r) => (
        <span className={cn(
          "text-sm font-bold tabular-nums",
          r.stage === "Closed Won" && "text-emerald-600 dark:text-emerald-400",
          r.stage === "Closed Lost" && "text-rose-500 line-through",
        )}>
          {formatCurrency(r.value, "INR", true)}
        </span>
      ),
    },
    {
      key: "probability",
      header: "Probability",
      cell: (r) => (
        <div className="flex items-center gap-2 w-28">
          <Progress value={r.probability} className="h-1.5" />
          <span className="text-xs font-medium tabular-nums w-8">{r.probability}%</span>
        </div>
      ),
    },
    {
      key: "type",
      header: "Type",
      cell: (r) => <Badge variant="outline" className="text-[10px]">{r.type}</Badge>,
    },
    {
      key: "expectedClose",
      header: "Close Date",
      sortable: true,
      sortValue: (r) => r.expectedClose || "",
      cell: (r) => (
        <span className="text-xs text-muted-foreground flex items-center gap-1">
          <Calendar className="h-3 w-3" /> {r.expectedClose ? formatDate(r.expectedClose, "MMM d, yyyy") : "—"}
        </span>
      ),
    },
    {
      key: "owner",
      header: "Owner",
      cell: (r) => (
        <div className="flex items-center gap-1.5">
          <Avatar className="h-6 w-6">
            <AvatarFallback className={cn("text-[9px] font-semibold", colorFromString(ownerName(r.ownerId)))}>
              {initials(ownerName(r.ownerId))}
            </AvatarFallback>
          </Avatar>
          <span className="text-xs hidden sm:inline">{ownerName(r.ownerId)}</span>
        </div>
      ),
    },
  ]

  return (
    <ModuleContainer>
      <PageHeader
        title="Sales Pipeline"
        description="Drag deals across stages to update your pipeline"
        icon={Target}
        actions={
          <>
            <Button size="sm" variant="outline" className="gap-1.5" onClick={exportCsv} disabled={loading || opps.length === 0}>
              <Download className="h-4 w-4" /> Export
            </Button>
            <Button
              size="sm"
              className="gradient-brand text-white shadow-brand gap-1.5"
              onClick={() => { setEditing(null); setCreateOpen(true) }}
            >
              <Plus className="h-4 w-4" /> New Deal
            </Button>
          </>
        }
      />

      {/* KPI cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="Open Pipeline" value={formatCurrency(totalPipeline, "INR", true)} icon={Target} gradient="brand" subtitle={`${activeOpps.length} active deals`} />
        <StatCard title="Weighted Forecast" value={formatCurrency(weightedPipeline, "INR", true)} icon={TrendingUp} gradient="amber" subtitle="Based on probability" />
        <StatCard title="Won This Period" value={formatCurrency(totalWon, "INR", true)} icon={Trophy} gradient="violet" subtitle={`${wonOpps.length} deals won`} />
        <StatCard title="Avg Deal Size" value={formatCurrency(avgDeal, "INR", true)} icon={IndianRupee} gradient="teal" subtitle="Closed won average" />
      </div>

      {/* View toggle */}
      <div className="flex items-center justify-between">
        <Tabs value={view} onValueChange={(v) => setView(v as "kanban" | "table")}>
          <TabsList className="h-9">
            <TabsTrigger value="kanban" className="text-xs gap-1.5"><LayoutGrid className="h-3.5 w-3.5" /> Board</TabsTrigger>
            <TabsTrigger value="table" className="text-xs gap-1.5"><List className="h-3.5 w-3.5" /> Table</TabsTrigger>
          </TabsList>
        </Tabs>
        <span className="text-xs text-muted-foreground hidden sm:inline">{opps.length} deals</span>
      </div>

      {view === "kanban" ? (
        loading ? (
          <div className="flex gap-3 overflow-x-auto pb-2 -mx-3 px-3 sm:mx-0 sm:px-0 scrollbar-none">
            {STAGES.map((s) => <Skeleton key={s} className="w-[85vw] max-w-[300px] sm:w-[300px] h-96 rounded-xl shrink-0" />)}
          </div>
        ) : (
          <KanbanBoard
            columns={columns}
            onMove={moveOpp}
            renderItem={(opp) => (
              <DealCard
                opp={opp}
                onView={() => setViewing(opp)}
                onEdit={() => { setEditing(opp); setCreateOpen(true) }}
                onDelete={() => deleteOpp(opp.id)}
              />
            )}
            renderColumnHeader={(col) => (
              <div className="flex items-center justify-between px-3 py-2.5 border-b border-border/50 bg-muted/30">
                <div className="flex items-center gap-2">
                  <span className={cn("h-2 w-2 rounded-full", col.color)} />
                  <span className="text-sm font-semibold">{col.title}</span>
                  <Badge variant="secondary" className="text-[10px] h-4 px-1.5">{col.items.length}</Badge>
                </div>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {formatCurrency(col.items.reduce((s, o) => s + o.value, 0), "INR", true)}
                </span>
              </div>
            )}
          />
        )
      ) : (
        <Card>
          <CardContent className="p-0">
            {loading ? (
              <div className="space-y-2 p-4">
                {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
              </div>
            ) : (
              <DataTable
                columns={tableColumns}
                data={opps}
                searchKeys={["title", "stage", "type", "source"]}
                searchPlaceholder="Search deals…"
                pageSize={10}
                onRowClick={(r) => setViewing(r)}
                rowActions={(r) => (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="h-7 w-7 flex items-center justify-center rounded-md hover:bg-muted text-muted-foreground">
                        <MoreHorizontal className="h-4 w-4" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-40">
                      <DropdownMenuItem onClick={() => setViewing(r)}>
                        <Eye className="h-3.5 w-3.5 mr-2" /> View Details
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => { setEditing(r); setCreateOpen(true) }}>
                        <Pencil className="h-3.5 w-3.5 mr-2" /> Edit Deal
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setRoute("quotations")}>
                        <FileText className="h-3.5 w-3.5 mr-2" /> Create Quotation
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="text-rose-600" onClick={() => deleteOpp(r.id)}>
                        <Trash2 className="h-3.5 w-3.5 mr-2" /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              />
            )}
          </CardContent>
        </Card>
      )}

      {/* Create / Edit dialog */}
      <CreateEditDealDialog
        open={createOpen}
        onOpenChange={(o) => { setCreateOpen(o); if (!o) setEditing(null) }}
        deal={editing}
        onSaved={load}
      />

      {/* View dialog */}
      <ViewDealDialog
        deal={viewing}
        open={!!viewing}
        onOpenChange={(o) => !o && setViewing(null)}
        onEdit={(d) => { setViewing(null); setEditing(d); setCreateOpen(true) }}
        onDelete={(id) => deleteOpp(id)}
        onGoQuotations={() => setRoute("quotations")}
      />
    </ModuleContainer>
  )
}

// ============================================================
// Deal Card (Kanban)
// ============================================================
function DealCard({
  opp, onView, onEdit, onDelete,
}: {
  opp: Opportunity
  onView: () => void
  onEdit: () => void
  onDelete: () => void
}) {
  const owner = OWNERS.find((o) => o.id === opp.ownerId)
  const isWon = opp.stage === "Closed Won"
  const isLost = opp.stage === "Closed Lost"
  return (
    <motion.div layout className="group cursor-grab active:cursor-grabbing rounded-lg border border-border/60 bg-card p-3 shadow-sm transition-all hover:shadow-md hover:border-primary/30">
      <div className="flex items-start justify-between gap-2">
        <button
          onClick={onView}
          className="text-xs font-semibold leading-snug line-clamp-2 flex-1 text-left hover:text-primary transition-colors"
        >
          {opp.title}
        </button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0 h-5 w-5 flex items-center justify-center rounded hover:bg-muted"
              onClick={(e) => e.stopPropagation()}
            >
              <MoreHorizontal className="h-3.5 w-3.5 text-muted-foreground" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-40" onClick={(e) => e.stopPropagation()}>
            <DropdownMenuItem onClick={onView}>
              <Eye className="h-3 w-3 mr-2" /> View Details
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onEdit}>
              <Pencil className="h-3 w-3 mr-2" /> Edit Deal
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-rose-600" onClick={onDelete}>
              <Trash2 className="h-3 w-3 mr-2" /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      {opp.customer && (
        <button onClick={onView} className="mt-1.5 flex items-center gap-1 text-[10px] text-muted-foreground hover:text-foreground">
          <Building2 className="h-2.5 w-2.5" /> {opp.customer.name}
        </button>
      )}
      <div className="mt-2 flex items-center justify-between">
        <span className={cn("text-base font-bold tabular-nums", isWon ? "text-emerald-600 dark:text-emerald-400" : isLost ? "text-rose-500 line-through" : "")}>
          {formatCurrency(opp.value, "INR", true)}
        </span>
        <Badge variant="outline" className="text-[9px] py-0 px-1.5">{opp.type}</Badge>
      </div>
      {!isWon && !isLost && (
        <div className="mt-2 flex items-center gap-2">
          <Progress value={opp.probability} className="h-1" />
          <span className="text-[10px] font-medium tabular-nums w-7">{opp.probability}%</span>
        </div>
      )}
      {isLost && opp.lostReason && (
        <p className="mt-1 text-[10px] text-rose-500">Lost: {opp.lostReason}</p>
      )}
      <div className="mt-2 flex items-center justify-between border-t border-border/40 pt-2">
        {opp.expectedClose && (
          <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
            <Calendar className="h-2.5 w-2.5" /> {formatDate(opp.expectedClose, "MMM d")}
          </span>
        )}
        {owner && (
          <div className="flex items-center gap-1 ml-auto">
            <div className={cn("flex h-5 w-5 items-center justify-center rounded-full text-[8px] font-bold", colorFromString(owner.name))}>
              {initials(owner.name)}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  )
}

// ============================================================
// Create / Edit Deal Dialog
// ============================================================
function CreateEditDealDialog({
  open, onOpenChange, onSaved, deal,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  onSaved: () => void
  deal: Opportunity | null
}) {
  const isEdit = !!deal
  const [saving, setSaving] = React.useState(false)
  const [customers, setCustomers] = React.useState<CustomerOption[]>([])
  const [customersLoading, setCustomersLoading] = React.useState(false)
  const [form, setForm] = React.useState({
    title: "",
    customerId: "",
    value: "",
    stage: "Prospecting",
    probability: 20,
    expectedClose: "",
    type: "New Business",
    source: "",
    ownerId: "u1",
    lostReason: "",
    competitors: "",
  })

  // Load customer options when dialog opens
  React.useEffect(() => {
    if (!open) return
    setCustomersLoading(true)
    fetch("/api/customers?light=1")
      .then((r) => r.ok ? r.json() : [])
      .then((data: CustomerOption[]) => setCustomers(data))
      .catch(() => setCustomers([]))
      .finally(() => setCustomersLoading(false))
  }, [open])

  // Pre-fill form when editing
  React.useEffect(() => {
    if (!open) return
    if (deal) {
      setForm({
        title: deal.title || "",
        customerId: deal.customer?.id || "",
        value: String(deal.value ?? ""),
        stage: deal.stage || "Prospecting",
        probability: deal.probability ?? 20,
        expectedClose: deal.expectedClose ? deal.expectedClose.slice(0, 10) : "",
        type: deal.type || "New Business",
        source: deal.source || "",
        ownerId: deal.ownerId || "u1",
        lostReason: deal.lostReason || "",
        competitors: deal.competitors || "",
      })
    } else {
      setForm({
        title: "", customerId: "", value: "", stage: "Prospecting",
        probability: 20, expectedClose: "", type: "New Business", source: "", ownerId: "u1",
        lostReason: "", competitors: "",
      })
    }
  }, [open, deal])

  const submit = async () => {
    if (!form.title.trim()) {
      toast.error("Deal title is required")
      return
    }
    if (!form.value || Number(form.value) <= 0) {
      toast.error("Please enter a valid deal value")
      return
    }
    setSaving(true)
    const payload = {
      title: form.title.trim(),
      customerId: form.customerId || null,
      value: Number(form.value),
      stage: form.stage,
      probability: Number(form.probability),
      expectedClose: form.expectedClose || null,
      type: form.type,
      source: form.source || null,
      ownerId: form.ownerId,
      lostReason: form.lostReason || null,
      competitors: form.competitors || null,
    }
    try {
      const res = isEdit && deal
        ? await fetch(`/api/opportunities/${deal.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          })
        : await fetch("/api/opportunities", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          })
      if (!res.ok) throw new Error()
      toast.success(isEdit ? "Deal updated successfully" : "Deal created successfully")
      onOpenChange(false)
      onSaved()
    } catch {
      toast.error(isEdit ? "Failed to update deal" : "Failed to create deal")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Deal" : "Create New Deal"}</DialogTitle>
          <DialogDescription>
            {isEdit ? "Update deal details and pipeline information" : "Add a new opportunity to your sales pipeline"}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 py-2">
          <div className="space-y-1.5">
            <Label className="text-xs">Deal Title *</Label>
            <Input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Enterprise software license — Q4"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Customer</Label>
            <Select
              value={form.customerId}
              onValueChange={(v) => setForm({ ...form, customerId: v })}
              disabled={customersLoading}
            >
              <SelectTrigger><SelectValue placeholder={customersLoading ? "Loading customers…" : "Select customer (optional)"} /></SelectTrigger>
              <SelectContent>
                {customers.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}{c.segment ? ` · ${c.segment}` : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Deal Value (₹) *</Label>
              <Input
                type="number"
                value={form.value}
                onChange={(e) => setForm({ ...form, value: e.target.value })}
                placeholder="500000"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Stage</Label>
              <Select value={form.stage} onValueChange={(v) => setForm({ ...form, stage: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {STAGES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs">Probability</Label>
              <span className="text-xs font-bold tabular-nums text-primary">{form.probability}%</span>
            </div>
            <Slider
              value={[form.probability]}
              min={0}
              max={100}
              step={5}
              onValueChange={(v) => setForm({ ...form, probability: v[0] })}
            />
            <div className="flex justify-between text-[10px] text-muted-foreground">
              <span>0%</span><span>50%</span><span>100%</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Expected Close Date</Label>
              <Input
                type="date"
                value={form.expectedClose}
                onChange={(e) => setForm({ ...form, expectedClose: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Deal Type</Label>
              <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {DEAL_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Source</Label>
              <Select value={form.source} onValueChange={(v) => setForm({ ...form, source: v })}>
                <SelectTrigger><SelectValue placeholder="Select source" /></SelectTrigger>
                <SelectContent>
                  {SOURCES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Owner</Label>
              <Select value={form.ownerId} onValueChange={(v) => setForm({ ...form, ownerId: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {OWNERS.map((o) => <SelectItem key={o.id} value={o.id}>{o.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          {(form.stage === "Closed Lost") && (
            <div className="space-y-1.5">
              <Label className="text-xs">Lost Reason</Label>
              <Textarea
                value={form.lostReason}
                onChange={(e) => setForm({ ...form, lostReason: e.target.value })}
                placeholder="Why was this deal lost?"
                rows={2}
                className="text-sm resize-none"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <Label className="text-xs">Competitors</Label>
            <Input
              value={form.competitors}
              onChange={(e) => setForm({ ...form, competitors: e.target.value })}
              placeholder="Salesforce, HubSpot…"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={submit} disabled={saving} className="gradient-brand text-white">
            {saving ? (isEdit ? "Saving…" : "Creating…") : (isEdit ? "Save Changes" : "Create Deal")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ============================================================
// View Deal Dialog
// ============================================================
function ViewDealDialog({
  deal, open, onOpenChange, onEdit, onDelete, onGoQuotations,
}: {
  deal: Opportunity | null
  open: boolean
  onOpenChange: (o: boolean) => void
  onEdit: (d: Opportunity) => void
  onDelete: (id: string) => void
  onGoQuotations: () => void
}) {
  const [activities, setActivities] = React.useState<Activity[]>([])
  const [actLoading, setActLoading] = React.useState(false)
  const [logOpen, setLogOpen] = React.useState(false)

  React.useEffect(() => {
    if (!open || !deal) return
    setActLoading(true)
    fetch("/api/activities")
      .then((r) => r.ok ? r.json() : [])
      .then((data: Activity[]) => {
        // Filter activities for this opportunity; fall back to mock activities if none exist
        const matched = data.filter((a) => (a as Activity & { opportunityId?: string }).opportunityId === deal.id)
        setActivities(matched.length > 0 ? matched : mockActivitiesForDeal(deal))
      })
      .catch(() => setActivities(mockActivitiesForDeal(deal)))
      .finally(() => setActLoading(false))
  }, [open, deal])

  if (!deal) return null
  const owner = OWNERS.find((o) => o.id === deal.ownerId)
  const isWon = deal.stage === "Closed Won"
  const isLost = deal.stage === "Closed Lost"
  const weightedValue = (deal.value * deal.probability) / 100

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-2xl max-h-[92vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-start justify-between gap-3 pr-8">
              <div className="min-w-0">
                <DialogTitle className="text-lg leading-snug">{deal.title}</DialogTitle>
                <DialogDescription className="mt-1">
                  {deal.customer?.name ? deal.customer.name : "No customer linked"} · {deal.type}
                </DialogDescription>
              </div>
              <StatusBadge tone={dealStageTone(deal.stage)} dot>{deal.stage}</StatusBadge>
            </div>
          </DialogHeader>

          <div className="space-y-5 py-2">
            {/* Value hero */}
            <div className={cn(
              "rounded-xl p-4 border",
              isWon ? "bg-emerald-500/5 border-emerald-500/20" :
              isLost ? "bg-rose-500/5 border-rose-500/20" :
              "bg-primary/5 border-primary/20"
            )}>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <p className="text-[10px] uppercase tracking-wide text-muted-foreground flex items-center gap-1">
                    <IndianRupee className="h-3 w-3" /> Deal Value
                  </p>
                  <p className={cn(
                    "text-lg font-bold tabular-nums",
                    isWon ? "text-emerald-600 dark:text-emerald-400" : isLost ? "text-rose-500 line-through" : ""
                  )}>
                    {formatCurrency(deal.value, "INR", true)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wide text-muted-foreground flex items-center gap-1">
                    <Percent className="h-3 w-3" /> Probability
                  </p>
                  <p className="text-lg font-bold tabular-nums">{deal.probability}%</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wide text-muted-foreground flex items-center gap-1">
                    <TrendingUp className="h-3 w-3" /> Weighted
                  </p>
                  <p className="text-lg font-bold tabular-nums text-primary">
                    {formatCurrency(weightedValue, "INR", true)}
                  </p>
                </div>
              </div>
            </div>

            {/* Details grid */}
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              <DetailField icon={Calendar} label="Expected Close" value={deal.expectedClose ? formatDate(deal.expectedClose, "MMM d, yyyy") : "—"} />
              <DetailField icon={Tag} label="Type" value={deal.type} />
              <DetailField icon={Target} label="Source" value={deal.source || "—"} />
              <DetailField icon={User} label="Owner" value={owner?.name || "Unassigned"} />
              <DetailField icon={Clock} label="Created" value={formatDate(deal.createdAt)} />
              <DetailField icon={Trophy} label="Won At" value={deal.wonAt ? formatDate(deal.wonAt) : "—"} />
            </div>

            {/* Customer info */}
            {deal.customer && (
              <div className="rounded-lg border border-border/60 p-3">
                <p className="text-xs font-semibold mb-2 flex items-center gap-1.5">
                  <Building2 className="h-3.5 w-3.5 text-primary" /> Customer
                </p>
                <div className="flex items-start gap-3">
                  <Avatar className="h-9 w-9">
                    <AvatarFallback className={cn("text-xs font-semibold", colorFromString(deal.customer.name))}>
                      {initials(deal.customer.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="font-medium truncate">{deal.customer.name}</p>
                    <div className="flex flex-col gap-0.5 mt-1 text-xs text-muted-foreground">
                      {deal.customer.email && (
                        <span className="flex items-center gap-1"><Mail className="h-3 w-3" /> {deal.customer.email}</span>
                      )}
                      {deal.customer.phone && (
                        <span className="flex items-center gap-1"><Phone className="h-3 w-3" /> {deal.customer.phone}</span>
                      )}
                      {deal.customer.segment && (
                        <span className="flex items-center gap-1"><Globe className="h-3 w-3" /> {deal.customer.segment}</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Lost reason */}
            {isLost && deal.lostReason && (
              <div className="rounded-lg border border-rose-500/30 bg-rose-500/5 p-3">
                <p className="text-xs font-semibold text-rose-700 dark:text-rose-300 flex items-center gap-1.5">
                  <AlertTriangle className="h-3.5 w-3.5" /> Lost Reason
                </p>
                <p className="text-sm mt-1 text-rose-700 dark:text-rose-300">{deal.lostReason}</p>
              </div>
            )}

            {/* Competitors */}
            {deal.competitors && (
              <div className="rounded-lg border border-border/60 p-3">
                <p className="text-xs font-semibold mb-1">Competitors</p>
                <p className="text-sm text-muted-foreground">{deal.competitors}</p>
              </div>
            )}

            {/* Activity timeline */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold flex items-center gap-1.5">
                  <ActivityIcon className="h-4 w-4 text-primary" /> Activity Timeline
                </p>
                <Button variant="ghost" size="sm" className="h-7 text-xs gap-1" onClick={() => setLogOpen(true)}>
                  <Plus className="h-3 w-3" /> Log Activity
                </Button>
              </div>
              {actLoading ? (
                <div className="space-y-2">
                  {Array.from({ length: 2 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
                </div>
              ) : activities.length === 0 ? (
                <div className="rounded-lg border border-dashed border-border/60 p-4 text-center text-xs text-muted-foreground">
                  No activities logged yet. Click "Log Activity" to add one.
                </div>
              ) : (
                <ScrollArea className="max-h-64">
                  <div className="space-y-2 pr-2">
                    {activities.map((a) => (
                      <ActivityRow key={a.id} activity={a} />
                    ))}
                  </div>
                </ScrollArea>
              )}
            </div>

            <Separator />

            {/* Action buttons */}
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                className="gradient-brand text-white gap-1.5"
                onClick={() => onEdit(deal)}
              >
                <Pencil className="h-3.5 w-3.5" /> Edit
              </Button>
              <Button size="sm" variant="outline" className="gap-1.5" onClick={onGoQuotations}>
                <FileText className="h-3.5 w-3.5" /> Create Quotation
              </Button>
              <Button size="sm" variant="outline" className="gap-1.5" onClick={() => setLogOpen(true)}>
                <ActivityIcon className="h-3.5 w-3.5" /> Log Activity
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="gap-1.5 text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/30 ml-auto"
                onClick={() => { onDelete(deal.id); onOpenChange(false) }}
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Inline Log Activity dialog */}
      <LogActivityDialog
        open={logOpen}
        onOpenChange={setLogOpen}
        opportunityId={deal.id}
        onLogged={() => {
          // Re-fetch activities by triggering the parent effect via state change
          setActLoading(true)
          fetch("/api/activities")
            .then((r) => r.ok ? r.json() : [])
            .then((data: Activity[]) => {
              const matched = data.filter((a) => (a as Activity & { opportunityId?: string }).opportunityId === deal.id)
              setActivities(matched.length > 0 ? matched : mockActivitiesForDeal(deal))
            })
            .catch(() => {})
            .finally(() => setActLoading(false))
        }}
      />
    </>
  )
}

function DetailField({ icon: Icon, label, value }: { icon: typeof Mail; label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border/40 bg-muted/20 p-2.5">
      <p className="text-[10px] uppercase tracking-wide text-muted-foreground flex items-center gap-1">
        <Icon className="h-3 w-3" /> {label}
      </p>
      <p className="text-sm font-medium mt-0.5 truncate">{value}</p>
    </div>
  )
}

function ActivityRow({ activity }: { activity: Activity }) {
  const typeColor: Record<string, string> = {
    Call: "bg-sky-500/15 text-sky-700 dark:text-sky-300",
    Email: "bg-violet-500/15 text-violet-700 dark:text-violet-300",
    Meeting: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
    Note: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
    Task: "bg-primary/15 text-primary",
    Visit: "bg-rose-500/15 text-rose-700 dark:text-rose-300",
    WhatsApp: "bg-teal-500/15 text-teal-700 dark:text-teal-300",
  }
  return (
    <div className="flex gap-3 rounded-lg border border-border/50 p-2.5">
      <div className={cn("flex h-7 w-7 items-center justify-center rounded-full shrink-0", typeColor[activity.type] || "bg-muted text-muted-foreground")}>
        <ActivityIcon className="h-3.5 w-3.5" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-medium truncate">{activity.title}</p>
          <span className="text-[10px] text-muted-foreground shrink-0">{formatRelative(activity.occurredAt)}</span>
        </div>
        {activity.description && (
          <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{activity.description}</p>
        )}
        <div className="flex items-center gap-2 mt-1 text-[10px] text-muted-foreground">
          <Badge variant="outline" className="text-[9px] py-0 px-1.5">{activity.type}</Badge>
          {activity.performedBy && <span className="flex items-center gap-0.5"><User className="h-2.5 w-2.5" />{activity.performedBy}</span>}
          {activity.duration && <span>{activity.duration}m</span>}
          {activity.outcome && <span className="truncate">→ {activity.outcome}</span>}
        </div>
      </div>
    </div>
  )
}

// ============================================================
// Log Activity Dialog (inline)
// ============================================================
function LogActivityDialog({
  open, onOpenChange, opportunityId, onLogged,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  opportunityId: string
  onLogged: () => void
}) {
  const [saving, setSaving] = React.useState(false)
  const [form, setForm] = React.useState({
    type: "Call",
    title: "",
    description: "",
    outcome: "",
    performedBy: "Sarah Chen",
  })

  React.useEffect(() => {
    if (open) {
      setForm({ type: "Call", title: "", description: "", outcome: "", performedBy: "Sarah Chen" })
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
          opportunityId,
          occurredAt: new Date().toISOString(),
        }),
      })
      if (!res.ok) throw new Error()
      toast.success("Activity logged")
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
          <DialogTitle>Log Activity</DialogTitle>
          <DialogDescription>Record a call, email, meeting, or note for this deal</DialogDescription>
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
                  {OWNERS.map((o) => <SelectItem key={o.id} value={o.name}>{o.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Title *</Label>
            <Input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Discovery call with decision maker"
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
              placeholder="Interested, follow-up next week"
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
// Mock activities fallback (used when no real activities are linked to this deal)
// ============================================================
function mockActivitiesForDeal(deal: Opportunity): Activity[] {
  const now = Date.now()
  const day = 24 * 60 * 60 * 1000
  const customerName = deal.customer?.name || "the customer"
  const ownerName = OWNERS.find((o) => o.id === deal.ownerId)?.name || "Sales Rep"
  const isWon = deal.stage === "Closed Won"
  const isLost = deal.stage === "Closed Lost"
  const items: Activity[] = [
    {
      id: "mock-1", type: "Note", title: "Deal created",
      description: `Opportunity "${deal.title}" was added to the pipeline${deal.source ? ` from ${deal.source}` : ""}.`,
      occurredAt: deal.createdAt, performedBy: ownerName,
      outcome: null, direction: null, duration: null,
    },
    {
      id: "mock-2", type: "Meeting", title: `Discovery call with ${customerName}`,
      description: `Initial discovery meeting to understand requirements and present our offering.`,
      occurredAt: new Date(now - 4 * day).toISOString(),
      performedBy: ownerName, outcome: "Qualified", direction: null, duration: 45,
    },
    {
      id: "mock-3", type: "Email", title: "Proposal follow-up sent",
      description: `Sent tailored proposal and pricing details to ${customerName}.`,
      occurredAt: new Date(now - 2 * day).toISOString(),
      performedBy: ownerName, outcome: "Awaiting reply", direction: "Outgoing", duration: null,
    },
  ]
  if (isWon) {
    items.unshift({
      id: "mock-won", type: "Note", title: "Deal closed — Won!",
      description: `Congratulations! This deal has been marked as Closed Won${deal.wonAt ? ` on ${formatDate(deal.wonAt, "MMM d, yyyy")}` : ""}.`,
      occurredAt: deal.wonAt || new Date(now - day).toISOString(),
      performedBy: ownerName, outcome: "Won", direction: null, duration: null,
    })
  }
  if (isLost && deal.lostReason) {
    items.unshift({
      id: "mock-lost", type: "Note", title: "Deal closed — Lost",
      description: `Deal was marked as Closed Lost. Reason: ${deal.lostReason}`,
      occurredAt: new Date(now - day).toISOString(),
      performedBy: ownerName, outcome: "Lost", direction: null, duration: null,
    })
  }
  // Sort newest first
  return items.sort((a, b) => new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime())
}

// Local import to avoid naming clash with ActivityIcon alias
