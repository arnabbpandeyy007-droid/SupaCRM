"use client"

import * as React from "react"
import {
  FileText, Plus, MoreHorizontal, Eye, Trash2, Download, Mail, FileOutput,
  Package, IndianRupee, Clock, TrendingUp, X, Plus as PlusIcon, Calendar, Pencil,
} from "lucide-react"
import { motion } from "framer-motion"
import { toast } from "sonner"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuLabel,
} from "@/components/ui/dropdown-menu"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { ModuleContainer } from "@/components/crm/module-container"
import { PageHeader } from "@/components/ui/page-header"
import { DataTable, type Column } from "@/components/crm/data-table"
import { StatCard } from "@/components/ui/stat-card"
import { StatusBadge } from "@/components/ui/status-badge"
import { Skeleton } from "@/components/ui/skeleton"
import { formatCurrency, formatDate, formatPercent, type StatusTone } from "@/lib/format"
import { cn } from "@/lib/utils"

interface LineItem {
  productId?: string
  name: string
  sku?: string
  qty: number
  price: number
  total: number
}

interface Customer {
  id: string
  name: string
  email: string | null
  segment: string | null
  currency: string
}

interface Product {
  id: string
  name: string
  sku: string
  price: number
  taxRate: number
  unit: string
}

interface Quotation {
  id: string
  number: string
  customerId: string | null
  customer: Customer | null
  subject: string
  status: string
  subtotal: number
  discount: number
  tax: number
  total: number
  currency: string
  validUntil: string | null
  terms: string | null
  notes: string | null
  items: string
  createdAt: string
}

const STATUSES = ["All", "Draft", "Sent", "Accepted", "Rejected", "Expired", "Invoiced"]

function quoteStatusTone(status: string): StatusTone {
  switch (status) {
    case "Accepted":
    case "Invoiced":
      return "success"
    case "Sent":
      return "info"
    case "Rejected":
    case "Expired":
      return "danger"
    case "Draft":
      return "warning"
    default:
      return "neutral"
  }
}

function parseItems(raw: string): LineItem[] {
  try {
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) return parsed as LineItem[]
  } catch {
    // ignore
  }
  return []
}

export function QuotationsModule() {
  const [quotes, setQuotes] = React.useState<Quotation[]>([])
  const [loading, setLoading] = React.useState(true)
  const [statusFilter, setStatusFilter] = React.useState("All")
  const [createOpen, setCreateOpen] = React.useState(false)
  const [viewing, setViewing] = React.useState<Quotation | null>(null)
  const [editing, setEditing] = React.useState<Quotation | null>(null)

  const load = React.useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/quotations")
      if (res.ok) setQuotes(await res.json())
    } catch {
      toast.error("Failed to load quotations")
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => { load() }, [load])

  const filtered = React.useMemo(
    () => statusFilter === "All" ? quotes : quotes.filter((q) => q.status === statusFilter),
    [quotes, statusFilter],
  )

  const stats = React.useMemo(() => {
    const total = quotes.length
    const acceptedValue = quotes.filter((q) => q.status === "Accepted").reduce((s, q) => s + q.total, 0)
    const pending = quotes.filter((q) => q.status === "Draft" || q.status === "Sent").length
    const accepted = quotes.filter((q) => q.status === "Accepted").length
    const conversion = total > 0 ? (accepted / total) * 100 : 0
    return { total, acceptedValue, pending, conversion }
  }, [quotes])

  const updateStatus = async (id: string, status: string) => {
    const prev = quotes
    setQuotes((qs) => qs.map((q) => (q.id === id ? { ...q, status } : q)))
    if (viewing?.id === id) setViewing({ ...viewing, status })
    try {
      const res = await fetch(`/api/quotations/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      })
      if (!res.ok) throw new Error()
      toast.success(`Quotation marked as ${status}`)
    } catch {
      setQuotes(prev)
      toast.error("Failed to update status")
    }
  }

  const deleteQuote = async (id: string) => {
    const prev = quotes
    setQuotes((qs) => qs.filter((q) => q.id !== id))
    try {
      const res = await fetch(`/api/quotations/${id}`, { method: "DELETE" })
      if (!res.ok) throw new Error()
      toast.success("Quotation deleted")
    } catch {
      setQuotes(prev)
      toast.error("Failed to delete quotation")
    }
  }

  const columns: Column<Quotation>[] = [
    {
      key: "number", header: "Number", sortable: true, sortValue: (r) => r.number,
      cell: (r) => <Badge variant="outline" className="font-mono text-[11px]">{r.number}</Badge>,
    },
    { key: "subject", header: "Subject", sortable: true, sortValue: (r) => r.subject, cell: (r) => <span className="text-sm font-medium">{r.subject}</span> },
    {
      key: "customer", header: "Customer", sortable: true, sortValue: (r) => r.customer?.name || "",
      cell: (r) => (
        <div className="min-w-0">
          <p className="text-sm font-medium truncate">{r.customer?.name || "—"}</p>
          <p className="text-[10px] text-muted-foreground truncate">{r.customer?.segment || ""}</p>
        </div>
      ),
    },
    { key: "status", header: "Status", cell: (r) => <StatusBadge tone={quoteStatusTone(r.status)} dot>{r.status}</StatusBadge> },
    {
      key: "total", header: "Total", sortable: true, sortValue: (r) => r.total,
      cell: (r) => <span className="text-sm font-semibold tabular-nums">{formatCurrency(r.total, "INR", true)}</span>,
    },
    {
      key: "validUntil", header: "Valid Until", sortable: true, sortValue: (r) => r.validUntil || "",
      cell: (r) => <span className="text-xs text-muted-foreground">{formatDate(r.validUntil)}</span>,
    },
    {
      key: "createdAt", header: "Created", sortable: true, sortValue: (r) => r.createdAt,
      cell: (r) => <span className="text-xs text-muted-foreground">{formatDate(r.createdAt)}</span>,
    },
  ]

  return (
    <ModuleContainer>
      <PageHeader
        title="Quotations"
        description="Create, send, and track customer quotes"
        icon={FileText}
        actions={
          <Button size="sm" className="gradient-brand text-white shadow-brand gap-1.5" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" /> New Quotation
          </Button>
        }
      />

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="Total Quotations" value={stats.total} icon={FileText} subtitle="All time" gradient="brand" delay={0} />
        <StatCard title="Accepted Value" value={formatCurrency(stats.acceptedValue, "INR", true)} icon={IndianRupee} subtitle="Won quotes" gradient="teal" delay={0.05} />
        <StatCard title="Pending" value={stats.pending} icon={Clock} subtitle="Draft + Sent" gradient="amber" delay={0.1} />
        <StatCard title="Conversion Rate" value={formatPercent(stats.conversion, 1)} icon={TrendingUp} subtitle="Accepted / total" gradient="violet" delay={0.15} />
      </div>

      {/* Status tabs */}
      <Tabs value={statusFilter} onValueChange={setStatusFilter}>
        <TabsList className="h-9 overflow-x-auto max-w-full">
          {STATUSES.map((s) => (
            <TabsTrigger key={s} value={s} className="text-xs">
              {s}
              {s !== "All" && (
                <Badge variant="secondary" className="ml-1.5 text-[9px] h-4 px-1">
                  {quotes.filter((q) => q.status === s).length}
                </Badge>
              )}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {/* Table */}
      <DataTable
        columns={columns}
        data={filtered}
        searchKeys={["number", "subject"]}
        searchPlaceholder="Search quotations…"
        pageSize={10}
        loading={loading}
        emptyTitle="No quotations found"
        emptyDescription="Create your first quotation to get started."
        rowActions={(q) => (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-7 w-7"><MoreHorizontal className="h-4 w-4" /></Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem onClick={() => setViewing(q)}><Eye className="h-3.5 w-3.5 mr-2" /> View details</DropdownMenuItem>
              <DropdownMenuItem onClick={() => { setEditing(q); setCreateOpen(true) }}><Pencil className="h-3.5 w-3.5 mr-2" /> Edit</DropdownMenuItem>
              <DropdownMenuLabel className="text-[10px] uppercase tracking-wide text-muted-foreground">Set status</DropdownMenuLabel>
              {STATUSES.filter((s) => s !== "All" && s !== q.status).map((s) => (
                <DropdownMenuItem key={s} onClick={() => updateStatus(q.id, s)}>
                  <StatusBadge tone={quoteStatusTone(s)} size="sm" dot>{s}</StatusBadge>
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-rose-600" onClick={() => deleteQuote(q.id)}>
                <Trash2 className="h-3.5 w-3.5 mr-2" /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      />

      {/* View detail dialog */}
      <QuotationDetailDialog
        quotation={viewing}
        onOpenChange={(v) => { if (!v) setViewing(null) }}
        onStatusChange={(status) => viewing && updateStatus(viewing.id, status)}
        onEdit={() => { if (viewing) { setEditing(viewing); setViewing(null); setCreateOpen(true); } }}
      />

      {/* Create dialog */}
      <CreateQuotationDialog
        open={createOpen}
        onOpenChange={(v) => {
          setCreateOpen(v)
          if (!v) setEditing(null)
        }}
        onCreated={load}
        quotation={editing}
      />
    </ModuleContainer>
  )
}

function QuotationDetailDialog({
  quotation, onOpenChange, onStatusChange, onEdit,
}: {
  quotation: Quotation | null
  onOpenChange: (v: boolean) => void
  onStatusChange: (status: string) => void
  onEdit: () => void
}) {
  if (!quotation) return null
  const items: LineItem[] = parseItems(quotation.items)

  return (
    <Dialog open={!!quotation} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[92vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-start justify-between gap-3 pr-8">
            <div>
              <DialogTitle className="text-lg leading-snug">{quotation.subject}</DialogTitle>
              <DialogDescription className="mt-1">
                Quote #{quotation.number} · {quotation.customer?.name}
              </DialogDescription>
            </div>
            <StatusBadge tone={quoteStatusTone(quotation.status)} dot>{quotation.status}</StatusBadge>
          </div>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Summary bar */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 rounded-xl border bg-muted/30 p-3 text-xs">
            <div>
              <span className="text-muted-foreground block mb-0.5">Valid Until</span>
              <span className="font-semibold">{quotation.validUntil ? formatDate(quotation.validUntil, "MMM d, yyyy") : "—"}</span>
            </div>
            <div>
              <span className="text-muted-foreground block mb-0.5">Total Value</span>
              <span className="font-semibold text-primary">{formatCurrency(quotation.total, "INR", true)}</span>
            </div>
            <div>
              <span className="text-muted-foreground block mb-0.5">Tax Rate</span>
              <span className="font-semibold">{quotation.subtotal ? Math.round((quotation.tax / (quotation.subtotal - quotation.discount)) * 100) : 18}%</span>
            </div>
            <div>
              <span className="text-muted-foreground block mb-0.5">Created Date</span>
              <span className="font-semibold">{formatDate(quotation.createdAt)}</span>
            </div>
          </div>

          {/* Line items table */}
          <div className="rounded-lg border overflow-hidden">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-muted/40 border-b border-border/60">
                  <th className="px-3 py-2 font-semibold">Item & SKU</th>
                  <th className="px-3 py-2 text-right font-semibold w-16">Qty</th>
                  <th className="px-3 py-2 text-right font-semibold w-24">Price</th>
                  <th className="px-3 py-2 text-right font-semibold w-24">Total</th>
                </tr>
              </thead>
              <tbody>
                {items.map((it, i) => (
                  <tr key={i}>
                    <td className="px-3 py-2">
                      <p className="text-sm font-medium">{it.name}</p>
                      {it.sku && <p className="text-[10px] text-muted-foreground font-mono">{it.sku}</p>}
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums">{it.qty}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{formatCurrency(it.price, "INR", true)}</td>
                    <td className="px-3 py-2 text-right font-semibold tabular-nums">{formatCurrency(it.total, "INR", true)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="ml-auto w-full max-w-xs space-y-1.5 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span className="tabular-nums">{formatCurrency(quotation.subtotal, "INR", true)}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Discount</span><span className="tabular-nums text-rose-600 dark:text-rose-400">−{formatCurrency(quotation.discount, "INR", true)}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Tax</span><span className="tabular-nums">+{formatCurrency(quotation.tax, "INR", true)}</span></div>
            <Separator />
            <div className="flex justify-between text-base font-bold"><span>Total</span><span className="tabular-nums">{formatCurrency(quotation.total, "INR", true)}</span></div>
          </div>

          {/* Terms & notes */}
          {(quotation.terms || quotation.notes) && (
            <div className="grid gap-3 sm:grid-cols-2">
              {quotation.terms && (
                <div className="rounded-lg bg-muted/40 p-3">
                  <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-semibold mb-1">Terms</p>
                  <p className="text-xs leading-relaxed">{quotation.terms}</p>
                </div>
              )}
              {quotation.notes && (
                <div className="rounded-lg bg-muted/40 p-3">
                  <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-semibold mb-1">Notes</p>
                  <p className="text-xs leading-relaxed">{quotation.notes}</p>
                </div>
              )}
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-wrap gap-2 pt-2">
            <Button size="sm" className="gradient-brand text-white gap-1.5" onClick={onEdit}>
              <Pencil className="h-3.5 w-3.5" /> Edit
            </Button>
            <Button size="sm" variant="outline" className="gap-1.5" onClick={() => toast.info("PDF export coming soon")}>
              <Download className="h-3.5 w-3.5" /> Download PDF
            </Button>
            <Button size="sm" variant="outline" className="gap-1.5" onClick={() => toast.info("Email draft opened")}>
              <Mail className="h-3.5 w-3.5" /> Email
            </Button>
            <div className="ml-auto">
              <Select value={quotation.status} onValueChange={onStatusChange}>
                <SelectTrigger className="h-8 w-36 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {STATUSES.filter((s) => s !== "All").map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function CreateQuotationDialog({
  open, onOpenChange, onCreated, quotation = null,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onCreated: () => void;
  quotation?: Quotation | null
}) {
  const isEdit = !!quotation
  const [saving, setSaving] = React.useState(false)
  const [customers, setCustomers] = React.useState<Customer[]>([])
  const [products, setProducts] = React.useState<Product[]>([])
  const [customerId, setCustomerId] = React.useState("")
  const [subject, setSubject] = React.useState("")
  const [validUntil, setValidUntil] = React.useState(() => {
    const d = new Date(); d.setDate(d.getDate() + 30)
    return d.toISOString().slice(0, 10)
  })
  const [discount, setDiscount] = React.useState(0)
  const [taxRate, setTaxRate] = React.useState(18)
  const [terms, setTerms] = React.useState("Net 30. Payment due within 30 days of invoice.")
  const [notes, setNotes] = React.useState("Thank you for choosing SupaBuyer.")
  const [items, setItems] = React.useState<Array<{ productId: string; qty: number }>>([])

  React.useEffect(() => {
    if (!open) return
    fetch("/api/customers").then((r) => r.json()).then(setCustomers).catch(() => {})
    fetch("/api/products").then((r) => r.json()).then(setProducts).catch(() => {})
  }, [open])

  React.useEffect(() => {
    if (!open) return
    if (quotation) {
      setCustomerId(quotation.customerId || "")
      setSubject(quotation.subject || "")
      setValidUntil(quotation.validUntil ? quotation.validUntil.slice(0, 10) : "")
      setDiscount(quotation.subtotal ? Math.round((quotation.discount / quotation.subtotal) * 100) : 0)
      setTaxRate(quotation.subtotal ? Math.round((quotation.tax / (quotation.subtotal - quotation.discount)) * 100) : 18)
      setTerms(quotation.terms || "")
      setNotes(quotation.notes || "")
      
      const parsedItems = parseItems(quotation.items)
      setItems(parsedItems.map(it => ({
        productId: it.productId || "",
        qty: it.qty || 1
      })))
    } else {
      reset()
    }
  }, [open, quotation])

  const lineItems = React.useMemo(() => {
    return items.map((li) => {
      const p = products.find((pp) => pp.id === li.productId)
      const price = p?.price ?? 0
      const total = price * li.qty
      return {
        productId: li.productId,
        name: p?.name ?? "Unknown product",
        sku: p?.sku,
        qty: li.qty,
        price,
        total,
      }
    })
  }, [items, products])

  const subtotal = lineItems.reduce((s, it) => s + it.total, 0)
  const discountAmt = Math.round(subtotal * (discount / 100))
  const taxAmt = Math.round((subtotal - discountAmt) * (taxRate / 100))
  const total = subtotal - discountAmt + taxAmt

  const addItem = () => {
    const first = products[0]
    if (!first) {
      toast.error("No products available — create a product first")
      return
    }
    setItems((prev) => [...prev, { productId: first.id, qty: 1 }])
  }

  const updateItem = (idx: number, patch: Partial<{ productId: string; qty: number }>) => {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, ...patch } : it)))
  }

  const removeItem = (idx: number) => {
    setItems((prev) => prev.filter((_, i) => i !== idx))
  }

  const reset = () => {
    setCustomerId(""); setSubject(""); setDiscount(0); setTaxRate(18)
    setTerms("Net 30. Payment due within 30 days of invoice.")
    setNotes("Thank you for choosing SupaBuyer.")
    setItems([])
    const d = new Date(); d.setDate(d.getDate() + 30)
    setValidUntil(d.toISOString().slice(0, 10))
  }

  const submit = async () => {
    if (!subject) { toast.error("Subject is required"); return }
    if (!customerId) { toast.error("Please select a customer"); return }
    if (lineItems.length === 0) { toast.error("Add at least one line item"); return }
    setSaving(true)
    try {
      const payload = {
        customerId,
        subject,
        subtotal,
        discount: discountAmt,
        tax: taxAmt,
        total,
        currency: "INR",
        validUntil: new Date(validUntil).toISOString(),
        terms,
        notes,
        items: JSON.stringify(lineItems),
      }
      const res = isEdit && quotation
        ? await fetch(`/api/quotations/${quotation.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          })
        : await fetch("/api/quotations", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              ...payload,
              number: `Q-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 9000) + 1000)}`,
              status: "Draft",
            }),
          })
      if (!res.ok) throw new Error()
      toast.success(isEdit ? "Quotation updated" : "Quotation created")
      reset()
      onOpenChange(false)
      onCreated()
    } catch {
      toast.error(isEdit ? "Failed to update quotation" : "Failed to create quotation")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Quotation" : "Create New Quotation"}</DialogTitle>
          <DialogDescription>
            {isEdit ? "Update quote line items and details" : "Build a quote with line items — totals auto-calculated"}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-3 py-2">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label className="text-xs">Customer *</Label>
              <Select value={customerId} onValueChange={setCustomerId}>
                <SelectTrigger className="w-full"><SelectValue placeholder="Select customer…" /></SelectTrigger>
                <SelectContent>
                  {customers.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      <span className="truncate">{c.name}</span>
                      {c.segment && <Badge variant="secondary" className="ml-1.5 text-[9px]">{c.segment}</Badge>}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Subject *</Label>
              <Input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Enterprise Platform Proposal" />
            </div>
          </div>

          {/* Line items */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs">Line Items</Label>
              <Button type="button" size="sm" variant="outline" className="h-7 text-xs gap-1" onClick={addItem}>
                <PlusIcon className="h-3 w-3" /> Add Item
              </Button>
            </div>
            <div className="rounded-lg border border-border/60 overflow-hidden">
              <div className="grid grid-cols-12 gap-2 bg-muted/40 px-3 py-2 text-[10px] uppercase tracking-wide text-muted-foreground font-semibold">
                <div className="col-span-6">Product</div>
                <div className="col-span-2 text-right">Qty</div>
                <div className="col-span-3 text-right">Amount</div>
                <div className="col-span-1" />
              </div>
              <div className="divide-y divide-border/60">
                {items.length === 0 ? (
                  <div className="px-3 py-6 text-center text-xs text-muted-foreground">No items added yet</div>
                ) : items.map((it, idx) => {
                  const p = products.find((pp) => pp.id === it.productId)
                  const amount = (p?.price ?? 0) * it.qty
                  return (
                    <div key={idx} className="grid grid-cols-12 gap-2 px-3 py-2 items-center">
                      <div className="col-span-6">
                        <Select value={it.productId} onValueChange={(v) => updateItem(idx, { productId: v })}>
                          <SelectTrigger className="h-8 w-full text-xs"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            {products.map((pp) => (
                              <SelectItem key={pp.id} value={pp.id}>
                                <span className="truncate">{pp.name}</span>
                                <span className="text-[10px] text-muted-foreground ml-1">{formatCurrency(pp.price, "INR", true)}</span>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="col-span-2">
                        <Input
                          type="number" min={1} value={it.qty}
                          onChange={(e) => updateItem(idx, { qty: Math.max(1, Number(e.target.value)) })}
                          className="h-8 text-xs text-right"
                        />
                      </div>
                      <div className="col-span-3 text-right text-sm font-medium tabular-nums">{formatCurrency(amount, "INR", true)}</div>
                      <div className="col-span-1 text-right">
                        <Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => removeItem(idx)}>
                          <X className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Discount (%)</Label>
              <Input type="number" min={0} max={100} value={discount} onChange={(e) => setDiscount(Number(e.target.value))} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Tax Rate (%)</Label>
              <Input type="number" min={0} value={taxRate} onChange={(e) => setTaxRate(Number(e.target.value))} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Valid Until</Label>
              <Input type="date" value={validUntil} onChange={(e) => setValidUntil(e.target.value)} />
            </div>
          </div>

          {/* Totals */}
          <div className="ml-auto w-full max-w-xs space-y-1.5 text-sm rounded-lg bg-muted/40 p-3">
            <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span className="tabular-nums">{formatCurrency(subtotal, "INR", true)}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Discount ({discount}%)</span><span className="tabular-nums text-rose-600 dark:text-rose-400">−{formatCurrency(discountAmt, "INR", true)}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Tax ({taxRate}%)</span><span className="tabular-nums">+{formatCurrency(taxAmt, "INR", true)}</span></div>
            <Separator />
            <div className="flex justify-between text-base font-bold"><span>Total</span><span className="tabular-nums">{formatCurrency(total, "INR", true)}</span></div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Terms</Label>
            <Textarea value={terms} onChange={(e) => setTerms(e.target.value)} rows={2} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Notes</Label>
            <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={submit} disabled={saving} className="gradient-brand text-white">
            {saving ? "Creating…" : "Create Quotation"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
