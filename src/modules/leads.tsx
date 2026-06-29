"use client"

import * as React from "react"
import { Users, Plus, LayoutGrid, List, Star, Phone, Mail, MoreHorizontal, Building2, MapPin, Trash2, Eye } from "lucide-react"
import { motion } from "framer-motion"
import { toast } from "sonner"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ModuleContainer } from "@/components/crm/module-container"
import { PageHeader } from "@/components/ui/page-header"
import { DataTable, type Column } from "@/components/crm/data-table"
import { KanbanBoard, type KanbanColumn } from "@/components/crm/kanban-board"
import { StatusBadge } from "@/components/ui/status-badge"
import { Skeleton } from "@/components/ui/skeleton"
import { leadStatusTone, scoreTone, formatCurrency, formatRelative, initials, colorFromString } from "@/lib/format"
import { cn } from "@/lib/utils"

interface Lead {
  id: string
  firstName: string
  lastName: string
  email: string
  phone: string | null
  company: string | null
  title: string | null
  source: string
  status: string
  score: number
  estimatedValue: number
  industry: string | null
  country: string | null
  city: string | null
  notes: string | null
  ownerId: string | null
  tags: string | null
  lastContacted: string | null
  createdAt: string
}

const STAGES = ["New", "Contacted", "Qualified", "Proposal", "Negotiation"]
const SOURCES = ["Website", "Referral", "Cold Call", "LinkedIn", "Event", "Email Campaign", "Google Ads", "Trade Show", "Partner"]

export function LeadsModule() {
  const [leads, setLeads] = React.useState<Lead[]>([])
  const [loading, setLoading] = React.useState(true)
  const [view, setView] = React.useState<"kanban" | "table">("kanban")
  const [createOpen, setCreateOpen] = React.useState(false)

  const load = React.useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/leads")
      if (res.ok) setLeads(await res.json())
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => { load() }, [load])

  const moveLead = async (id: string, _from: string, to: string) => {
    const prev = leads
    setLeads((ls) => ls.map((l) => (l.id === id ? { ...l, status: to } : l)))
    try {
      await fetch(`/api/leads/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: to }) })
      toast.success(`Lead moved to ${to}`)
    } catch {
      setLeads(prev)
      toast.error("Failed to update lead")
    }
  }

  const deleteLead = async (id: string) => {
    const prev = leads
    setLeads((ls) => ls.filter((l) => l.id !== id))
    try {
      await fetch(`/api/leads/${id}`, { method: "DELETE" })
      toast.success("Lead deleted")
    } catch {
      setLeads(prev)
      toast.error("Failed to delete")
    }
  }

  const columns: KanbanColumn<Lead>[] = STAGES.map((stage) => ({
    id: stage,
    title: stage,
    color: stage === "Negotiation" ? "bg-primary" : stage === "Proposal" ? "bg-sky-500" : stage === "Qualified" ? "bg-amber-500" : stage === "Contacted" ? "bg-violet-500" : "bg-muted-foreground",
    items: leads.filter((l) => l.status === stage),
  }))

  const tableColumns: Column<Lead>[] = [
    {
      key: "name", header: "Lead", sortable: true, sortValue: (r) => `${r.firstName} ${r.lastName}`,
      cell: (r) => (
        <div className="flex items-center gap-2.5 min-w-0">
          <Avatar className="h-8 w-8 shrink-0">
            <AvatarFallback className={cn("text-[10px] font-semibold", colorFromString(`${r.firstName} ${r.lastName}`))}>
              {initials(`${r.firstName} ${r.lastName}`)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="text-sm font-medium truncate">{r.firstName} {r.lastName}</p>
            <p className="text-xs text-muted-foreground truncate">{r.email}</p>
          </div>
        </div>
      ),
    },
    { key: "company", header: "Company", sortable: true, sortValue: (r) => r.company || "", cell: (r) => <span className="text-sm">{r.company || "—"}</span> },
    { key: "source", header: "Source", cell: (r) => <Badge variant="outline" className="text-[10px]">{r.source}</Badge> },
    {
      key: "score", header: "Score", sortable: true, sortValue: (r) => r.score,
      cell: (r) => (
        <div className="flex items-center gap-2 w-24">
          <Progress value={r.score} className="h-1.5" />
          <span className="text-xs font-medium tabular-nums w-7">{r.score}</span>
        </div>
      ),
    },
    { key: "value", header: "Est. Value", sortable: true, sortValue: (r) => r.estimatedValue, cell: (r) => <span className="text-sm font-medium tabular-nums">{formatCurrency(r.estimatedValue, "USD", true)}</span> },
    { key: "status", header: "Status", cell: (r) => <StatusBadge tone={leadStatusTone(r.status)} dot>{r.status}</StatusBadge> },
    { key: "contacted", header: "Last Contact", sortable: true, sortValue: (r) => r.lastContacted || "", cell: (r) => <span className="text-xs text-muted-foreground">{r.lastContacted ? formatRelative(r.lastContacted) : "Never"}</span> },
  ]

  return (
    <ModuleContainer>
      <PageHeader
        title="Lead Management"
        description="Capture, score, and nurture leads through your funnel"
        icon={Users}
        actions={
          <>
            <Tabs value={view} onValueChange={(v) => setView(v as "kanban" | "table")}>
              <TabsList className="h-9">
                <TabsTrigger value="kanban" className="text-xs gap-1.5"><LayoutGrid className="h-3.5 w-3.5" /> Board</TabsTrigger>
                <TabsTrigger value="table" className="text-xs gap-1.5"><List className="h-3.5 w-3.5" /> Table</TabsTrigger>
              </TabsList>
            </Tabs>
            <Button size="sm" className="gradient-brand text-white shadow-brand gap-1.5" onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" /> New Lead
            </Button>
          </>
        }
      />

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {STAGES.map((s) => {
          const count = leads.filter((l) => l.status === s).length
          const value = leads.filter((l) => l.status === s).reduce((sum, l) => sum + l.estimatedValue, 0)
          return (
            <Card key={s} className="p-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">{s}</span>
                <StatusBadge tone={leadStatusTone(s)} size="sm">{count}</StatusBadge>
              </div>
              <p className="mt-1 text-lg font-bold tabular-nums">{formatCurrency(value, "USD", true)}</p>
            </Card>
          )
        })}
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)}</div>
      ) : view === "kanban" ? (
        <KanbanBoard
          columns={columns}
          onMove={moveLead}
          renderItem={(lead) => <LeadCard lead={lead} onDelete={deleteLead} />}
          renderColumnHeader={(col) => (
            <div className="flex items-center justify-between px-3 py-2.5 border-b border-border/50 bg-muted/30">
              <div className="flex items-center gap-2">
                <span className={cn("h-2 w-2 rounded-full", col.color)} />
                <span className="text-sm font-semibold">{col.title}</span>
                <Badge variant="secondary" className="text-[10px] h-4 px-1.5">{col.items.length}</Badge>
              </div>
              <span className="text-xs text-muted-foreground tabular-nums">{formatCurrency(col.items.reduce((s, l) => s + l.estimatedValue, 0), "USD", true)}</span>
            </div>
          )}
        />
      ) : (
        <DataTable
          columns={tableColumns}
          data={leads}
          searchKeys={["firstName", "lastName", "email", "company"]}
          searchPlaceholder="Search leads…"
          pageSize={12}
          loading={loading}
          rowActions={(lead) => (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-7 w-7"><MoreHorizontal className="h-4 w-4" /></Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem><Eye className="h-3.5 w-3.5 mr-2" /> View details</DropdownMenuItem>
                <DropdownMenuItem><Phone className="h-3.5 w-3.5 mr-2" /> Log call</DropdownMenuItem>
                <DropdownMenuItem><Mail className="h-3.5 w-3.5 mr-2" /> Send email</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-rose-600" onClick={() => deleteLead(lead.id)}><Trash2 className="h-3.5 w-3.5 mr-2" /> Delete</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        />
      )}

      <CreateLeadDialog open={createOpen} onOpenChange={setCreateOpen} onCreated={load} />
    </ModuleContainer>
  )
}

function LeadCard({ lead, onDelete }: { lead: Lead; onDelete: (id: string) => void }) {
  return (
    <motion.div layout className="group cursor-grab active:cursor-grabbing rounded-lg border border-border/60 bg-card p-3 shadow-sm transition-all hover:shadow-md hover:border-primary/30">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Avatar className="h-7 w-7 shrink-0">
            <AvatarFallback className={cn("text-[9px] font-semibold", colorFromString(`${lead.firstName} ${lead.lastName}`))}>
              {initials(`${lead.firstName} ${lead.lastName}`)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="text-xs font-semibold truncate">{lead.firstName} {lead.lastName}</p>
            <p className="text-[10px] text-muted-foreground truncate">{lead.company || lead.title || "—"}</p>
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="opacity-0 group-hover:opacity-100 transition-opacity"><MoreHorizontal className="h-3.5 w-3.5 text-muted-foreground" /></button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-40">
            <DropdownMenuItem className="text-rose-600 text-xs" onClick={() => onDelete(lead.id)}><Trash2 className="h-3 w-3 mr-2" /> Delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div className="mt-2 flex items-center gap-2">
        <div className="flex items-center gap-1 w-full">
          <Star className={cn("h-3 w-3", lead.score >= 70 ? "fill-amber-400 text-amber-400" : "text-muted-foreground/40")} />
          <Progress value={lead.score} className="h-1 flex-1" />
          <span className="text-[10px] font-medium tabular-nums">{lead.score}</span>
        </div>
      </div>
      <div className="mt-2 flex items-center justify-between">
        <span className="text-xs font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">{formatCurrency(lead.estimatedValue, "USD", true)}</span>
        <Badge variant="outline" className="text-[9px] py-0 px-1.5">{lead.source}</Badge>
      </div>
      {(lead.city || lead.country) && (
        <div className="mt-1.5 flex items-center gap-1 text-[10px] text-muted-foreground">
          <MapPin className="h-2.5 w-2.5" /> {lead.city}{lead.city && lead.country ? ", " : ""}{lead.country}
        </div>
      )}
    </motion.div>
  )
}

function CreateLeadDialog({ open, onOpenChange, onCreated }: { open: boolean; onOpenChange: (v: boolean) => void; onCreated: () => void }) {
  const [saving, setSaving] = React.useState(false)
  const [form, setForm] = React.useState({ firstName: "", lastName: "", email: "", phone: "", company: "", title: "", source: "Website", status: "New", estimatedValue: 0, industry: "", notes: "" })

  const submit = async () => {
    if (!form.firstName || !form.lastName || !form.email) {
      toast.error("First name, last name, and email are required")
      return
    }
    setSaving(true)
    try {
      const res = await fetch("/api/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, score: Math.floor(Math.random() * 40) + 10 }) })
      if (!res.ok) throw new Error()
      toast.success("Lead created successfully")
      setForm({ firstName: "", lastName: "", email: "", phone: "", company: "", title: "", source: "Website", status: "New", estimatedValue: 0, industry: "", notes: "" })
      onOpenChange(false)
      onCreated()
    } catch {
      toast.error("Failed to create lead")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Lead</DialogTitle>
          <DialogDescription>Add a new prospect to your pipeline</DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 py-2">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label className="text-xs">First Name *</Label><Input value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} placeholder="James" /></div>
            <div className="space-y-1.5"><Label className="text-xs">Last Name *</Label><Input value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} placeholder="Anderson" /></div>
          </div>
          <div className="space-y-1.5"><Label className="text-xs">Email *</Label><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="james@company.com" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label className="text-xs">Phone</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+1 555-0100" /></div>
            <div className="space-y-1.5"><Label className="text-xs">Company</Label><Input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="Acme Inc" /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label className="text-xs">Title</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="VP Sales" /></div>
            <div className="space-y-1.5"><Label className="text-xs">Industry</Label><Input value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} placeholder="Technology" /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Source</Label>
              <Select value={form.source} onValueChange={(v) => setForm({ ...form, source: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{SOURCES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Status</Label>
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{STAGES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}<SelectItem value="Won">Won</SelectItem><SelectItem value="Lost">Lost</SelectItem></SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5"><Label className="text-xs">Estimated Value ($)</Label><Input type="number" value={form.estimatedValue} onChange={(e) => setForm({ ...form, estimatedValue: Number(e.target.value) })} placeholder="50000" /></div>
          <div className="space-y-1.5"><Label className="text-xs">Notes</Label><Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Initial notes about this lead…" rows={2} /></div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={submit} disabled={saving} className="gradient-brand text-white">{saving ? "Creating…" : "Create Lead"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
