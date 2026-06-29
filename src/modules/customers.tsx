"use client"

import * as React from "react"
import {
  UserCircle, Plus, Search, Users, DollarSign, HeartPulse, AlertTriangle,
  Mail, Phone, Globe, MapPin, Building2, Calendar, Trash2, Star, Tag,
  TrendingUp, FileText, MoreHorizontal,
} from "lucide-react"
import { motion } from "framer-motion"
import { toast } from "sonner"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuTrigger, DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog"
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription,
} from "@/components/ui/sheet"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import { ModuleContainer } from "@/components/crm/module-container"
import { PageHeader } from "@/components/ui/page-header"
import { StatCard } from "@/components/ui/stat-card"
import { StatusBadge } from "@/components/ui/status-badge"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/ui/empty-state"
import {
  formatCurrency, formatDate, formatRelative, initials, colorFromString,
  healthTone, type StatusTone,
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

const SEGMENTS = ["Enterprise", "SMB", "Startup", "VIP"]
const STATUSES = ["Active", "Inactive", "Churned", "Prospect"]
const INDUSTRIES = ["Technology", "Finance", "Healthcare", "Manufacturing", "Retail", "Education", "Media", "Energy", "Real Estate", "Logistics"]
const TYPES = ["Individual", "Company"]
const OWNERS = ["Sarah Chen", "Mike Ross", "Priya Patel", "James Lee", "Anna Smith"]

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

// ============================================================
// Main Module
// ============================================================
export function CustomersModule() {
  const [customers, setCustomers] = React.useState<Customer[]>([])
  const [loading, setLoading] = React.useState(true)
  const [createOpen, setCreateOpen] = React.useState(false)
  const [selected, setSelected] = React.useState<Customer | null>(null)
  const [search, setSearch] = React.useState("")
  const [segment, setSegment] = React.useState("All")
  const [status, setStatus] = React.useState("All")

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

  return (
    <ModuleContainer>
      <PageHeader
        title="Customers"
        description="Manage your customer relationships and accounts"
        icon={UserCircle}
        actions={
          <Button size="sm" className="gradient-brand text-white shadow-brand gap-1.5" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" /> New Customer
          </Button>
        }
      />

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="Active Customers" value={activeCount} icon={Users} subtitle={`${customers.length} total`} gradient="brand" delay={0} />
        <StatCard title="Total LTV" value={formatCurrency(totalLTV, "USD", true)} icon={DollarSign} change={12.4} changeLabel="vs last qtr" gradient="amber" delay={0.05} />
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
        </div>
      </Card>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-56 rounded-xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <EmptyState
              icon={UserCircle}
              title="No customers found"
              description="Try adjusting your search or filters, or create a new customer."
              action={
                <Button size="sm" className="gradient-brand text-white" onClick={() => setCreateOpen(true)}>
                  <Plus className="h-4 w-4 mr-1.5" /> New Customer
                </Button>
              }
            />
          </CardContent>
        </Card>
      ) : (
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
              onDelete={() => deleteCustomer(c.id)}
            />
          ))}
        </motion.div>
      )}

      {/* Detail sheet */}
      <CustomerDetailSheet
        customer={selected}
        open={!!selected}
        onOpenChange={(o) => !o && setSelected(null)}
        onDelete={deleteCustomer}
      />

      {/* Create dialog */}
      <CreateCustomerDialog open={createOpen} onOpenChange={setCreateOpen} onCreated={load} />
    </ModuleContainer>
  )
}

// ============================================================
// Customer Card
// ============================================================
function CustomerCard({
  customer, onClick, onDelete,
}: {
  customer: Customer
  onClick: () => void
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
                <DropdownMenuItem onClick={onClick}><FileText className="h-3.5 w-3.5 mr-2" /> View details</DropdownMenuItem>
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
                {formatCurrency(customer.lifetimeValue, "USD", true)}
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
// Customer Detail Sheet
// ============================================================
function CustomerDetailSheet({
  customer, open, onOpenChange, onDelete,
}: {
  customer: Customer | null
  open: boolean
  onOpenChange: (o: boolean) => void
  onDelete: (id: string) => void
}) {
  if (!customer) return null
  const tags = customer.tags ? customer.tags.split(",").map((t) => t.trim()).filter(Boolean) : []

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-lg p-0">
        <SheetHeader className="p-0">
          <SheetTitle className="sr-only">{customer.name}</SheetTitle>
          <SheetDescription className="sr-only">Customer details</SheetDescription>
        </SheetHeader>

        <ScrollArea className="h-full">
          {/* Hero header */}
          <div className="relative overflow-hidden gradient-brand p-6 text-white">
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
                </div>
              </div>
            </div>

            {/* quick metrics */}
            <div className="relative mt-5 grid grid-cols-3 gap-2">
              <div className="rounded-xl bg-white/15 backdrop-blur-sm p-2.5">
                <p className="text-[10px] uppercase tracking-wide text-white/70">LTV</p>
                <p className="text-sm font-bold">{formatCurrency(customer.lifetimeValue, "USD", true)}</p>
              </div>
              <div className="rounded-xl bg-white/15 backdrop-blur-sm p-2.5">
                <p className="text-[10px] uppercase tracking-wide text-white/70">Health</p>
                <p className="text-sm font-bold">{customer.healthScore}/100</p>
              </div>
              <div className="rounded-xl bg-white/15 backdrop-blur-sm p-2.5">
                <p className="text-[10px] uppercase tracking-wide text-white/70">Revenue</p>
                <p className="text-sm font-bold">{customer.annualRevenue ? formatCurrency(customer.annualRevenue, "USD", true) : "—"}</p>
              </div>
            </div>
          </div>

          {/* Body */}
          <div className="space-y-6 p-6">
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
              <Progress
                value={customer.healthScore}
                className={cn("h-2", healthProgressClass(customer.healthScore))}
              />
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
                <InfoRow icon={DollarSign} label="Annual Revenue" value={customer.annualRevenue ? formatCurrency(customer.annualRevenue) : null} />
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

            {/* Meta */}
            <Separator />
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

            {/* Actions */}
            <div className="flex flex-col gap-2 pt-2">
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
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5 text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                onClick={() => {
                  onDelete(customer.id)
                  onOpenChange(false)
                }}
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete Customer
              </Button>
            </div>
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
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
// Create Customer Dialog
// ============================================================
function CreateCustomerDialog({
  open, onOpenChange, onCreated,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  onCreated: () => void
}) {
  const [saving, setSaving] = React.useState(false)
  const [form, setForm] = React.useState({
    name: "", type: "Company", email: "", phone: "", website: "",
    industry: "", employees: "", annualRevenue: "", segment: "SMB",
    country: "", city: "", status: "Active", notes: "",
  })

  const submit = async () => {
    if (!form.name) {
      toast.error("Customer name is required")
      return
    }
    setSaving(true)
    try {
      const res = await fetch("/api/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          employees: form.employees ? Number(form.employees) : null,
          annualRevenue: form.annualRevenue ? Number(form.annualRevenue) : null,
          healthScore: Math.floor(Math.random() * 35) + 55,
          lifetimeValue: Math.floor(Math.random() * 50000) + 5000,
          ownerId: OWNERS[Math.floor(Math.random() * OWNERS.length)],
        }),
      })
      if (!res.ok) throw new Error()
      toast.success("Customer created successfully")
      setForm({
        name: "", type: "Company", email: "", phone: "", website: "",
        industry: "", employees: "", annualRevenue: "", segment: "SMB",
        country: "", city: "", status: "Active", notes: "",
      })
      onOpenChange(false)
      onCreated()
    } catch {
      toast.error("Failed to create customer")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Customer</DialogTitle>
          <DialogDescription>Add a new customer or company to your CRM</DialogDescription>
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
            <div className="space-y-1.5"><Label className="text-xs">Annual Revenue ($)</Label><Input type="number" value={form.annualRevenue} onChange={(e) => setForm({ ...form, annualRevenue: e.target.value })} placeholder="5000000" /></div>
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
            <div className="space-y-1.5"><Label className="text-xs">Country</Label><Input value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} placeholder="United States" /></div>
            <div className="space-y-1.5"><Label className="text-xs">City</Label><Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="San Francisco" /></div>
          </div>
          <div className="space-y-1.5"><Label className="text-xs">Notes</Label><Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Notes about this customer…" rows={2} /></div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={submit} disabled={saving} className="gradient-brand text-white">
            {saving ? "Creating…" : "Create Customer"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
