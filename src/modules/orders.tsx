"use client"

import * as React from "react"
import {
  ShoppingCart, Plus, MoreHorizontal, Eye, Trash2, X, Plus as PlusIcon,
  Package, Truck, CheckCircle2, DollarSign, ChevronRight, Calendar,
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
import { formatCurrency, formatDate, isOverdue, type StatusTone } from "@/lib/format"
import { cn } from "@/lib/utils"

interface LineItem {
  productId?: string
  name: string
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
  stock: number
}

interface SalesOrder {
  id: string
  number: string
  customerId: string | null
  customer: Customer | null
  status: string
  subtotal: number
  tax: number
  total: number
  currency: string
  deliveryDate: string | null
  items: string
  createdAt: string
}

const STATUSES = ["All", "Pending", "Confirmed", "Processing", "Shipped", "Delivered", "Cancelled"]

const STATUS_FLOW = ["Pending", "Confirmed", "Processing", "Shipped", "Delivered"]

function orderStatusTone(status: string): StatusTone {
  switch (status) {
    case "Delivered":
      return "success"
    case "Shipped":
      return "info"
    case "Processing":
    case "Confirmed":
      return "brand"
    case "Pending":
      return "warning"
    case "Cancelled":
      return "danger"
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

export function OrdersModule() {
  const [orders, setOrders] = React.useState<SalesOrder[]>([])
  const [loading, setLoading] = React.useState(true)
  const [statusFilter, setStatusFilter] = React.useState("All")
  const [createOpen, setCreateOpen] = React.useState(false)
  const [viewing, setViewing] = React.useState<SalesOrder | null>(null)

  const load = React.useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/orders")
      if (res.ok) setOrders(await res.json())
    } catch {
      toast.error("Failed to load sales orders")
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => { load() }, [load])

  const filtered = React.useMemo(
    () => statusFilter === "All" ? orders : orders.filter((o) => o.status === statusFilter),
    [orders, statusFilter],
  )

  const stats = React.useMemo(() => {
    const total = orders.length
    const delivered = orders.filter((o) => o.status === "Delivered").length
    const pendingValue = orders
      .filter((o) => o.status !== "Delivered" && o.status !== "Cancelled")
      .reduce((s, o) => s + o.total, 0)
    const totalValue = orders.filter((o) => o.status !== "Cancelled").reduce((s, o) => s + o.total, 0)
    return { total, delivered, pendingValue, totalValue }
  }, [orders])

  const updateStatus = async (id: string, status: string) => {
    const prev = orders
    setOrders((os) => os.map((o) => (o.id === id ? { ...o, status } : o)))
    if (viewing?.id === id) setViewing({ ...viewing, status })
    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      })
      if (!res.ok) throw new Error()
      toast.success(`Order moved to ${status}`)
    } catch {
      setOrders(prev)
      toast.error("Failed to update status")
    }
  }

  const deleteOrder = async (id: string) => {
    const prev = orders
    setOrders((os) => os.filter((o) => o.id !== id))
    try {
      const res = await fetch(`/api/orders/${id}`, { method: "DELETE" })
      if (!res.ok) throw new Error()
      toast.success("Order deleted")
    } catch {
      setOrders(prev)
      toast.error("Failed to delete order")
    }
  }

  const nextStatus = (current: string): string | null => {
    const idx = STATUS_FLOW.indexOf(current)
    if (idx === -1 || idx === STATUS_FLOW.length - 1) return null
    return STATUS_FLOW[idx + 1]
  }

  const columns: Column<SalesOrder>[] = [
    {
      key: "number", header: "Number", sortable: true, sortValue: (r) => r.number,
      cell: (r) => <Badge variant="outline" className="font-mono text-[11px]">{r.number}</Badge>,
    },
    {
      key: "customer", header: "Customer", sortable: true, sortValue: (r) => r.customer?.name || "",
      cell: (r) => (
        <div className="min-w-0">
          <p className="text-sm font-medium truncate">{r.customer?.name || "—"}</p>
          <p className="text-[10px] text-muted-foreground truncate">{r.customer?.segment || ""}</p>
        </div>
      ),
    },
    { key: "status", header: "Status", cell: (r) => <StatusBadge tone={orderStatusTone(r.status)} dot>{r.status}</StatusBadge> },
    {
      key: "total", header: "Total", sortable: true, sortValue: (r) => r.total,
      cell: (r) => <span className="text-sm font-semibold tabular-nums">{formatCurrency(r.total, "INR", true)}</span>,
    },
    {
      key: "deliveryDate", header: "Delivery Date", sortable: true, sortValue: (r) => r.deliveryDate || "",
      cell: (r) => {
        const overdue = r.deliveryDate && isOverdue(r.deliveryDate) && r.status !== "Delivered" && r.status !== "Cancelled"
        return (
          <span className={cn("text-xs", overdue ? "text-rose-600 dark:text-rose-400 font-medium" : "text-muted-foreground")}>
            {formatDate(r.deliveryDate)}
            {overdue && <span className="ml-1 text-[10px]">· overdue</span>}
          </span>
        )
      },
    },
    {
      key: "createdAt", header: "Created", sortable: true, sortValue: (r) => r.createdAt,
      cell: (r) => <span className="text-xs text-muted-foreground">{formatDate(r.createdAt)}</span>,
    },
  ]

  return (
    <ModuleContainer>
      <PageHeader
        title="Sales Orders"
        description="Track and fulfill customer orders"
        icon={ShoppingCart}
        actions={
          <Button size="sm" className="gradient-brand text-white shadow-brand gap-1.5" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" /> New Order
          </Button>
        }
      />

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="Total Orders" value={stats.total} icon={ShoppingCart} subtitle="All time" gradient="brand" delay={0} />
        <StatCard title="Delivered" value={stats.delivered} icon={CheckCircle2} subtitle="Fulfilled orders" gradient="teal" delay={0.05} />
        <StatCard title="Pending Value" value={formatCurrency(stats.pendingValue, "INR", true)} icon={Package} subtitle="In progress" gradient="amber" delay={0.1} />
        <StatCard title="Total Order Value" value={formatCurrency(stats.totalValue, "INR", true)} icon={DollarSign} subtitle="Excl. cancelled" gradient="violet" delay={0.15} />
      </div>

      {/* Status tabs */}
      <Tabs value={statusFilter} onValueChange={setStatusFilter}>
        <TabsList className="h-9 overflow-x-auto max-w-full">
          {STATUSES.map((s) => (
            <TabsTrigger key={s} value={s} className="text-xs">
              {s}
              {s !== "All" && (
                <Badge variant="secondary" className="ml-1.5 text-[9px] h-4 px-1">
                  {orders.filter((o) => o.status === s).length}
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
        searchKeys={["number"]}
        searchPlaceholder="Search by order number…"
        pageSize={10}
        loading={loading}
        emptyTitle="No orders found"
        emptyDescription="Create your first sales order to get started."
        rowActions={(o) => (
          <div className="flex items-center gap-1">
            {nextStatus(o.status) && (
              <Button
                size="sm"
                variant="outline"
                className="h-7 text-xs gap-1 hidden sm:inline-flex"
                onClick={() => updateStatus(o.id, nextStatus(o.status)!)}
              >
                {nextStatus(o.status)} <ChevronRight className="h-3 w-3" />
              </Button>
            )}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-7 w-7"><MoreHorizontal className="h-4 w-4" /></Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onClick={() => setViewing(o)}><Eye className="h-3.5 w-3.5 mr-2" /> View details</DropdownMenuItem>
                <DropdownMenuLabel className="text-[10px] uppercase tracking-wide text-muted-foreground">Set status</DropdownMenuLabel>
                {STATUSES.filter((s) => s !== "All" && s !== o.status).map((s) => (
                  <DropdownMenuItem key={s} onClick={() => updateStatus(o.id, s)}>
                    <StatusBadge tone={orderStatusTone(s)} size="sm" dot>{s}</StatusBadge>
                  </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-rose-600" onClick={() => deleteOrder(o.id)}>
                  <Trash2 className="h-3.5 w-3.5 mr-2" /> Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      />

      {/* View detail dialog */}
      <OrderDetailDialog
        order={viewing}
        onOpenChange={(v) => { if (!v) setViewing(null) }}
        onStatusChange={(status) => viewing && updateStatus(viewing.id, status)}
      />

      {/* Create dialog */}
      <CreateOrderDialog open={createOpen} onOpenChange={setCreateOpen} onCreated={load} />
    </ModuleContainer>
  )
}

function OrderDetailDialog({
  order, onOpenChange, onStatusChange,
}: {
  order: SalesOrder | null
  onOpenChange: (v: boolean) => void
  onStatusChange: (status: string) => void
}) {
  if (!order) return null
  const items = parseItems(order.items)
  const overdue = order.deliveryDate && isOverdue(order.deliveryDate) && order.status !== "Delivered" && order.status !== "Cancelled"

  return (
    <Dialog open={!!order} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 flex-wrap">
            <Badge variant="outline" className="font-mono">{order.number}</Badge>
            <StatusBadge tone={orderStatusTone(order.status)} dot>{order.status}</StatusBadge>
            {overdue && <StatusBadge tone="danger" size="sm">Overdue</StatusBadge>}
          </DialogTitle>
          <DialogDescription>Order details & fulfillment</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Meta */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
            <div className="space-y-0.5">
              <p className="text-muted-foreground uppercase tracking-wide text-[10px]">Customer</p>
              <p className="font-medium truncate">{order.customer?.name || "—"}</p>
            </div>
            <div className="space-y-0.5">
              <p className="text-muted-foreground uppercase tracking-wide text-[10px]">Segment</p>
              <p className="font-medium">{order.customer?.segment || "—"}</p>
            </div>
            <div className="space-y-0.5">
              <p className="text-muted-foreground uppercase tracking-wide text-[10px] flex items-center gap-1"><Calendar className="h-2.5 w-2.5" /> Delivery</p>
              <p className={cn("font-medium", overdue && "text-rose-600 dark:text-rose-400")}>{formatDate(order.deliveryDate)}</p>
            </div>
            <div className="space-y-0.5">
              <p className="text-muted-foreground uppercase tracking-wide text-[10px]">Created</p>
              <p className="font-medium">{formatDate(order.createdAt)}</p>
            </div>
          </div>

          {/* Delivery banner */}
          <div className={cn(
            "flex items-center gap-3 rounded-lg border p-3",
            order.status === "Delivered"
              ? "border-emerald-500/30 bg-emerald-500/5"
              : overdue
                ? "border-rose-500/30 bg-rose-500/5"
                : "border-amber-500/30 bg-amber-500/5",
          )}>
            <div className={cn(
              "flex h-9 w-9 items-center justify-center rounded-lg",
              order.status === "Delivered" ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                : overdue ? "bg-rose-500/15 text-rose-600 dark:text-rose-400"
                : "bg-amber-500/15 text-amber-600 dark:text-amber-400",
            )}>
              {order.status === "Delivered" ? <CheckCircle2 className="h-5 w-5" /> : <Truck className="h-5 w-5" />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium">
                {order.status === "Delivered"
                  ? "Order delivered"
                  : overdue
                    ? "Delivery overdue"
                    : "Delivery on schedule"}
              </p>
              <p className="text-xs text-muted-foreground">
                {order.status === "Delivered"
                  ? "Fulfillment complete."
                  : `Expected by ${formatDate(order.deliveryDate)}`}
              </p>
            </div>
          </div>

          <Separator />

          {/* Line items */}
          <div className="rounded-lg border border-border/60 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/40 border-b">
                <tr>
                  <th className="text-left px-3 py-2 text-[10px] uppercase tracking-wide text-muted-foreground font-semibold">Item</th>
                  <th className="text-right px-3 py-2 text-[10px] uppercase tracking-wide text-muted-foreground font-semibold">Qty</th>
                  <th className="text-right px-3 py-2 text-[10px] uppercase tracking-wide text-muted-foreground font-semibold">Price</th>
                  <th className="text-right px-3 py-2 text-[10px] uppercase tracking-wide text-muted-foreground font-semibold">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {items.length === 0 ? (
                  <tr><td colSpan={4} className="px-3 py-6 text-center text-xs text-muted-foreground">No line items</td></tr>
                ) : items.map((it, i) => (
                  <tr key={i}>
                    <td className="px-3 py-2"><p className="text-sm font-medium">{it.name}</p></td>
                    <td className="px-3 py-2 text-right text-sm tabular-nums">{it.qty}</td>
                    <td className="px-3 py-2 text-right text-sm tabular-nums">{formatCurrency(it.price)}</td>
                    <td className="px-3 py-2 text-right text-sm font-semibold tabular-nums">{formatCurrency(it.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="ml-auto w-full max-w-xs space-y-1.5 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span className="tabular-nums">{formatCurrency(order.subtotal)}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Tax</span><span className="tabular-nums">+{formatCurrency(order.tax)}</span></div>
            <Separator />
            <div className="flex justify-between text-base font-bold"><span>Total</span><span className="tabular-nums">{formatCurrency(order.total)}</span></div>
          </div>

          {/* Status update */}
          <div className="flex flex-wrap items-center gap-2 pt-2">
            <span className="text-xs text-muted-foreground">Update status:</span>
            <Select value={order.status} onValueChange={onStatusChange}>
              <SelectTrigger className="h-8 w-40 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                {STATUSES.filter((s) => s !== "All").map((s) => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function CreateOrderDialog({
  open, onOpenChange, onCreated,
}: { open: boolean; onOpenChange: (v: boolean) => void; onCreated: () => void }) {
  const [saving, setSaving] = React.useState(false)
  const [customers, setCustomers] = React.useState<Customer[]>([])
  const [products, setProducts] = React.useState<Product[]>([])
  const [customerId, setCustomerId] = React.useState("")
  const [deliveryDate, setDeliveryDate] = React.useState(() => {
    const d = new Date(); d.setDate(d.getDate() + 7)
    return d.toISOString().slice(0, 10)
  })
  const [taxRate, setTaxRate] = React.useState(10)
  const [notes, setNotes] = React.useState("")
  const [items, setItems] = React.useState<Array<{ productId: string; qty: number }>>([])

  React.useEffect(() => {
    if (!open) return
    fetch("/api/customers").then((r) => r.json()).then(setCustomers).catch(() => {})
    fetch("/api/products").then((r) => r.json()).then(setProducts).catch(() => {})
  }, [open])

  const lineItems = React.useMemo(() => {
    return items.map((li) => {
      const p = products.find((pp) => pp.id === li.productId)
      const price = p?.price ?? 0
      const total = price * li.qty
      return { productId: li.productId, name: p?.name ?? "Unknown product", qty: li.qty, price, total }
    })
  }, [items, products])

  const subtotal = lineItems.reduce((s, it) => s + it.total, 0)
  const taxAmt = Math.round(subtotal * (taxRate / 100))
  const total = subtotal + taxAmt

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
    setCustomerId(""); setTaxRate(10); setNotes(""); setItems([])
    const d = new Date(); d.setDate(d.getDate() + 7)
    setDeliveryDate(d.toISOString().slice(0, 10))
  }

  const submit = async () => {
    if (!customerId) { toast.error("Please select a customer"); return }
    if (lineItems.length === 0) { toast.error("Add at least one line item"); return }
    setSaving(true)
    try {
      const number = `SO-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 9000) + 2000)}`
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          number,
          customerId,
          status: "Pending",
          subtotal,
          tax: taxAmt,
          total,
          currency: "INR",
          deliveryDate: new Date(deliveryDate).toISOString(),
          items: JSON.stringify(lineItems),
          notes,
        }),
      })
      if (!res.ok) throw new Error()
      toast.success("Sales order created")
      reset()
      onOpenChange(false)
      onCreated()
    } catch {
      toast.error("Failed to create order")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Sales Order</DialogTitle>
          <DialogDescription>Build an order with line items — totals auto-calculated</DialogDescription>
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
              <Label className="text-xs">Delivery Date</Label>
              <Input type="date" value={deliveryDate} onChange={(e) => setDeliveryDate(e.target.value)} />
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
                  const lowStock = p && it.qty > p.stock
                  return (
                    <div key={idx} className="grid grid-cols-12 gap-2 px-3 py-2 items-center">
                      <div className="col-span-6">
                        <Select value={it.productId} onValueChange={(v) => updateItem(idx, { productId: v })}>
                          <SelectTrigger className="h-8 w-full text-xs"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            {products.map((pp) => (
                              <SelectItem key={pp.id} value={pp.id}>
                                <span className="truncate">{pp.name}</span>
                                <span className="text-[10px] text-muted-foreground ml-1">{formatCurrency(pp.price, "INR", true)} · {pp.stock} in stock</span>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {lowStock && (
                          <p className="text-[10px] text-amber-600 dark:text-amber-400 mt-0.5">
                            Only {p?.stock} in stock
                          </p>
                        )}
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

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Tax Rate (%)</Label>
              <Input type="number" min={0} value={taxRate} onChange={(e) => setTaxRate(Number(e.target.value))} />
            </div>
          </div>

          {/* Totals */}
          <div className="ml-auto w-full max-w-xs space-y-1.5 text-sm rounded-lg bg-muted/40 p-3">
            <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span className="tabular-nums">{formatCurrency(subtotal)}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Tax ({taxRate}%)</span><span className="tabular-nums">+{formatCurrency(taxAmt)}</span></div>
            <Separator />
            <div className="flex justify-between text-base font-bold"><span>Total</span><span className="tabular-nums">{formatCurrency(total)}</span></div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Notes</Label>
            <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} placeholder="Internal notes, shipping instructions…" />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={submit} disabled={saving} className="gradient-brand text-white">
            {saving ? "Creating…" : "Create Order"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
