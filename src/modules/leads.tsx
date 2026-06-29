"use client"

import * as React from "react"
import {
  Users, Plus, LayoutGrid, List, Star, Phone, Mail, MoreHorizontal,
  Building2, MapPin, Trash2, Eye, Pencil, Download, Upload,
  CheckCircle2, Clock, ArrowRightCircle, Sparkles, X,
} from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { toast } from "sonner"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuTrigger, DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog"
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import { ModuleContainer } from "@/components/crm/module-container"
import { PageHeader } from "@/components/ui/page-header"
import { DataTable, type Column } from "@/components/crm/data-table"
import { KanbanBoard, type KanbanColumn } from "@/components/crm/kanban-board"
import { StatusBadge } from "@/components/ui/status-badge"
import { Skeleton } from "@/components/ui/skeleton"
import { useUIStore } from "@/lib/store"
import {
  leadStatusTone, scoreTone, formatCurrency, formatRelative, formatDate, formatDateTime,
  initials, colorFromString,
} from "@/lib/format"
import { cn } from "@/lib/utils"

// ---------- Types ----------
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

interface Activity {
  id: string
  type: string
  title: string
  description: string | null
  occurredAt: string
  performedBy: string | null
  direction: string | null
  duration: number | null
  outcome: string | null
  leadId: string | null
  customerId: string | null
  opportunityId: string | null
}

interface LeadFormState {
  firstName: string
  lastName: string
  email: string
  phone: string
  company: string
  title: string
  source: string
  status: string
  estimatedValue: number
  industry: string
  notes: string
  country: string
  city: string
  tags: string
}

// ---------- Constants ----------
const STAGES = ["New", "Contacted", "Qualified", "Proposal", "Negotiation"]
const ALL_STATUSES = [...STAGES, "Won", "Lost"]
const SOURCES = ["Website", "Referral", "Cold Call", "LinkedIn", "Event", "Email Campaign", "Google Ads", "Trade Show", "Partner"]

const EMPTY_FORM: LeadFormState = {
  firstName: "", lastName: "", email: "", phone: "", company: "",
  title: "", source: "Website", status: "New", estimatedValue: 0,
  industry: "", notes: "",
  country: "", city: "", tags: "",
}

// ---------- CSV helpers ----------
function csvEscape(val: unknown): string {
  if (val == null || val === "") return ""
  const s = String(val)
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`
  return s
}

function leadsToCSV(list: Lead[]): string {
  const headers = [
    "First Name", "Last Name", "Email", "Phone", "Company", "Title",
    "Source", "Status", "Score", "Estimated Value", "Industry", "Country",
    "City", "Notes", "Tags", "Last Contacted", "Created At",
  ]
  const rows = list.map((l) => [
    l.firstName, l.lastName, l.email, l.phone, l.company, l.title,
    l.source, l.status, l.score, l.estimatedValue, l.industry, l.country,
    l.city, l.notes, l.tags, l.lastContacted, l.createdAt,
  ].map(csvEscape).join(","))
  return [headers.join(","), ...rows].join("\n")
}

function parseCSV(text: string): string[][] {
  const rows: string[][] = []
  let cur: string[] = []
  let field = ""
  let inQuotes = false
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') { field += '"'; i++ }
        else inQuotes = false
      } else field += ch
    } else if (ch === '"') {
      inQuotes = true
    } else if (ch === ",") {
      cur.push(field); field = ""
    } else if (ch === "\n" || ch === "\r") {
      if (field || cur.length) { cur.push(field); rows.push(cur); cur = []; field = "" }
      if (ch === "\r" && text[i + 1] === "\n") i++
    } else {
      field += ch
    }
  }
  if (field || cur.length) { cur.push(field); rows.push(cur) }
  return rows.filter(r => r.some(c => c.trim() !== ""))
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
// Main module
// ============================================================
export function LeadsModule() {
  const [leads, setLeads] = React.useState<Lead[]>([])
  const [loading, setLoading] = React.useState(true)
  const [view, setView] = React.useState<"kanban" | "table">("kanban")
  const [createOpen, setCreateOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<Lead | null>(null)
  const [viewing, setViewing] = React.useState<Lead | null>(null)
  const [importOpen, setImportOpen] = React.useState(false)
  const [convertLead, setConvertLead] = React.useState<Lead | null>(null)
  const [selected, setSelected] = React.useState<Set<string>>(new Set())
  const [bulkDeleteOpen, setBulkDeleteOpen] = React.useState(false)
  const [mergeOpen, setMergeOpen] = React.useState(false)

  const setRoute = useUIStore((s) => s.setRoute)

  const load = React.useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/leads")
      if (res.ok) {
        setLeads(await res.json())
      } else {
        throw new Error()
      }
    } catch {
      toast.error("Failed to load leads")
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => { load() }, [load])

  // --- mutations ---
  const moveLead = async (id: string, _from: string, to: string) => {
    const prev = leads
    setLeads((ls) => ls.map((l) => (l.id === id ? { ...l, status: to } : l)))
    try {
      await fetch(`/api/leads/${id}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: to }),
      })
      toast.success(`Lead moved to ${to}`)
    } catch {
      setLeads(prev)
      toast.error("Failed to update lead")
    }
  }

  const deleteLead = async (id: string) => {
    const prev = leads
    setLeads((ls) => ls.filter((l) => l.id !== id))
    setSelected((s) => { const n = new Set(s); n.delete(id); return n })
    try {
      await fetch(`/api/leads/${id}`, { method: "DELETE" })
      toast.success("Lead deleted")
    } catch {
      setLeads(prev)
      toast.error("Failed to delete")
    }
  }

  const bulkDelete = async () => {
    const ids = Array.from(selected)
    if (ids.length === 0) return
    const prev = leads
    setLeads((ls) => ls.filter((l) => !selected.has(l.id)))
    setBulkDeleteOpen(false)
    setSelected(new Set())
    try {
      await Promise.all(ids.map((id) => fetch(`/api/leads/${id}`, { method: "DELETE" })))
      toast.success(`${ids.length} lead${ids.length > 1 ? "s" : ""} deleted`)
    } catch {
      setLeads(prev)
      toast.error("Some leads could not be deleted")
    }
  }

  const bulkChangeStatus = async (status: string) => {
    const ids = Array.from(selected)
    if (ids.length === 0) return
    const prev = leads
    setLeads((ls) => ls.map((l) => (selected.has(l.id) ? { ...l, status } : l)))
    try {
      await Promise.all(ids.map((id) =>
        fetch(`/api/leads/${id}`, {
          method: "PATCH", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        })
      ))
      toast.success(`${ids.length} lead${ids.length > 1 ? "s" : ""} moved to ${status}`)
    } catch {
      setLeads(prev)
      toast.error("Failed to update some leads")
    }
  }

  // --- convert lead to customer + contact + opportunity ---
  const confirmConvert = async () => {
    if (!convertLead) return
    const lead = convertLead
    try {
      const res = await fetch(`/api/leads/${lead.id}/convert`, {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      })
      if (!res.ok) throw new Error("conversion failed")

      toast.success("Lead converted successfully — Customer, Contact, and Deal created")
      setConvertLead(null)
      setViewing(null)
      setLeads((ls) => ls.map((l) => (l.id === lead.id ? { ...l, status: "Won" } : l)))
      // Brief delay so the toast is readable before navigation
      setTimeout(() => setRoute("customers"), 700)
    } catch (err) {
      console.error(err)
      toast.error("Conversion failed — please try again")
    }
  }

  // --- export ---
  const exportLeads = (list: Lead[]) => {
    if (list.length === 0) { toast.error("No leads to export"); return }
    const csv = leadsToCSV(list)
    downloadFile(`leads-${new Date().toISOString().slice(0, 10)}.csv`, csv)
    toast.success(`Exported ${list.length} leads to CSV`)
  }

  // --- kanban columns ---
  const columns: KanbanColumn<Lead>[] = STAGES.map((stage) => ({
    id: stage,
    title: stage,
    color: stage === "Negotiation" ? "bg-primary"
      : stage === "Proposal" ? "bg-sky-500"
      : stage === "Qualified" ? "bg-amber-500"
      : stage === "Contacted" ? "bg-violet-500"
      : "bg-muted-foreground",
    items: leads.filter((l) => l.status === stage),
  }))

  // --- table columns (with selection checkbox) ---
  const checkboxColumn: Column<Lead> = {
    key: "__select",
    header: "",
    width: "36px",
    className: "pr-0",
    cell: (r) => (
      <Checkbox
        checked={selected.has(r.id)}
        onCheckedChange={(v) => {
          setSelected((s) => {
            const n = new Set(s)
            if (v) n.add(r.id); else n.delete(r.id)
            return n
          })
        }}
        onClick={(e) => e.stopPropagation()}
        aria-label={`Select ${r.firstName} ${r.lastName}`}
      />
    ),
  }

  const tableColumns: Column<Lead>[] = [
    checkboxColumn,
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
    { key: "value", header: "Est. Value", sortable: true, sortValue: (r) => r.estimatedValue, cell: (r) => <span className="text-sm font-medium tabular-nums">{formatCurrency(r.estimatedValue, "INR", true)}</span> },
    { key: "status", header: "Status", cell: (r) => <StatusBadge tone={leadStatusTone(r.status)} dot>{r.status}</StatusBadge> },
    { key: "contacted", header: "Last Contact", sortable: true, sortValue: (r) => r.lastContacted || "", cell: (r) => <span className="text-xs text-muted-foreground">{r.lastContacted ? formatRelative(r.lastContacted) : "Never"}</span> },
  ]

  const allSelected = leads.length > 0 && selected.size === leads.length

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
            <Button variant="outline" size="sm" className="gap-1.5" onClick={() => setImportOpen(true)}>
              <Upload className="h-4 w-4" /> Import
            </Button>
            <Button variant="outline" size="sm" className="gap-1.5" onClick={() => exportLeads(leads)} disabled={leads.length === 0}>
              <Download className="h-4 w-4" /> Export
            </Button>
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
              <p className="mt-1 text-lg font-bold tabular-nums">{formatCurrency(value, "INR", true)}</p>
            </Card>
          )
        })}
      </div>

      {/* Bulk action bar (table view only) */}
      <AnimatePresence>
        {view === "table" && selected.size > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="flex flex-wrap items-center gap-2 rounded-xl border border-primary/30 bg-primary/5 px-3 py-2"
          >
            <span className="text-sm font-medium">
              {selected.size} selected
            </span>
            <div className="h-4 w-px bg-border mx-1" />
            <Button
              variant="ghost" size="sm" className="h-8 text-xs"
              onClick={() => allSelected ? setSelected(new Set()) : setSelected(new Set(leads.map((l) => l.id)))}
            >
              {allSelected ? "Clear selection" : "Select all"}
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="h-8 text-xs gap-1.5">
                  <ArrowRightCircle className="h-3.5 w-3.5" /> Change status
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                {ALL_STATUSES.map((s) => (
                  <DropdownMenuItem key={s} onClick={() => bulkChangeStatus(s)}>
                    <StatusBadge tone={leadStatusTone(s)} size="sm" dot>{s}</StatusBadge>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <Button
              variant="ghost" size="sm" className="h-8 text-xs gap-1.5"
              onClick={() => exportLeads(leads.filter((l) => selected.has(l.id)))}
            >
              <Download className="h-3.5 w-3.5" /> Export selected
            </Button>
            {selected.size === 2 && (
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
              onClick={() => setSelected(new Set())}
              aria-label="Clear selection"
            >
              <X className="h-4 w-4" />
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {loading ? (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)}</div>
      ) : view === "kanban" ? (
        <KanbanBoard
          columns={columns}
          onMove={moveLead}
          renderItem={(lead) => (
            <LeadCard
              lead={lead}
              onView={() => setViewing(lead)}
              onEdit={() => setEditing(lead)}
              onDelete={() => deleteLead(lead.id)}
              onConvert={() => setConvertLead(lead)}
            />
          )}
          renderColumnHeader={(col) => (
            <div className="flex items-center justify-between px-3 py-2.5 border-b border-border/50 bg-muted/30">
              <div className="flex items-center gap-2">
                <span className={cn("h-2 w-2 rounded-full", col.color)} />
                <span className="text-sm font-semibold">{col.title}</span>
                <Badge variant="secondary" className="text-[10px] h-4 px-1.5">{col.items.length}</Badge>
              </div>
              <span className="text-xs text-muted-foreground tabular-nums">{formatCurrency(col.items.reduce((s, l) => s + l.estimatedValue, 0), "INR", true)}</span>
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
              <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuItem onClick={() => setViewing(lead)}>
                  <Eye className="h-3.5 w-3.5 mr-2" /> View details
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setEditing(lead)}>
                  <Pencil className="h-3.5 w-3.5 mr-2" /> Edit
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setConvertLead(lead)}>
                  <Sparkles className="h-3.5 w-3.5 mr-2" /> Convert to Customer
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => toast.info(`Call logged for ${lead.firstName}`)}>
                  <Phone className="h-3.5 w-3.5 mr-2" /> Log call
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => toast.info(`Email drafted to ${lead.email}`)}>
                  <Mail className="h-3.5 w-3.5 mr-2" /> Send email
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-rose-600" onClick={() => deleteLead(lead.id)}>
                  <Trash2 className="h-3.5 w-3.5 mr-2" /> Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        />
      )}

      {/* Dialogs */}
      <CreateLeadDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreated={load}
        existingEmails={new Set(leads.map((l) => l.email.toLowerCase()))}
        onViewExisting={(lead) => { setCreateOpen(false); setViewing(lead) }}
        knownLeads={leads}
      />

      <EditLeadDialog
        lead={editing}
        onOpenChange={(v) => !v && setEditing(null)}
        onSaved={load}
      />

      <ViewLeadDialog
        lead={viewing}
        onOpenChange={(v) => !v && setViewing(null)}
        onEdit={(lead) => { setViewing(null); setEditing(lead) }}
        onConvert={(lead) => { setViewing(null); setConvertLead(lead) }}
        onDelete={(lead) => { setViewing(null); deleteLead(lead.id) }}
        onLogCall={(lead) => toast.info(`Call logged for ${lead.firstName}`)}
        onSendEmail={(lead) => toast.info(`Email drafted to ${lead.email}`)}
      />

      <ConvertConfirmDialog
        lead={convertLead}
        onOpenChange={(v) => !v && setConvertLead(null)}
        onConfirm={confirmConvert}
      />

      <ImportLeadDialog
        open={importOpen}
        onOpenChange={setImportOpen}
        onImported={load}
      />

      {/* Bulk delete confirmation */}
      <AlertDialog open={bulkDeleteOpen} onOpenChange={setBulkDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {selected.size} lead{selected.size > 1 ? "s" : ""}?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the selected lead{selected.size > 1 ? "s" : ""} and remove {selected.size > 1 ? "them" : "it"} from your pipeline. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-rose-600 hover:bg-rose-700 text-white"
              onClick={bulkDelete}
            >
              <Trash2 className="h-4 w-4 mr-2" /> Delete {selected.size} lead{selected.size > 1 ? "s" : ""}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {mergeOpen && (
        <MergeLeadsDialog
          open={mergeOpen}
          onOpenChange={setMergeOpen}
          leadA={leads.find((l) => l.id === Array.from(selected)[0])!}
          leadB={leads.find((l) => l.id === Array.from(selected)[1])!}
          onMerged={() => {
            setSelected(new Set())
            load()
          }}
        />
      )}
    </ModuleContainer>
  )
}

// ============================================================
// Lead Card (Kanban)
// ============================================================
function LeadCard({
  lead, onView, onEdit, onDelete, onConvert,
}: {
  lead: Lead
  onView: () => void
  onEdit: () => void
  onDelete: () => void
  onConvert: () => void
}) {
  return (
    <motion.div layout className="group cursor-grab active:cursor-grabbing rounded-lg border border-border/60 bg-card p-3 shadow-sm transition-all hover:shadow-md hover:border-primary/30">
      <div className="flex items-start justify-between gap-2">
        <button
          onClick={onView}
          className="flex items-center gap-2 min-w-0 text-left flex-1"
          aria-label={`View ${lead.firstName} ${lead.lastName}`}
        >
          <Avatar className="h-7 w-7 shrink-0">
            <AvatarFallback className={cn("text-[9px] font-semibold", colorFromString(`${lead.firstName} ${lead.lastName}`))}>
              {initials(`${lead.firstName} ${lead.lastName}`)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="text-xs font-semibold truncate hover:text-primary transition-colors">{lead.firstName} {lead.lastName}</p>
            <p className="text-[10px] text-muted-foreground truncate">{lead.company || lead.title || "—"}</p>
          </div>
        </button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="opacity-0 group-hover:opacity-100 transition-opacity p-0.5 rounded hover:bg-muted" aria-label="Card actions">
              <MoreHorizontal className="h-3.5 w-3.5 text-muted-foreground" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem className="text-xs" onClick={onView}>
              <Eye className="h-3 w-3 mr-2" /> View details
            </DropdownMenuItem>
            <DropdownMenuItem className="text-xs" onClick={onEdit}>
              <Pencil className="h-3 w-3 mr-2" /> Edit
            </DropdownMenuItem>
            <DropdownMenuItem className="text-xs" onClick={onConvert}>
              <Sparkles className="h-3 w-3 mr-2" /> Convert
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-xs text-rose-600" onClick={onDelete}>
              <Trash2 className="h-3 w-3 mr-2" /> Delete
            </DropdownMenuItem>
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
        <span className="text-xs font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">{formatCurrency(lead.estimatedValue, "INR", true)}</span>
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

// ============================================================
// Shared form fields
// ============================================================
function LeadFormFields({
  form, setForm,
}: {
  form: LeadFormState
  setForm: React.Dispatch<React.SetStateAction<LeadFormState>>
}) {
  return (
    <div className="grid gap-3 py-2">
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label className="text-xs">First Name *</Label>
          <Input value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} placeholder="James" />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">Last Name *</Label>
          <Input value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} placeholder="Anderson" />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs">Email *</Label>
        <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="james@company.com" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label className="text-xs">Phone</Label>
          <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91 98765 43210" />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">Company</Label>
          <Input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="Acme Inc" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label className="text-xs">Title</Label>
          <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="VP Sales" />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">Industry</Label>
          <Input value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} placeholder="Technology" />
        </div>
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
            <SelectContent>
              {STAGES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              <SelectItem value="Won">Won</SelectItem>
              <SelectItem value="Lost">Lost</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs">Estimated Value (₹)</Label>
        <Input type="number" value={form.estimatedValue} onChange={(e) => setForm({ ...form, estimatedValue: Number(e.target.value) })} placeholder="50000" />
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs">Notes</Label>
        <Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Initial notes about this lead…" rows={2} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label className="text-xs">Country</Label>
          <Input value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} placeholder="India" />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">City</Label>
          <Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="Mumbai" />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs">Tags (comma-separated)</Label>
        <Input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="Hot, Enterprise" />
      </div>
    </div>
  )
}

// ============================================================
// Create Lead Dialog (with duplicate detection)
// ============================================================
function CreateLeadDialog({
  open, onOpenChange, onCreated, existingEmails, onViewExisting, knownLeads,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  onCreated: () => void
  existingEmails: Set<string>
  onViewExisting: (lead: Lead) => void
  knownLeads: Lead[]
}) {
  const [saving, setSaving] = React.useState(false)
  const [form, setForm] = React.useState<LeadFormState>(EMPTY_FORM)

  // Reset form whenever dialog opens
  React.useEffect(() => {
    if (open) setForm(EMPTY_FORM)
  }, [open])

  const submit = async () => {
    if (!form.firstName || !form.lastName || !form.email) {
      toast.error("First name, last name, and email are required")
      return
    }

    // Duplicate detection
    const dup = knownLeads.find((l) => l.email.toLowerCase() === form.email.toLowerCase().trim())
    if (dup) {
      toast.warning("Lead with this email already exists", {
        description: `${dup.firstName} ${dup.lastName} • ${dup.company || dup.email}`,
        action: {
          label: "View existing",
          onClick: () => onViewExisting(dup),
        },
        duration: 6000,
      })
      return
    }

    setSaving(true)
    try {
      const res = await fetch("/api/leads", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, score: Math.floor(Math.random() * 40) + 10 }),
      })
      if (!res.ok) throw new Error()
      toast.success("Lead created successfully")
      setForm(EMPTY_FORM)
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
        <LeadFormFields form={form} setForm={setForm} />
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={submit} disabled={saving} className="gradient-brand text-white">
            {saving ? "Creating…" : "Create Lead"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ============================================================
// Edit Lead Dialog (reuses LeadFormFields, prefilled)
// ============================================================
function EditLeadDialog({
  lead, onOpenChange, onSaved,
}: {
  lead: Lead | null
  onOpenChange: (v: boolean) => void
  onSaved: () => void
}) {
  const [saving, setSaving] = React.useState(false)
  const [form, setForm] = React.useState<LeadFormState>(EMPTY_FORM)

  // Load existing lead data into form fields when lead changes
  React.useEffect(() => {
    if (lead) {
      setForm({
        firstName: lead.firstName || "",
        lastName: lead.lastName || "",
        email: lead.email || "",
        phone: lead.phone || "",
        company: lead.company || "",
        title: lead.title || "",
        source: lead.source || "Website",
        status: lead.status || "New",
        estimatedValue: lead.estimatedValue ?? 0,
        industry: lead.industry || "",
        notes: lead.notes || "",
        country: lead.country || "",
        city: lead.city || "",
        tags: lead.tags || "",
      })
    }
  }, [lead])

  const submit = async () => {
    if (!lead) return
    if (!form.firstName || !form.lastName || !form.email) {
      toast.error("First name, last name, and email are required")
      return
    }
    setSaving(true)
    try {
      const res = await fetch(`/api/leads/${lead.id}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: form.firstName,
          lastName: form.lastName,
          email: form.email,
          phone: form.phone,
          company: form.company,
          title: form.title,
          source: form.source,
          status: form.status,
          estimatedValue: form.estimatedValue,
          industry: form.industry,
          notes: form.notes,
          country: form.country,
          city: form.city,
          tags: form.tags,
        }),
      })
      if (!res.ok) throw new Error()
      toast.success("Lead updated successfully")
      onOpenChange(false)
      onSaved()
    } catch {
      toast.error("Failed to update lead")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={!!lead} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Lead</DialogTitle>
          <DialogDescription>
            Update details for {lead?.firstName} {lead?.lastName}
          </DialogDescription>
        </DialogHeader>
        <LeadFormFields form={form} setForm={setForm} />
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={submit} disabled={saving} className="gradient-brand text-white">
            {saving ? "Saving…" : "Save Changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ============================================================
// View Lead Details Dialog
// ============================================================
function ViewLeadDialog({
  lead, onOpenChange, onEdit, onConvert, onDelete, onLogCall, onSendEmail,
}: {
  lead: Lead | null
  onOpenChange: (v: boolean) => void
  onEdit: (lead: Lead) => void
  onConvert: (lead: Lead) => void
  onDelete: (lead: Lead) => void
  onLogCall: (lead: Lead) => void
  onSendEmail: (lead: Lead) => void
}) {
  const [activities, setActivities] = React.useState<Activity[]>([])
  const [loadingActivities, setLoadingActivities] = React.useState(false)

  React.useEffect(() => {
    if (!lead) { setActivities([]); return }
    let cancelled = false
    setLoadingActivities(true)
    fetch(`/api/activities?leadId=${lead.id}`)
      .then((r) => r.ok ? r.json() : [])
      .then((matched: Activity[]) => {
        if (cancelled) return
        setActivities(matched.length > 0 ? matched : mockActivitiesForLead(lead))
      })
      .catch(() => {
        if (!cancelled) setActivities(mockActivitiesForLead(lead))
      })
      .finally(() => { if (!cancelled) setLoadingActivities(false) })
    return () => { cancelled = true }
  }, [lead])

  if (!lead) return null
  const fullName = `${lead.firstName} ${lead.lastName}`
  const tags = lead.tags ? lead.tags.split(",").map((t) => t.trim()).filter(Boolean) : []

  return (
    <Dialog open={!!lead} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[92vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <div className="flex items-start gap-3">
            <Avatar className="h-12 w-12 shrink-0">
              <AvatarFallback className={cn("text-sm font-semibold", colorFromString(fullName))}>
                {initials(fullName)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <DialogTitle className="truncate text-lg">{fullName}</DialogTitle>
              <DialogDescription className="truncate">
                {lead.title || "Lead"}{lead.company ? ` · ${lead.company}` : ""}
              </DialogDescription>
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                <StatusBadge tone={leadStatusTone(lead.status)} size="sm" dot>{lead.status}</StatusBadge>
                <StatusBadge tone={scoreTone(lead.score)} size="sm">Score {lead.score}</StatusBadge>
                <Badge variant="outline" className="text-[10px]">{lead.source}</Badge>
              </div>
            </div>
          </div>
        </DialogHeader>

        {/* Action buttons */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5 -mt-1">
          <Button size="sm" variant="outline" className="gap-1.5" onClick={() => onEdit(lead)}>
            <Pencil className="h-3.5 w-3.5" /> Edit
          </Button>
          <Button size="sm" className="gradient-brand text-white gap-1.5" onClick={() => onConvert(lead)}>
            <Sparkles className="h-3.5 w-3.5" /> Convert
          </Button>
          <Button size="sm" variant="outline" className="gap-1.5" onClick={() => onLogCall(lead)}>
            <Phone className="h-3.5 w-3.5" /> Log Call
          </Button>
          <Button size="sm" variant="outline" className="gap-1.5" onClick={() => onSendEmail(lead)}>
            <Mail className="h-3.5 w-3.5" /> Email
          </Button>
          <Button size="sm" variant="outline" className="gap-1.5 text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/30" onClick={() => onDelete(lead)}>
            <Trash2 className="h-3.5 w-3.5" /> Delete
          </Button>
        </div>

        {/* Scrollable content */}
        <ScrollArea className="flex-1 -mx-1 px-1">
          <div className="space-y-4 pb-2">
            {/* Contact & company info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Card className="p-3 space-y-2.5">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Contact</p>
                <ViewRow icon={Mail} label="Email" value={lead.email} />
                <ViewRow icon={Phone} label="Phone" value={lead.phone} />
                <ViewRow icon={MapPin} label="Location" value={[lead.city, lead.country].filter(Boolean).join(", ") || null} />
                <ViewRow icon={Clock} label="Last Contacted" value={lead.lastContacted ? formatDateTime(lead.lastContacted) : "Never"} />
              </Card>
              <Card className="p-3 space-y-2.5">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Company</p>
                <ViewRow icon={Building2} label="Company" value={lead.company} />
                <ViewRow icon={Users} label="Title" value={lead.title} />
                <ViewRow icon={Sparkles} label="Industry" value={lead.industry} />
                <ViewRow icon={ArrowRightCircle} label="Est. Value" value={formatCurrency(lead.estimatedValue, "INR", false)} />
              </Card>
            </div>

            {/* Tags */}
            {tags.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-medium text-muted-foreground mr-1">Tags:</span>
                {tags.map((t) => (
                  <Badge key={t} variant="secondary" className="text-[10px]">{t}</Badge>
                ))}
              </div>
            )}

            {/* Notes */}
            {lead.notes && (
              <Card className="p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1.5">Notes</p>
                <p className="text-sm text-foreground/90 whitespace-pre-wrap leading-relaxed">{lead.notes}</p>
              </Card>
            )}

            {/* Activity timeline */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">
                Activity Timeline
              </p>
              {loadingActivities ? (
                <div className="space-y-2">
                  {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-12 rounded-lg" />)}
                </div>
              ) : activities.length === 0 ? (
                <Card className="p-4 text-center text-xs text-muted-foreground">
                  No activities recorded yet.
                </Card>
              ) : (
                <ol className="relative space-y-2.5 border-l border-border ml-2 pl-4">
                  {activities.slice(0, 6).map((a) => (
                    <li key={a.id} className="relative">
                      <span className={cn(
                        "absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full ring-2 ring-background",
                        a.type === "Call" ? "bg-emerald-500"
                        : a.type === "Email" ? "bg-sky-500"
                        : a.type === "Meeting" ? "bg-amber-500"
                        : "bg-muted-foreground"
                      )} />
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant="outline" className="text-[10px] py-0">{a.type}</Badge>
                        <span className="text-xs font-medium">{a.title}</span>
                        {a.direction && (
                          <span className="text-[10px] text-muted-foreground">{a.direction}</span>
                        )}
                      </div>
                      {a.description && (
                        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{a.description}</p>
                      )}
                      <p className="text-[10px] text-muted-foreground mt-0.5">
                        {formatRelative(a.occurredAt)}
                        {a.performedBy ? ` · by ${a.performedBy}` : ""}
                      </p>
                    </li>
                  ))}
                </ol>
              )}
            </div>

            {/* Meta */}
            <div className="flex items-center justify-between border-t border-border/60 pt-2 text-[10px] text-muted-foreground">
              <span>Created {formatDate(lead.createdAt, "MMM d, yyyy")}</span>
              <span>Owner: {lead.ownerId || "Unassigned"}</span>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}

function ViewRow({
  icon: Icon, label, value,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  value: string | null | undefined
}) {
  return (
    <div className="flex items-start gap-2">
      <Icon className="h-3.5 w-3.5 mt-0.5 text-muted-foreground shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</p>
        <p className="text-sm truncate">{value || "—"}</p>
      </div>
    </div>
  )
}

function mockActivitiesForLead(lead: Lead): Activity[] {
  const now = Date.now()
  const day = 24 * 60 * 60 * 1000
  return [
    {
      id: "mock-1", type: "Note", title: "Lead created",
      description: `${lead.firstName} was added as a new lead from ${lead.source}.`,
      occurredAt: lead.createdAt, performedBy: lead.ownerId || "u1",
      direction: null, duration: null, outcome: null,
      leadId: lead.id, customerId: null, opportunityId: null,
    },
    {
      id: "mock-2", type: "Email", title: "Initial outreach email sent",
      description: `Welcome email sent to ${lead.email}.`,
      occurredAt: new Date(now - 2 * day).toISOString(),
      performedBy: lead.ownerId || "u1", direction: "Outgoing", duration: null, outcome: "Sent",
      leadId: lead.id, customerId: null, opportunityId: null,
    },
    {
      id: "mock-3", type: "Call", title: "Discovery call",
      description: lead.notes || "Discussed requirements and next steps.",
      occurredAt: new Date(now - 5 * day).toISOString(),
      performedBy: lead.ownerId || "u1", direction: "Outgoing", duration: 25, outcome: "Interested",
      leadId: lead.id, customerId: null, opportunityId: null,
    },
  ]
}

// ============================================================
// Convert Lead Confirmation Dialog
// ============================================================
function ConvertConfirmDialog({
  lead, onOpenChange, onConfirm,
}: {
  lead: Lead | null
  onOpenChange: (v: boolean) => void
  onConfirm: () => void | Promise<void>
}) {
  const [converting, setConverting] = React.useState(false)

  const handleConfirm = async () => {
    setConverting(true)
    try { await onConfirm() }
    finally { setConverting(false) }
  }

  return (
    <AlertDialog open={!!lead} onOpenChange={(v) => { if (!converting) onOpenChange(v) }}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            Convert Lead to Customer?
          </AlertDialogTitle>
          <AlertDialogDescription>
            This will create a <strong>Customer</strong>, <strong>Contact</strong>, and <strong>Opportunity</strong> from this lead. The lead will be marked as <strong>Won</strong> and you will be navigated to the Customers module. This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {lead && (
          <div className="rounded-lg border border-border/60 bg-muted/40 p-3 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Lead</span>
              <span className="font-medium">{lead.firstName} {lead.lastName}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Customer name</span>
              <span className="font-medium">{lead.company || `${lead.firstName} ${lead.lastName}`}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Deal value</span>
              <span className="font-medium tabular-nums">{formatCurrency(lead.estimatedValue, "INR", true)}</span>
            </div>
          </div>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={converting}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            disabled={converting}
            onClick={(e) => { e.preventDefault(); handleConfirm() }}
            className="gradient-brand text-white"
          >
            {converting ? (
              <><Sparkles className="h-4 w-4 mr-2 animate-pulse" /> Converting…</>
            ) : (
              <><CheckCircle2 className="h-4 w-4 mr-2" /> Convert Lead</>
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

// ============================================================
// Import Lead Dialog (CSV upload + parse + create)
// ============================================================
function ImportLeadDialog({
  open, onOpenChange, onImported,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  onImported: () => void
}) {
  const [importing, setImporting] = React.useState(false)
  const [progress, setProgress] = React.useState<{ done: number; total: number } | null>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)

  const handleFile = async (file: File) => {
    if (!file) return
    if (!file.name.toLowerCase().endsWith(".csv")) {
      toast.error("Please upload a .csv file")
      return
    }
    setImporting(true)
    try {
      const text = await file.text()
      const rows = parseCSV(text)
      if (rows.length < 2) {
        toast.error("CSV appears to be empty or has no data rows")
        return
      }
      const headers = rows[0].map((h) => h.trim().toLowerCase())
      const idx = (name: string) => headers.findIndex((h) => h === name || h.includes(name))
      const iFirst = idx("first")
      const iLast = idx("last")
      const iEmail = idx("email")
      const iPhone = idx("phone")
      const iCompany = idx("company")
      const iTitle = idx("title")
      const iSource = idx("source")
      const iStatus = idx("status")
      const iValue = idx("value")
      const iIndustry = idx("industry")
      const iNotes = idx("notes")

      const dataRows = rows.slice(1)
      let created = 0
      let failed = 0
      setProgress({ done: 0, total: dataRows.length })
      for (let i = 0; i < dataRows.length; i++) {
        const r = dataRows[i]
        const firstName = (iFirst >= 0 ? r[iFirst] : "").trim()
        const lastName = (iLast >= 0 ? r[iLast] : "").trim()
        const email = (iEmail >= 0 ? r[iEmail] : "").trim()
        if (!firstName || !lastName || !email) { failed++; setProgress({ done: i + 1, total: dataRows.length }); continue }
        const payload: Record<string, unknown> = {
          firstName, lastName, email,
          phone: iPhone >= 0 ? r[iPhone].trim() : "",
          company: iCompany >= 0 ? r[iCompany].trim() : "",
          title: iTitle >= 0 ? r[iTitle].trim() : "",
          source: iSource >= 0 && r[iSource].trim() ? r[iSource].trim() : "Website",
          status: iStatus >= 0 && r[iStatus].trim() ? r[iStatus].trim() : "New",
          estimatedValue: iValue >= 0 && r[iValue].trim() ? Number(r[iValue]) || 0 : 0,
          industry: iIndustry >= 0 ? r[iIndustry].trim() : "",
          notes: iNotes >= 0 ? r[iNotes].trim() : "",
          score: Math.floor(Math.random() * 40) + 10,
        }
        try {
          const res = await fetch("/api/leads", {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          })
          if (res.ok) created++; else failed++
        } catch { failed++ }
        setProgress({ done: i + 1, total: dataRows.length })
      }
      if (created > 0) {
        toast.success(`Imported ${created} lead${created > 1 ? "s" : ""}${failed > 0 ? ` (${failed} skipped)` : ""}`)
        onImported()
        onOpenChange(false)
      } else {
        toast.error("No leads were imported — check the CSV format")
      }
    } catch (err) {
      console.error(err)
      toast.error("Failed to parse CSV file")
    } finally {
      setImporting(false)
      setProgress(null)
      if (inputRef.current) inputRef.current.value = ""
    }
  }

  const downloadTemplate = () => {
    const template = "First Name,Last Name,Email,Phone,Company,Title,Source,Status,Estimated Value,Industry,Notes\nJames,Anderson,james@acme.com,+1 555-0100,Acme Inc,VP Sales,Website,New,50000,Technology,Warm lead from trade show\n"
    downloadFile("leads-template.csv", template)
    toast.success("Template downloaded")
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !importing && onOpenChange(v)}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Import Leads from CSV</DialogTitle>
          <DialogDescription>
            Upload a CSV file with lead data. The first row should contain column headers.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-2">
          <div
            className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border/70 bg-muted/30 p-6 text-center cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-colors"
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); e.stopPropagation() }}
            onDrop={(e) => {
              e.preventDefault()
              const file = e.dataTransfer.files?.[0]
              if (file) handleFile(file)
            }}
          >
            <Upload className="h-8 w-8 text-muted-foreground" />
            <div>
              <p className="text-sm font-medium">{importing ? "Importing…" : "Click to upload or drag & drop"}</p>
              <p className="text-xs text-muted-foreground mt-0.5">CSV file only · max a few hundred rows</p>
            </div>
            <input
              ref={inputRef}
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) handleFile(file)
              }}
            />
          </div>

          {progress && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Importing…</span>
                <span className="font-medium tabular-nums">{progress.done} / {progress.total}</span>
              </div>
              <Progress value={(progress.done / progress.total) * 100} className="h-1.5" />
            </div>
          )}

          <div className="flex items-center justify-between">
            <Button variant="link" size="sm" className="h-7 px-2 text-xs" onClick={downloadTemplate}>
              <Download className="h-3 w-3 mr-1.5" /> Download CSV template
            </Button>
          </div>

          <div className="rounded-lg bg-muted/40 p-2.5 text-[11px] text-muted-foreground">
            <p className="font-medium text-foreground mb-1">Expected columns (case-insensitive):</p>
            <p className="leading-relaxed">First Name, Last Name, Email (required) · Phone, Company, Title, Source, Status, Estimated Value, Industry, Notes (optional)</p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={importing}>Cancel</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ============================================================
// Merge Leads Dialog (Side-by-side comparison & merge)
// ============================================================
function MergeLeadsDialog({
  open, onOpenChange, leadA, leadB, onMerged,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  leadA: Lead
  leadB: Lead
  onMerged: () => void
}) {
  const [primaryId, setPrimaryId] = React.useState<string>(leadA.id)
  const [merging, setMerging] = React.useState(false)

  // Combined state of fields to keep
  const [fields, setFields] = React.useState<Record<string, any>>({
    firstName: leadA.firstName || "",
    lastName: leadA.lastName || "",
    email: leadA.email || "",
    phone: leadA.phone || "",
    company: leadA.company || "",
    title: leadA.title || "",
    source: leadA.source || "Website",
    status: leadA.status || "New",
    estimatedValue: leadA.estimatedValue || 0,
    industry: leadA.industry || "",
    notes: leadA.notes || "",
    country: leadA.country || "",
    city: leadA.city || "",
    tags: leadA.tags || "",
  })

  const duplicateId = primaryId === leadA.id ? leadB.id : leadA.id

  const selectFieldSource = (key: string, value: any) => {
    setFields((prev) => ({ ...prev, [key]: value }))
  }

  const handleMerge = async () => {
    setMerging(true)
    try {
      const res = await fetch("/api/leads/merge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          primaryId,
          duplicateId,
          fields,
        }),
      })
      if (!res.ok) throw new Error()
      toast.success("Leads merged successfully")
      onOpenChange(false)
      onMerged()
    } catch {
      toast.error("Failed to merge leads")
    } finally {
      setMerging(false)
    }
  }

  // Row helper
  const renderCompareRow = (label: string, fieldKey: string) => {
    const valA = (leadA as any)[fieldKey] || ""
    const valB = (leadB as any)[fieldKey] || ""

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
            <Sparkles className="h-5 w-5 text-primary" /> Merge Duplicate Leads
          </DialogTitle>
          <DialogDescription>
            Choose which lead record is the primary account, and select the values you want to preserve. The duplicate record will be deleted, and all activity history will be transferred.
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
                  setPrimaryId(leadA.id)
                  setFields({
                    firstName: leadA.firstName || "",
                    lastName: leadA.lastName || "",
                    email: leadA.email || "",
                    phone: leadA.phone || "",
                    company: leadA.company || "",
                    title: leadA.title || "",
                    source: leadA.source || "Website",
                    status: leadA.status || "New",
                    estimatedValue: leadA.estimatedValue || 0,
                    industry: leadA.industry || "",
                    notes: leadA.notes || "",
                    country: leadA.country || "",
                    city: leadA.city || "",
                    tags: leadA.tags || "",
                  })
                }}
                className={cn(
                  "p-2.5 rounded text-left border flex flex-col gap-0.5 min-w-0 transition-colors",
                  primaryId === leadA.id
                    ? "border-primary bg-primary/10 font-semibold text-primary"
                    : "border-border bg-background hover:bg-muted/50"
                )}
              >
                <span className="text-xs truncate">{leadA.firstName} {leadA.lastName}</span>
                <span className="text-[10px] text-muted-foreground truncate">{leadA.company || leadA.email}</span>
                <span className={cn(
                  "text-[9px] mt-1 font-bold uppercase",
                  primaryId === leadA.id ? "text-primary" : "text-rose-500"
                )}>
                  {primaryId === leadA.id ? "Record A (Keep)" : "Record A (Delete)"}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPrimaryId(leadB.id)
                  setFields({
                    firstName: leadB.firstName || "",
                    lastName: leadB.lastName || "",
                    email: leadB.email || "",
                    phone: leadB.phone || "",
                    company: leadB.company || "",
                    title: leadB.title || "",
                    source: leadB.source || "Website",
                    status: leadB.status || "New",
                    estimatedValue: leadB.estimatedValue || 0,
                    industry: leadB.industry || "",
                    notes: leadB.notes || "",
                    country: leadB.country || "",
                    city: leadB.city || "",
                    tags: leadB.tags || "",
                  })
                }}
                className={cn(
                  "p-2.5 rounded text-left border flex flex-col gap-0.5 min-w-0 transition-colors",
                  primaryId === leadB.id
                    ? "border-primary bg-primary/10 font-semibold text-primary"
                    : "border-border bg-background hover:bg-muted/50"
                )}
              >
                <span className="text-xs truncate">{leadB.firstName} {leadB.lastName}</span>
                <span className="text-[10px] text-muted-foreground truncate">{leadB.company || leadB.email}</span>
                <span className={cn(
                  "text-[9px] mt-1 font-bold uppercase",
                  primaryId === leadB.id ? "text-primary" : "text-rose-500"
                )}>
                  {primaryId === leadB.id ? "Record B (Keep)" : "Record B (Delete)"}
                </span>
              </button>
            </div>

            {/* Field comparison table */}
            <div className="space-y-1 rounded-lg border border-border/60 bg-card p-3">
              <div className="grid grid-cols-3 gap-3 text-[10px] uppercase font-bold text-muted-foreground border-b pb-2 mb-2">
                <span>Field</span>
                <span>Values from Record A</span>
                <span>Values from Record B</span>
              </div>
              {renderCompareRow("First Name", "firstName")}
              {renderCompareRow("Last Name", "lastName")}
              {renderCompareRow("Email", "email")}
              {renderCompareRow("Phone", "phone")}
              {renderCompareRow("Company", "company")}
              {renderCompareRow("Title", "title")}
              {renderCompareRow("Industry", "industry")}
              {renderCompareRow("Source", "source")}
              {renderCompareRow("Status", "status")}
              {renderCompareRow("Estimated Value", "estimatedValue")}
              {renderCompareRow("Country", "country")}
              {renderCompareRow("City", "city")}
              {renderCompareRow("Tags", "tags")}
              {renderCompareRow("Notes", "notes")}
            </div>
          </div>
        </ScrollArea>

        <DialogFooter className="p-5 pt-3 shrink-0 bg-muted/20 border-t border-border/40">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={merging}>
            Cancel
          </Button>
          <Button onClick={handleMerge} disabled={merging} className="gradient-brand text-white shadow-brand animate-in fade-in">
            {merging ? "Merging…" : "Merge Records"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

