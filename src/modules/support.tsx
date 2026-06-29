"use client"

import * as React from "react"
import {
  LifeBuoy, Plus, LayoutGrid, List, MoreHorizontal, Trash2, Eye, Mail, Phone,
  MessageSquare, Globe, Share2, Clock, AlertTriangle, CheckCircle2, Inbox,
  User as UserIcon,
} from "lucide-react"
import { motion } from "framer-motion"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Skeleton } from "@/components/ui/skeleton"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ModuleContainer } from "@/components/crm/module-container"
import { PageHeader } from "@/components/ui/page-header"
import { StatCard } from "@/components/ui/stat-card"
import { StatusBadge } from "@/components/ui/status-badge"
import { EmptyState } from "@/components/ui/empty-state"
import { DataTable, type Column } from "@/components/crm/data-table"
import { KanbanBoard, type KanbanColumn } from "@/components/crm/kanban-board"
import {
  formatRelative, formatDateTime, priorityTone, initials, colorFromString, type StatusTone,
} from "@/lib/format"
import { cn } from "@/lib/utils"

interface Customer {
  id: string
  name: string
  email: string | null
  phone: string | null
}

interface Ticket {
  id: string
  number: string
  subject: string
  description: string | null
  customerId: string | null
  customer: Customer | null
  priority: string
  status: string
  category: string | null
  channel: string
  slaDue: string | null
  assigneeId: string | null
  resolution: string | null
  firstResponseAt: string | null
  resolvedAt: string | null
  createdAt: string
}

const STATUSES = ["Open", "In Progress", "On Hold", "Resolved", "Closed"]
const PRIORITIES = ["Low", "Medium", "High", "Urgent"]
const CATEGORIES = ["Billing", "Technical", "General", "Product", "Service"]
const CHANNELS = ["Email", "Phone", "Chat", "Web", "Social"]

const ASSIGNEES: Record<string, { name: string; role: string }> = {
  u1: { name: "Sarah Chen", role: "Sales Director" },
  u2: { name: "Marcus Reed", role: "Account Executive" },
  u3: { name: "Priya Patel", role: "Sales Manager" },
  u4: { name: "Diego Torres", role: "SDR Lead" },
  u5: { name: "Aiko Tanaka", role: "Account Manager" },
}

function ticketStatusTone(status: string): StatusTone {
  switch (status) {
    case "Open": return "warning"
    case "In Progress": return "info"
    case "On Hold": return "neutral"
    case "Resolved": return "success"
    case "Closed": return "neutral"
    default: return "neutral"
  }
}

const CHANNEL_ICONS: Record<string, typeof Inbox> = {
  Email: Mail,
  Phone: Phone,
  Chat: MessageSquare,
  Web: Globe,
  Social: Share2,
}

function isSlaBreached(t: Ticket): boolean {
  if (!t.slaDue) return false
  if (t.status === "Resolved" || t.status === "Closed") return false
  return new Date(t.slaDue).getTime() < Date.now()
}

export function SupportModule() {
  const [tickets, setTickets] = React.useState<Ticket[]>([])
  const [customers, setCustomers] = React.useState<Customer[]>([])
  const [loading, setLoading] = React.useState(true)
  const [view, setView] = React.useState<"kanban" | "table">("kanban")
  const [createOpen, setCreateOpen] = React.useState(false)
  const [detailTicket, setDetailTicket] = React.useState<Ticket | null>(null)

  const load = React.useCallback(async () => {
    setLoading(true)
    try {
      const [tRes, cRes] = await Promise.all([
        fetch("/api/tickets"),
        fetch("/api/customers"),
      ])
      if (tRes.ok) setTickets(await tRes.json())
      if (cRes.ok) setCustomers(await cRes.json())
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => { load() }, [load])

  const stats = React.useMemo(() => {
    const open = tickets.filter((t) => t.status === "Open" || t.status === "In Progress").length
    const urgent = tickets.filter((t) => t.priority === "Urgent" && t.status !== "Closed" && t.status !== "Resolved").length
    const breached = tickets.filter(isSlaBreached).length
    const resolved = tickets.filter((t) => t.resolvedAt)
    const avgHours = resolved.length
      ? Math.round(
          resolved.reduce((s, t) => {
            if (!t.resolvedAt) return s
            return s + (new Date(t.resolvedAt).getTime() - new Date(t.createdAt).getTime()) / 3600000
          }, 0) / resolved.length,
        )
      : 0
    return { open, urgent, breached, avgHours }
  }, [tickets])

  const moveTicket = async (id: string, _from: string, to: string) => {
    const prev = tickets
    setTickets((ts) => ts.map((t) => (t.id === id ? { ...t, status: to } : t)))
    setDetailTicket((d) => (d && d.id === id ? { ...d, status: to } : d))
    try {
      await fetch(`/api/tickets/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: to }) })
      toast.success(`Ticket moved to ${to}`)
    } catch {
      setTickets(prev)
      toast.error("Failed to update ticket")
    }
  }

  const updateTicket = async (id: string, patch: Partial<Ticket>) => {
    const prev = tickets
    setTickets((ts) => ts.map((t) => (t.id === id ? { ...t, ...patch } : t)))
    setDetailTicket((d) => (d && d.id === id ? { ...d, ...patch } : d))
    try {
      await fetch(`/api/tickets/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(patch) })
      toast.success("Ticket updated")
    } catch {
      setTickets(prev)
      toast.error("Failed to update ticket")
    }
  }

  const deleteTicket = async (id: string) => {
    const prev = tickets
    setTickets((ts) => ts.filter((t) => t.id !== id))
    try {
      await fetch(`/api/tickets/${id}`, { method: "DELETE" })
      toast.success("Ticket deleted")
      if (detailTicket?.id === id) setDetailTicket(null)
    } catch {
      setTickets(prev)
      toast.error("Failed to delete ticket")
    }
  }

  const columns: KanbanColumn<Ticket>[] = STATUSES.map((status) => ({
    id: status,
    title: status,
    color:
      status === "Open" ? "bg-amber-500" :
      status === "In Progress" ? "bg-sky-500" :
      status === "On Hold" ? "bg-muted-foreground" :
      status === "Resolved" ? "bg-emerald-500" :
      "bg-primary",
    items: tickets.filter((t) => t.status === status),
  }))

  const tableColumns: Column<Ticket>[] = [
    {
      key: "number", header: "Number", sortable: true, sortValue: (r) => r.number,
      cell: (r) => <Badge variant="outline" className="text-[10px] font-mono">{r.number}</Badge>,
    },
    {
      key: "subject", header: "Subject", sortable: true, sortValue: (r) => r.subject,
      cell: (r) => (
        <button onClick={() => setDetailTicket(r)} className="text-left">
          <p className="text-sm font-medium truncate max-w-xs hover:text-primary transition-colors">{r.subject}</p>
        </button>
      ),
    },
    {
      key: "customer", header: "Customer", sortable: true, sortValue: (r) => r.customer?.name || "",
      cell: (r) => (
        <div className="flex items-center gap-2">
          <Avatar className="h-6 w-6">
            <AvatarFallback className={cn("text-[9px] font-semibold", colorFromString(r.customer?.name || "?"))}>
              {initials(r.customer?.name || "?")}
            </AvatarFallback>
          </Avatar>
          <span className="text-sm truncate">{r.customer?.name || "—"}</span>
        </div>
      ),
    },
    {
      key: "priority", header: "Priority", sortable: true, sortValue: (r) => r.priority,
      cell: (r) => <StatusBadge tone={priorityTone(r.priority)} size="sm" dot>{r.priority}</StatusBadge>,
    },
    {
      key: "status", header: "Status",
      cell: (r) => <StatusBadge tone={ticketStatusTone(r.status)} size="sm">{r.status}</StatusBadge>,
    },
    { key: "category", header: "Category", cell: (r) => <Badge variant="outline" className="text-[10px]">{r.category || "—"}</Badge> },
    {
      key: "channel", header: "Channel",
      cell: (r) => {
        const Icon = CHANNEL_ICONS[r.channel] || Inbox
        return <Icon className="h-3.5 w-3.5 text-muted-foreground" />
      },
    },
    {
      key: "slaDue", header: "SLA Due", sortable: true, sortValue: (r) => r.slaDue || "",
      cell: (r) => (
        <span className={cn(
          "text-xs flex items-center gap-1",
          isSlaBreached(r) ? "text-rose-600 dark:text-rose-400 font-medium" : "text-muted-foreground",
        )}>
          <Clock className="h-3 w-3" />
          {r.slaDue ? formatRelative(r.slaDue) : "—"}
        </span>
      ),
    },
    {
      key: "created", header: "Created", sortable: true, sortValue: (r) => r.createdAt,
      cell: (r) => <span className="text-xs text-muted-foreground">{formatRelative(r.createdAt)}</span>,
    },
  ]

  return (
    <ModuleContainer>
      <PageHeader
        title="Support Tickets"
        description="Resolve customer issues across channels with SLA tracking"
        icon={LifeBuoy}
        actions={
          <>
            <Tabs value={view} onValueChange={(v) => setView(v as "kanban" | "table")}>
              <TabsList className="h-9">
                <TabsTrigger value="kanban" className="text-xs gap-1.5"><LayoutGrid className="h-3.5 w-3.5" /> Board</TabsTrigger>
                <TabsTrigger value="table" className="text-xs gap-1.5"><List className="h-3.5 w-3.5" /> Table</TabsTrigger>
              </TabsList>
            </Tabs>
            <Button size="sm" className="gradient-brand text-white shadow-brand gap-1.5" onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" /> New Ticket
            </Button>
          </>
        }
      />

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="Open Tickets" value={stats.open} icon={Inbox} subtitle="Open + In Progress" gradient="brand" delay={0} />
        <StatCard title="Urgent" value={stats.urgent} icon={AlertTriangle} subtitle="High priority open" gradient="rose" delay={0.05} />
        <StatCard title="Avg Resolution" value={`${stats.avgHours}h`} icon={Clock} subtitle="Across resolved" gradient="amber" delay={0.1} />
        <StatCard title="SLA Breached" value={stats.breached} icon={AlertTriangle} subtitle="Past due, unresolved" gradient={stats.breached > 0 ? "rose" : "teal"} delay={0.15} />
      </div>

      {loading ? (
        view === "kanban" ? (
          <div className="flex gap-3 overflow-x-auto pb-2 -mx-3 px-3 sm:mx-0 sm:px-0 scrollbar-none">
            {STATUSES.map((s) => (
              <div key={s} className="w-[85vw] max-w-[300px] sm:w-[300px] shrink-0 space-y-2">
                <Skeleton className="h-10 rounded-lg" />
                {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-lg" />)}
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-12 rounded-lg" />)}
          </div>
        )
      ) : view === "kanban" ? (
        tickets.length === 0 ? (
          <EmptyState
            icon={LifeBuoy}
            title="No tickets yet"
            description="Create your first support ticket to get started."
            action={<Button size="sm" className="gradient-brand text-white" onClick={() => setCreateOpen(true)}><Plus className="h-4 w-4 mr-1.5" /> New Ticket</Button>}
          />
        ) : (
          <KanbanBoard
            columns={columns}
            onMove={moveTicket}
            renderItem={(ticket) => (
              <TicketCard ticket={ticket} onView={() => setDetailTicket(ticket)} onDelete={deleteTicket} onStatus={updateTicket} />
            )}
            renderColumnHeader={(col) => {
              const colBreached = col.items.filter(isSlaBreached).length
              return (
                <div className="flex items-center justify-between px-3 py-2.5 border-b border-border/50 bg-muted/30">
                  <div className="flex items-center gap-2">
                    <span className={cn("h-2 w-2 rounded-full", col.color)} />
                    <span className="text-sm font-semibold">{col.title}</span>
                    <Badge variant="secondary" className="text-[10px] h-4 px-1.5">{col.items.length}</Badge>
                    {colBreached > 0 && (
                      <span className="flex items-center gap-0.5 text-[10px] text-rose-600 dark:text-rose-400 font-medium">
                        <AlertTriangle className="h-2.5 w-2.5" /> {colBreached}
                      </span>
                    )}
                  </div>
                </div>
              )
            }}
          />
        )
      ) : (
        <DataTable
          columns={tableColumns}
          data={tickets}
          searchKeys={["number", "subject", "category"]}
          searchPlaceholder="Search tickets…"
          pageSize={12}
          onRowClick={(t) => setDetailTicket(t)}
          rowActions={(ticket) => (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-7 w-7"><MoreHorizontal className="h-4 w-4" /></Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setDetailTicket(ticket)}><Eye className="h-3.5 w-3.5 mr-2" /> View details</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-rose-600" onClick={() => deleteTicket(ticket.id)}><Trash2 className="h-3.5 w-3.5 mr-2" /> Delete</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        />
      )}

      <CreateTicketDialog open={createOpen} onOpenChange={setCreateOpen} onCreated={load} customers={customers} />
      <TicketDetailDialog
        ticket={detailTicket}
        onOpenChange={(v) => !v && setDetailTicket(null)}
        onUpdate={updateTicket}
        onDelete={deleteTicket}
      />
    </ModuleContainer>
  )
}

function TicketCard({
  ticket, onView, onDelete, onStatus,
}: {
  ticket: Ticket
  onView: () => void
  onDelete: (id: string) => void
  onStatus: (id: string, patch: Partial<Ticket>) => void
}) {
  const ChannelIcon = CHANNEL_ICONS[ticket.channel] || Inbox
  const breached = isSlaBreached(ticket)
  const assignee = ticket.assigneeId ? ASSIGNEES[ticket.assigneeId] : null

  return (
    <motion.div layout className="group cursor-grab active:cursor-grabbing rounded-lg border border-border/60 bg-card p-3 shadow-sm transition-all hover:shadow-md hover:border-primary/30">
      <div className="flex items-start justify-between gap-2">
        <button onClick={onView} className="flex items-center gap-2 min-w-0 flex-1">
          <Badge variant="outline" className="text-[9px] font-mono py-0 px-1.5 shrink-0">{ticket.number}</Badge>
          <StatusBadge tone={priorityTone(ticket.priority)} size="sm" dot>{ticket.priority}</StatusBadge>
        </button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground">
              <MoreHorizontal className="h-3.5 w-3.5" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem onClick={onView}><Eye className="h-3.5 w-3.5 mr-2" /> View details</DropdownMenuItem>
            {ticket.status !== "Resolved" && ticket.status !== "Closed" && (
              <DropdownMenuItem onClick={() => onStatus(ticket.id, { status: "Resolved", resolution: ticket.resolution || "Resolved by support team." })}>
                <CheckCircle2 className="h-3.5 w-3.5 mr-2" /> Mark resolved
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-rose-600" onClick={() => onDelete(ticket.id)}><Trash2 className="h-3.5 w-3.5 mr-2" /> Delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <button onClick={onView} className="block w-full text-left mt-1.5">
        <p className="text-xs font-semibold leading-snug line-clamp-2 hover:text-primary transition-colors">{ticket.subject}</p>
      </button>

      <div className="mt-2 flex flex-wrap items-center gap-1">
        {ticket.category && <Badge variant="outline" className="text-[9px] py-0 px-1.5">{ticket.category}</Badge>}
        <span className="inline-flex items-center gap-0.5 text-[10px] text-muted-foreground">
          <ChannelIcon className="h-2.5 w-2.5" /> {ticket.channel}
        </span>
      </div>

      {ticket.customer && (
        <div className="mt-2 flex items-center gap-1.5">
          <Avatar className="h-5 w-5">
            <AvatarFallback className={cn("text-[8px] font-semibold", colorFromString(ticket.customer.name))}>
              {initials(ticket.customer.name)}
            </AvatarFallback>
          </Avatar>
          <span className="text-[11px] text-muted-foreground truncate">{ticket.customer.name}</span>
        </div>
      )}

      <div className="mt-2 flex items-center justify-between">
        <span className={cn(
          "inline-flex items-center gap-0.5 text-[10px]",
          breached ? "text-rose-600 dark:text-rose-400 font-semibold" : "text-muted-foreground",
        )}>
          <Clock className={cn("h-2.5 w-2.5", breached && "animate-pulse")} />
          {ticket.slaDue ? (breached ? "SLA breached" : formatRelative(ticket.slaDue)) : "No SLA"}
        </span>
        {assignee && (
          <Avatar className="h-5 w-5" title={`${assignee.name} — ${assignee.role}`}>
            <AvatarFallback className={cn("text-[8px] font-semibold", colorFromString(assignee.name))}>
              {initials(assignee.name)}
            </AvatarFallback>
          </Avatar>
        )}
      </div>
    </motion.div>
  )
}

function CreateTicketDialog({
  open, onOpenChange, onCreated, customers,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  onCreated: () => void
  customers: Customer[]
}) {
  const [saving, setSaving] = React.useState(false)
  const [form, setForm] = React.useState({
    subject: "", description: "", customerId: "", priority: "Medium", category: "General", channel: "Email",
  })

  const submit = async () => {
    if (!form.subject.trim()) {
      toast.error("Subject is required")
      return
    }
    setSaving(true)
    try {
      const res = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
      if (!res.ok) throw new Error()
      toast.success("Ticket created successfully")
      setForm({ subject: "", description: "", customerId: "", priority: "Medium", category: "General", channel: "Email" })
      onOpenChange(false)
      onCreated()
    } catch {
      toast.error("Failed to create ticket")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Ticket</DialogTitle>
          <DialogDescription>Log a customer support request</DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 py-2">
          <div className="space-y-1.5">
            <Label className="text-xs">Subject *</Label>
            <Input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="Cannot access account" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Description</Label>
            <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Describe the issue in detail…" rows={3} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Customer</Label>
            <Select value={form.customerId} onValueChange={(v) => setForm({ ...form, customerId: v })}>
              <SelectTrigger><SelectValue placeholder="Select customer" /></SelectTrigger>
              <SelectContent>
                {customers.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Priority</Label>
              <Select value={form.priority} onValueChange={(v) => setForm({ ...form, priority: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{PRIORITIES.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Category</Label>
              <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Channel</Label>
              <Select value={form.channel} onValueChange={(v) => setForm({ ...form, channel: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{CHANNELS.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={submit} disabled={saving} className="gradient-brand text-white">
            {saving ? "Creating…" : "Create Ticket"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function TicketDetailDialog({
  ticket, onOpenChange, onUpdate, onDelete,
}: {
  ticket: Ticket | null
  onOpenChange: (v: boolean) => void
  onUpdate: (id: string, patch: Partial<Ticket>) => void
  onDelete: (id: string) => void
}) {
  const [resolution, setResolution] = React.useState("")
  const [status, setStatus] = React.useState("")

  React.useEffect(() => {
    if (ticket) {
      setResolution(ticket.resolution || "")
      setStatus(ticket.status)
    }
  }, [ticket])

  if (!ticket) return null
  const breached = isSlaBreached(ticket)
  const assignee = ticket.assigneeId ? ASSIGNEES[ticket.assigneeId] : null
  const ChannelIcon = CHANNEL_ICONS[ticket.channel] || Inbox

  const save = () => {
    const patch: Partial<Ticket> = { status, resolution: resolution || null }
    onUpdate(ticket.id, patch)
    onOpenChange(false)
  }

  return (
    <Dialog open={!!ticket} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="font-mono text-xs">{ticket.number}</Badge>
            <StatusBadge tone={priorityTone(ticket.priority)} size="sm" dot>{ticket.priority}</StatusBadge>
            <StatusBadge tone={ticketStatusTone(ticket.status)} size="sm">{ticket.status}</StatusBadge>
          </div>
          <DialogTitle className="text-lg pr-8">{ticket.subject}</DialogTitle>
          <DialogDescription className="flex items-center gap-3 flex-wrap">
            <span className="inline-flex items-center gap-1"><ChannelIcon className="h-3 w-3" /> {ticket.channel}</span>
            {ticket.category && <span>· {ticket.category}</span>}
            <span>· Created {formatRelative(ticket.createdAt)}</span>
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          {/* Customer & SLA info */}
          <div className="grid grid-cols-2 gap-3">
            {ticket.customer && (
              <div className="rounded-lg border border-border/60 p-3">
                <p className="text-[10px] uppercase tracking-wide text-muted-foreground mb-1.5">Customer</p>
                <div className="flex items-center gap-2">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className={cn("text-[10px] font-semibold", colorFromString(ticket.customer.name))}>
                      {initials(ticket.customer.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{ticket.customer.name}</p>
                    {ticket.customer.email && <p className="text-xs text-muted-foreground truncate">{ticket.customer.email}</p>}
                  </div>
                </div>
              </div>
            )}
            <div className="rounded-lg border border-border/60 p-3">
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground mb-1.5">SLA & Assignment</p>
              <div className="space-y-1">
                <div className={cn(
                  "flex items-center gap-1.5 text-xs",
                  breached ? "text-rose-600 dark:text-rose-400 font-semibold" : "text-muted-foreground",
                )}>
                  <Clock className="h-3 w-3" />
                  {ticket.slaDue ? `Due ${formatDateTime(ticket.slaDue)}` : "No SLA set"}
                  {breached && <span className="ml-1 text-[10px]">(breached)</span>}
                </div>
                {assignee && (
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <UserIcon className="h-3 w-3" />
                    {assignee.name} · {assignee.role}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="rounded-lg border border-border/60 p-3">
            <p className="text-[10px] uppercase tracking-wide text-muted-foreground mb-1.5">Description</p>
            <p className="text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap">
              {ticket.description || "No description provided."}
            </p>
          </div>

          {/* Status & resolution update */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label className="text-xs">Status</Label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Resolution</Label>
              <Textarea
                value={resolution}
                onChange={(e) => setResolution(e.target.value)}
                placeholder="Document the resolution…"
                rows={3}
                className="text-sm"
              />
            </div>
          </div>

          {ticket.resolvedAt && (
            <div className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Resolved on {formatDateTime(ticket.resolvedAt)}
            </div>
          )}
        </div>

        <DialogFooter className="gap-2 sm:gap-2">
          <Button variant="outline" className="text-rose-600 hover:text-rose-700" onClick={() => { onDelete(ticket.id); onOpenChange(false) }}>
            <Trash2 className="h-3.5 w-3.5 mr-1.5" /> Delete
          </Button>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Close</Button>
          <Button onClick={save} className="gradient-brand text-white">Save Changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
