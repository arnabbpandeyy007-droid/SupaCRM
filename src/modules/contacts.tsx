"use client"

import * as React from "react"
import {
  Users, Plus, MoreHorizontal, Mail, Phone, Eye, Trash2, Star, Building2,
  Linkedin, MessageSquare, Edit, Download, Pencil, Clock, CheckCircle2,
  FileText, Calendar, ArrowUpRight, Sparkles, X,
} from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { toast } from "sonner"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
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
import { formatRelative, formatDateTime, initials, colorFromString } from "@/lib/format"
import { cn } from "@/lib/utils"

// ---- Types ----
interface Contact {
  id: string
  firstName: string
  lastName: string
  email: string
  phone: string | null
  mobile: string | null
  title: string | null
  department: string | null
  customerId: string | null
  customer?: { id: string; name: string; industry: string | null } | null
  isPrimary: boolean
  linkedin: string | null
  notes: string | null
  createdAt: string
}

interface SimpleCustomer {
  id: string
  name: string
  industry: string | null
}

const DEPARTMENTS = ["Sales", "Marketing", "Engineering", "Finance", "Operations", "HR", "Legal", "Product", "Support", "Executive"]

interface ContactFormState {
  firstName: string
  lastName: string
  email: string
  phone: string
  mobile: string
  title: string
  department: string
  customerId: string
  isPrimary: boolean
  linkedin: string
  twitter: string
  notes: string
}

const EMPTY_FORM: ContactFormState = {
  firstName: "", lastName: "", email: "", phone: "", mobile: "",
  title: "", department: "", customerId: "", isPrimary: false,
  linkedin: "", twitter: "", notes: "",
}

function contactToForm(c: Contact): ContactFormState {
  return {
    firstName: c.firstName,
    lastName: c.lastName,
    email: c.email,
    phone: c.phone || "",
    mobile: c.mobile || "",
    title: c.title || "",
    department: c.department || "",
    customerId: c.customerId || "",
    isPrimary: c.isPrimary,
    linkedin: c.linkedin || "",
    twitter: (c as any).twitter || "",
    notes: c.notes || "",
  }
}

// ============================================================
// Main Module
// ============================================================
export function ContactsModule() {
  const [contacts, setContacts] = React.useState<Contact[]>([])
  const [customers, setCustomers] = React.useState<SimpleCustomer[]>([])
  const [loading, setLoading] = React.useState(true)
  const [createOpen, setCreateOpen] = React.useState(false)
  const [viewContact, setViewContact] = React.useState<Contact | null>(null)
  const [editing, setEditing] = React.useState<Contact | null>(null)
  const [selectedIds, setSelectedIds] = React.useState<Set<string>>(new Set())
  const [bulkDeleteOpen, setBulkDeleteOpen] = React.useState(false)
  const [mergeOpen, setMergeOpen] = React.useState(false)

  const load = React.useCallback(async () => {
    setLoading(true)
    try {
      const [cRes, custRes] = await Promise.all([
        fetch("/api/contacts"),
        fetch("/api/customers?light=1"),
      ])
      if (cRes.ok) setContacts(await cRes.json())
      if (custRes.ok) {
        const cs = await custRes.json()
        setCustomers(cs.map((c: { id: string; name: string }) => ({ id: c.id, name: c.name, industry: null })))
      }
    } catch {
      toast.error("Failed to load contacts")
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => { load() }, [load])

  // Stats
  const primaryCount = contacts.filter((c) => c.isPrimary).length
  const withCompanyCount = contacts.filter((c) => c.customerId).length
  const customerName = (id: string | null) => customers.find((c) => c.id === id)?.name

  const deleteContact = async (id: string) => {
    const prev = contacts
    setContacts((cs) => cs.filter((c) => c.id !== id))
    try {
      const res = await fetch(`/api/contacts/${id}`, { method: "DELETE" })
      if (!res.ok) throw new Error()
      toast.success("Contact deleted")
    } catch {
      setContacts(prev)
      toast.error("Failed to delete contact")
    }
  }

  const handleEdit = (contact: Contact) => {
    setViewContact(null)
    setEditing(contact)
  }

  const bulkDelete = async () => {
    const ids = Array.from(selectedIds)
    if (ids.length === 0) return
    const prev = contacts
    setContacts((cs) => cs.filter((c) => !selectedIds.has(c.id)))
    setBulkDeleteOpen(false)
    setSelectedIds(new Set())
    try {
      const responses = await Promise.all(ids.map((id) => fetch(`/api/contacts/${id}`, { method: "DELETE" })))
      if (responses.some(r => !r.ok)) throw new Error()
      toast.success(`${ids.length} contacts deleted`)
    } catch {
      setContacts(prev)
      toast.error("Some contacts could not be deleted")
    }
  }

  const exportCsv = (list = contacts) => {
    if (list.length === 0) {
      toast.error("No contacts to export")
      return
    }
    const headers = ["First Name", "Last Name", "Email", "Phone", "Mobile", "Title", "Department", "Company", "LinkedIn", "Primary", "Notes", "Created At"]
    const rows = list.map((c) => [
      c.firstName,
      c.lastName,
      c.email,
      c.phone || "",
      c.mobile || "",
      c.title || "",
      c.department || "",
      c.customer?.name || customerName(c.customerId) || "",
      c.linkedin || "",
      c.isPrimary ? "Yes" : "No",
      (c.notes || "").replace(/[\r\n]+/g, " "),
      formatDateTime(c.createdAt),
    ])
    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => {
        const v = String(cell ?? "")
        if (v.includes(",") || v.includes('"') || v.includes("\n")) {
          return `"${v.replace(/"/g, '""')}"`
        }
        return v
      }).join(","))
      .join("\n")
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `contacts-${new Date().toISOString().slice(0, 10)}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    toast.success(`Exported ${list.length} contacts to CSV`)
  }

  const allSelected = contacts.length > 0 && selectedIds.size === contacts.length

  const checkboxColumn: Column<Contact> = {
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
        aria-label={`Select ${r.firstName} ${r.lastName}`}
      />
    ),
  }

  const columns: Column<Contact>[] = [
    checkboxColumn,
    {
      key: "name", header: "Contact", sortable: true, sortValue: (r) => `${r.firstName} ${r.lastName}`,
      cell: (r) => (
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="relative shrink-0">
            <Avatar className="h-9 w-9">
              <AvatarFallback className={cn("text-xs font-semibold", colorFromString(`${r.firstName} ${r.lastName}`))}>
                {initials(`${r.firstName} ${r.lastName}`)}
              </AvatarFallback>
            </Avatar>
            {r.isPrimary && (
              <span className="absolute -bottom-0.5 -right-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-amber-400 text-white ring-2 ring-background">
                <Star className="h-2 w-2 fill-current" />
              </span>
            )}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium truncate">
              {r.firstName} {r.lastName}
            </p>
            <p className="text-xs text-muted-foreground truncate">{r.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: "customer", header: "Company", sortable: true, sortValue: (r) => r.customer?.name || "",
      cell: (r) =>
        r.customer ? (
          <div className="flex items-center gap-1.5 min-w-0">
            <Building2 className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">{r.customer.name}</p>
              <p className="text-[10px] text-muted-foreground truncate">{r.customer.industry || "—"}</p>
            </div>
          </div>
        ) : (
          <span className="text-xs text-muted-foreground italic">No company</span>
        ),
    },
    { key: "title", header: "Title", sortable: true, sortValue: (r) => r.title || "", cell: (r) => <span className="text-sm">{r.title || "—"}</span> },
    { key: "department", header: "Department", cell: (r) => r.department ? <Badge variant="outline" className="text-[10px]">{r.department}</Badge> : <span className="text-xs text-muted-foreground">—</span> },
    {
      key: "phone", header: "Phone",
      cell: (r) => (
        <div className="text-xs">
          {r.phone ? <p className="font-medium tabular-nums">{r.phone}</p> : <p className="text-muted-foreground">—</p>}
          {r.mobile && <p className="text-muted-foreground tabular-nums">{r.mobile}</p>}
        </div>
      ),
    },
    {
      key: "isPrimary", header: "Primary", sortable: true, sortValue: (r) => (r.isPrimary ? 1 : 0),
      cell: (r) =>
        r.isPrimary ? (
          <StatusBadge tone="warning" size="sm"><Star className="h-2.5 w-2.5 fill-current" />Primary</StatusBadge>
        ) : (
          <span className="text-xs text-muted-foreground">—</span>
        ),
    },
  ]

  return (
    <ModuleContainer>
      <PageHeader
        title="Contacts"
        description="Manage the people you do business with"
        icon={Users}
        actions={
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" onClick={() => exportCsv()} className="gap-1.5">
              <Download className="h-4 w-4" /> Export
            </Button>
            <Button size="sm" className="gradient-brand text-white shadow-brand gap-1.5" onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" /> New Contact
            </Button>
          </div>
        }
      />

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="Total Contacts" value={contacts.length} icon={Users} subtitle={`${primaryCount} primary`} gradient="brand" delay={0} />
        <StatCard title="Primary Contacts" value={primaryCount} icon={Star} subtitle="Key decision makers" gradient="amber" delay={0.05} />
        <StatCard title="Linked to Company" value={withCompanyCount} icon={Building2} subtitle={`${contacts.length - withCompanyCount} unlinked`} gradient="teal" delay={0.1} />
        <StatCard title="With LinkedIn" value={contacts.filter((c) => c.linkedin).length} icon={Linkedin} subtitle="Social profiles" gradient="violet" delay={0.15} />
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
              onClick={() => allSelected ? setSelectedIds(new Set()) : setSelectedIds(new Set(contacts.map((c) => c.id)))}
            >
              {allSelected ? "Clear selection" : "Select all"}
            </Button>
            <Button
              variant="ghost" size="sm" className="h-8 text-xs gap-1.5"
              onClick={() => exportCsv(contacts.filter((c) => selectedIds.has(c.id)))}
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

      {loading ? (
        <Card>
          <CardContent className="p-0">
            <div className="space-y-2 p-3">
              {Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full rounded-md" />
              ))}
            </div>
          </CardContent>
        </Card>
      ) : (
        <DataTable
          columns={columns}
          data={contacts}
          searchKeys={["firstName", "lastName", "email", "title"]}
          searchPlaceholder="Search contacts by name, email, title…"
          pageSize={12}
          loading={loading}
          emptyTitle="No contacts yet"
          emptyDescription="Create your first contact to start building relationships."
          rowActions={(contact) => (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-7 w-7"><MoreHorizontal className="h-4 w-4" /></Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuItem onClick={() => setEditing(contact)}>
                  <Edit className="h-3.5 w-3.5 mr-2" /> Edit
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setViewContact(contact)}>
                  <Eye className="h-3.5 w-3.5 mr-2" /> View details
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => window.location.href = `mailto:${contact.email}`}>
                  <Mail className="h-3.5 w-3.5 mr-2" /> Send email
                </DropdownMenuItem>
                {contact.phone && (
                  <DropdownMenuItem onClick={() => window.location.href = `tel:${contact.phone}`}>
                    <Phone className="h-3.5 w-3.5 mr-2" /> Call
                  </DropdownMenuItem>
                )}
                {contact.linkedin && (
                  <DropdownMenuItem onClick={() => window.open(contact.linkedin!, "_blank")}>
                    <Linkedin className="h-3.5 w-3.5 mr-2" /> LinkedIn
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-rose-600" onClick={() => deleteContact(contact.id)}>
                  <Trash2 className="h-3.5 w-3.5 mr-2" /> Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        />
      )}

      {/* View dialog */}
      <ContactViewDialog
        contact={viewContact}
        open={!!viewContact}
        onOpenChange={(o) => !o && setViewContact(null)}
        customerName={viewContact ? customerName(viewContact.customerId) : undefined}
        onEdit={handleEdit}
        onDelete={(id) => { setViewContact(null); deleteContact(id) }}
      />

      {/* Create dialog */}
      <ContactFormDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSaved={load}
        customers={customers}
      />

      {/* Edit dialog */}
      <ContactFormDialog
        open={!!editing}
        onOpenChange={(o) => !o && setEditing(null)}
        onSaved={load}
        customers={customers}
        contact={editing}
      />

      {/* Bulk delete confirmation */}
      <AlertDialog open={bulkDeleteOpen} onOpenChange={setBulkDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {selectedIds.size} contacts?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the selected contacts and remove them from all linked companies and deals. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-rose-600 hover:bg-rose-700 text-white"
              onClick={bulkDelete}
            >
              <Trash2 className="h-4 w-4 mr-2" /> Delete {selectedIds.size} contacts
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {mergeOpen && (
        <MergeContactsDialog
          open={mergeOpen}
          onOpenChange={setMergeOpen}
          contactA={contacts.find((c) => c.id === Array.from(selectedIds)[0])!}
          contactB={contacts.find((c) => c.id === Array.from(selectedIds)[1])!}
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
// Contact View Dialog (Enhanced with actions + activity timeline)
// ============================================================
function ContactViewDialog({
  contact, open, onOpenChange, customerName, onEdit, onDelete,
}: {
  contact: Contact | null
  open: boolean
  onOpenChange: (o: boolean) => void
  customerName?: string
  onEdit: (c: Contact) => void
  onDelete: (id: string) => void
}) {
  if (!contact) return null
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto p-0">
        <DialogHeader className="sr-only">
          <DialogTitle>{contact.firstName} {contact.lastName}</DialogTitle>
          <DialogDescription>Contact details</DialogDescription>
        </DialogHeader>

        {/* Hero */}
        <div className="relative overflow-hidden gradient-brand p-5 text-white">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.25),transparent_55%)]" />
          <div className="relative flex items-center gap-4">
            <div className="relative">
              <Avatar className="h-16 w-16 border-2 border-white/30">
                <AvatarFallback className="bg-white/20 text-white text-lg font-bold backdrop-blur-sm">
                  {initials(`${contact.firstName} ${contact.lastName}`)}
                </AvatarFallback>
              </Avatar>
              {contact.isPrimary && (
                <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-amber-400 text-white ring-2 ring-white">
                  <Star className="h-3 w-3 fill-current" />
                </span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-lg font-bold truncate">{contact.firstName} {contact.lastName}</h2>
              <p className="text-sm text-white/80 truncate">{contact.title || "—"}</p>
              {customerName && (
                <p className="text-xs text-white/70 flex items-center gap-1 mt-0.5">
                  <Building2 className="h-3 w-3" /> {customerName}
                </p>
              )}
            </div>
          </div>

          {/* Quick action buttons */}
          <div className="relative mt-4 flex items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              className="bg-white/20 text-white hover:bg-white/30 backdrop-blur-sm border-0 gap-1.5"
              onClick={() => onEdit(contact)}
            >
              <Pencil className="h-3.5 w-3.5" /> Edit
            </Button>
            <Button
              size="sm"
              variant="secondary"
              className="bg-white/20 text-white hover:bg-white/30 backdrop-blur-sm border-0 gap-1.5"
              onClick={() => window.location.href = `mailto:${contact.email}`}
            >
              <Mail className="h-3.5 w-3.5" /> Email
            </Button>
            <Button
              size="sm"
              variant="secondary"
              className="bg-white/20 text-white hover:bg-white/30 backdrop-blur-sm border-0 gap-1.5"
              onClick={() => contact.phone && (window.location.href = `tel:${contact.phone}`)}
              disabled={!contact.phone}
            >
              <Phone className="h-3.5 w-3.5" /> Call
            </Button>
            <Button
              size="sm"
              variant="secondary"
              className="bg-white/20 text-rose-100 hover:bg-rose-500/40 backdrop-blur-sm border-0 gap-1.5 ml-auto"
              onClick={() => onDelete(contact.id)}
            >
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </Button>
          </div>
        </div>

        {/* Body */}
        <div className="space-y-4 p-5 pt-4">
          {/* Personal info + badges */}
          <div className="flex flex-wrap items-center gap-2">
            {contact.department && <Badge variant="secondary" className="text-xs">{contact.department}</Badge>}
            {contact.isPrimary && <StatusBadge tone="warning" size="sm"><Star className="h-2.5 w-2.5 fill-current" />Primary</StatusBadge>}
            <span className="text-[10px] text-muted-foreground ml-auto">Added {formatRelative(contact.createdAt)}</span>
          </div>

          {/* Contact details */}
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Contact Details</p>
            <div className="grid grid-cols-1 gap-2">
              <ContactInfoRow icon={Mail} label="Email" value={contact.email} href={`mailto:${contact.email}`} />
              <ContactInfoRow icon={Phone} label="Phone" value={contact.phone} href={contact.phone ? `tel:${contact.phone}` : undefined} />
              <ContactInfoRow icon={MessageSquare} label="Mobile" value={contact.mobile} href={contact.mobile ? `tel:${contact.mobile}` : undefined} />
            </div>
          </div>

          {/* Professional info */}
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Professional</p>
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-lg border border-border/50 p-2.5">
                <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Title</p>
                <p className="text-sm font-medium truncate">{contact.title || "—"}</p>
              </div>
              <div className="rounded-lg border border-border/50 p-2.5">
                <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Department</p>
                <p className="text-sm font-medium truncate">{contact.department || "—"}</p>
              </div>
            </div>
          </div>

          {/* Social + association */}
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Social & Association</p>
            <div className="grid grid-cols-1 gap-2">
              {contact.linkedin && (
                <ContactInfoRow icon={Linkedin} label="LinkedIn" value={contact.linkedin} href={contact.linkedin} />
              )}
              <ContactInfoRow icon={Building2} label="Company" value={customerName || null} />
            </div>
          </div>

          {/* Notes */}
          {contact.notes && (
            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Notes</p>
              <div className="rounded-lg border border-border/60 bg-muted/30 p-3 text-sm text-muted-foreground whitespace-pre-wrap">
                {contact.notes}
              </div>
            </div>
          )}

          {/* Activity timeline (mock) */}
          <ActivityTimeline contact={contact} />
        </div>
      </DialogContent>
    </Dialog>
  )
}

function ActivityTimeline({ contact }: { contact: Contact }) {
  // Derive a small, deterministic mock timeline from the contact record
  const created = new Date(contact.createdAt)
  const timeline = [
    {
      icon: CheckCircle2,
      tone: "text-emerald-600 bg-emerald-500/10",
      title: "Contact created",
      desc: `Added to address book${contact.customer ? ` and linked to ${contact.customer.name}` : ""}.`,
      when: formatRelative(contact.createdAt),
    },
    {
      icon: Mail,
      tone: "text-primary bg-primary/10",
      title: "Intro email sent",
      desc: `Sent an introductory email to ${contact.email}.`,
      when: formatRelative(new Date(created.getTime() + 1000 * 60 * 60 * 24 * 2).toISOString()),
    },
    {
      icon: Phone,
      tone: "text-amber-600 bg-amber-500/10",
      title: "Discovery call",
      desc: contact.phone ? `Logged a 20-minute discovery call on ${contact.phone}.` : "Logged a 20-minute discovery call.",
      when: formatRelative(new Date(created.getTime() + 1000 * 60 * 60 * 24 * 5).toISOString()),
    },
    {
      icon: FileText,
      tone: "text-violet-600 bg-violet-500/10",
      title: "Note added",
      desc: contact.notes ? "Saved meeting notes and follow-ups." : "Reminder set for follow-up next quarter.",
      when: formatRelative(new Date(created.getTime() + 1000 * 60 * 60 * 24 * 9).toISOString()),
    },
  ]
  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-1.5">
        <Clock className="h-3 w-3" /> Recent Activity
      </p>
      <div className="relative pl-2">
        <div className="absolute left-[14px] top-2 bottom-2 w-px bg-border" />
        <div className="space-y-2.5">
          {timeline.map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="relative flex items-start gap-2.5"
            >
              <div className={cn("relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ring-2 ring-background", item.tone)}>
                <item.icon className="h-3 w-3" />
              </div>
              <div className="min-w-0 flex-1 pb-0.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-medium truncate">{item.title}</p>
                  <span className="text-[10px] text-muted-foreground shrink-0">{item.when}</span>
                </div>
                <p className="text-[11px] text-muted-foreground line-clamp-2">{item.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}

function ContactInfoRow({
  icon: Icon, label, value, href,
}: {
  icon: typeof Mail
  label: string
  value: string | null
  href?: string
}) {
  const content = (
    <div className="flex items-center gap-3 rounded-lg border border-border/50 p-2.5 transition-colors hover:bg-muted/40">
      <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/10 text-primary shrink-0">
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</p>
        <p className="text-sm font-medium truncate">{value || "—"}</p>
      </div>
      {href && value && <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground shrink-0" />}
    </div>
  )
  if (href && value) {
    return <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">{content}</a>
  }
  return content
}

// ============================================================
// Contact Form Dialog (Create + Edit)
// ============================================================
function ContactFormDialog({
  open, onOpenChange, onSaved, customers, contact,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  onSaved: () => void
  customers: SimpleCustomer[]
  contact?: Contact | null
}) {
  const isEdit = !!contact
  const [saving, setSaving] = React.useState(false)
  const [form, setForm] = React.useState<ContactFormState>(EMPTY_FORM)

  // Sync form with contact whenever dialog opens / contact changes
  React.useEffect(() => {
    if (open) {
      setForm(contact ? contactToForm(contact) : EMPTY_FORM)
    }
  }, [open, contact])

  const submit = async () => {
    if (!form.firstName || !form.lastName || !form.email) {
      toast.error("First name, last name, and email are required")
      return
    }
    setSaving(true)
    try {
      const payload = {
        ...form,
        department: form.department === "none" ? "" : form.department,
        customerId: form.customerId === "_none" || form.customerId === "unlinked" || form.customerId === "" ? null : form.customerId,
      }
      if (isEdit && contact) {
        const res = await fetch(`/api/contacts/${contact.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        })
        if (!res.ok) throw new Error()
        toast.success("Contact updated successfully")
      } else {
        const res = await fetch("/api/contacts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        })
        if (!res.ok) throw new Error()
        toast.success("Contact created successfully")
      }
      onOpenChange(false)
      onSaved()
    } catch {
      toast.error(isEdit ? "Failed to update contact" : "Failed to create contact")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {isEdit ? <Edit className="h-4 w-4 text-primary" /> : <Plus className="h-4 w-4 text-primary" />}
            {isEdit ? "Edit Contact" : "Create New Contact"}
          </DialogTitle>
          <DialogDescription>
            {isEdit ? "Update details for this contact" : "Add a new contact to your database"}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 py-2">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label className="text-xs">First Name *</Label><Input value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} placeholder="Jane" /></div>
            <div className="space-y-1.5"><Label className="text-xs">Last Name *</Label><Input value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} placeholder="Cooper" /></div>
          </div>
          <div className="space-y-1.5"><Label className="text-xs">Email *</Label><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="jane@company.com" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label className="text-xs">Phone</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91 98765 43210" /></div>
            <div className="space-y-1.5"><Label className="text-xs">Mobile</Label><Input value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} placeholder="+91 98765 43210" /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label className="text-xs">Title</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="VP Marketing" /></div>
            <div className="space-y-1.5">
              <Label className="text-xs">Department</Label>
              <Select value={form.department || "none"} onValueChange={(v) => setForm({ ...form, department: v })}>
                <SelectTrigger><SelectValue placeholder="Select department" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No Department</SelectItem>
                  {DEPARTMENTS.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Company</Label>
            <Select value={form.customerId || "unlinked"} onValueChange={(v) => setForm({ ...form, customerId: v })}>
              <SelectTrigger><SelectValue placeholder="Link to customer (optional)" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="unlinked">Unlinked / No Company</SelectItem>
                {customers.map((c) => (
                  <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label className="text-xs">LinkedIn URL</Label><Input value={form.linkedin} onChange={(e) => setForm({ ...form, linkedin: e.target.value })} placeholder="https://linkedin.com/in/…" /></div>
            <div className="space-y-1.5"><Label className="text-xs">Twitter URL</Label><Input value={form.twitter} onChange={(e) => setForm({ ...form, twitter: e.target.value })} placeholder="https://twitter.com/…" /></div>
          </div>
          <div className="space-y-1.5"><Label className="text-xs">Notes</Label><Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Notes about this contact…" rows={2} /></div>
          <label className="flex items-center gap-2 cursor-pointer rounded-lg border border-border/60 p-3 hover:bg-muted/40 transition-colors">
            <Checkbox
              checked={form.isPrimary}
              onCheckedChange={(v) => setForm({ ...form, isPrimary: v === true })}
            />
            <div className="flex items-center gap-1.5">
              <Star className="h-3.5 w-3.5 text-amber-500" />
              <span className="text-sm">Mark as primary contact</span>
            </div>
          </label>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={submit} disabled={saving} className="gradient-brand text-white">
            {saving ? (isEdit ? "Saving…" : "Creating…") : (isEdit ? "Save Changes" : "Create Contact")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ============================================================
// Merge Contacts Dialog (Side-by-side comparison & merge)
// ============================================================
function MergeContactsDialog({
  open, onOpenChange, contactA, contactB, onMerged,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  contactA: Contact
  contactB: Contact
  onMerged: () => void
}) {
  const [primaryId, setPrimaryId] = React.useState<string>(contactA.id)
  const [merging, setMerging] = React.useState(false)

  // Combined state of fields to keep
  const [fields, setFields] = React.useState<Record<string, any>>({
    firstName: contactA.firstName || "",
    lastName: contactA.lastName || "",
    email: contactA.email || "",
    phone: contactA.phone || "",
    mobile: contactA.mobile || "",
    title: contactA.title || "",
    department: contactA.department || "",
    customerId: contactA.customerId || "",
    linkedin: contactA.linkedin || "",
    notes: contactA.notes || "",
    isPrimary: contactA.isPrimary || false,
  })

  React.useEffect(() => {
    if (open) {
      setPrimaryId(contactA.id)
      setFields({
        firstName: contactA.firstName || "",
        lastName: contactA.lastName || "",
        email: contactA.email || "",
        phone: contactA.phone || "",
        mobile: contactA.mobile || "",
        title: contactA.title || "",
        department: contactA.department || "",
        customerId: contactA.customerId || "",
        linkedin: contactA.linkedin || "",
        notes: contactA.notes || "",
        isPrimary: contactA.isPrimary || false,
      })
    }
  }, [open, contactA, contactB])

  const duplicateId = primaryId === contactA.id ? contactB.id : contactA.id

  const selectFieldSource = (key: string, value: any) => {
    setFields((prev) => ({ ...prev, [key]: value }))
  }

  const handleMerge = async () => {
    setMerging(true)
    try {
      const res = await fetch("/api/contacts/merge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          primaryId,
          duplicateId,
          fields,
        }),
      })
      if (!res.ok) throw new Error()
      toast.success("Contacts merged successfully")
      onOpenChange(false)
      onMerged()
    } catch {
      toast.error("Failed to merge contacts")
    } finally {
      setMerging(false)
    }
  }

  const renderCompareRow = (label: string, fieldKey: string) => {
    const valA = (contactA as any)[fieldKey] || ""
    const valB = (contactB as any)[fieldKey] || ""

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
          {fieldKey === "isPrimary"
            ? (valA ? "Yes" : "No")
            : (String(valA) || <span className="italic text-muted-foreground/50">empty</span>)}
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
          {fieldKey === "isPrimary"
            ? (valB ? "Yes" : "No")
            : (String(valB) || <span className="italic text-muted-foreground/50">empty</span>)}
        </button>
      </div>
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] flex flex-col p-0 overflow-hidden">
        <DialogHeader className="p-5 pb-2 shrink-0">
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" /> Merge Duplicate Contacts
          </DialogTitle>
          <DialogDescription>
            Select the primary contact record to preserve. The other contact will be merged and deleted. All associated opportunities, tickets, tasks, and activities will be moved to the primary contact.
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
                  setPrimaryId(contactA.id)
                  setFields({
                    firstName: contactA.firstName || "",
                    lastName: contactA.lastName || "",
                    email: contactA.email || "",
                    phone: contactA.phone || "",
                    mobile: contactA.mobile || "",
                    title: contactA.title || "",
                    department: contactA.department || "",
                    customerId: contactA.customerId || "",
                    linkedin: contactA.linkedin || "",
                    notes: contactA.notes || "",
                    isPrimary: contactA.isPrimary || false,
                  })
                }}
                className={cn(
                  "p-2.5 rounded text-left border flex flex-col gap-0.5 min-w-0 transition-colors",
                  primaryId === contactA.id
                    ? "border-primary bg-primary/10 font-semibold text-primary"
                    : "border-border bg-background hover:bg-muted/50"
                )}
              >
                <span className="text-xs truncate font-medium">{contactA.firstName} {contactA.lastName}</span>
                <span className="text-[10px] text-muted-foreground truncate">{contactA.email || "No Email"}</span>
                <span className="text-[9px] mt-1 text-primary-500 font-bold uppercase">Record A (Keep)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPrimaryId(contactB.id)
                  setFields({
                    firstName: contactB.firstName || "",
                    lastName: contactB.lastName || "",
                    email: contactB.email || "",
                    phone: contactB.phone || "",
                    mobile: contactB.mobile || "",
                    title: contactB.title || "",
                    department: contactB.department || "",
                    customerId: contactB.customerId || "",
                    linkedin: contactB.linkedin || "",
                    notes: contactB.notes || "",
                    isPrimary: contactB.isPrimary || false,
                  })
                }}
                className={cn(
                  "p-2.5 rounded text-left border flex flex-col gap-0.5 min-w-0 transition-colors",
                  primaryId === contactB.id
                    ? "border-primary bg-primary/10 font-semibold text-primary"
                    : "border-border bg-background hover:bg-muted/50"
                )}
              >
                <span className="text-xs truncate font-medium">{contactB.firstName} {contactB.lastName}</span>
                <span className="text-[10px] text-muted-foreground truncate">{contactB.email || "No Email"}</span>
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
              {renderCompareRow("First Name", "firstName")}
              {renderCompareRow("Last Name", "lastName")}
              {renderCompareRow("Email", "email")}
              {renderCompareRow("Phone", "phone")}
              {renderCompareRow("Mobile", "mobile")}
              {renderCompareRow("Title", "title")}
              {renderCompareRow("Department", "department")}
              {renderCompareRow("LinkedIn", "linkedin")}
              {renderCompareRow("Primary Contact", "isPrimary")}
              {renderCompareRow("Notes", "notes")}
            </div>
          </div>
        </ScrollArea>

        <DialogFooter className="p-5 pt-3 shrink-0 bg-muted/20 border-t border-border/40">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={merging}>
            Cancel
          </Button>
          <Button onClick={handleMerge} disabled={merging} className="gradient-brand text-white shadow-brand animate-in fade-in">
            {merging ? "Merging…" : "Merge Contacts"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

