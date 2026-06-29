"use client"

import * as React from "react"
import {
  Package, Plus, Search, Boxes, DollarSign, AlertTriangle, Percent,
  MoreHorizontal, Pencil, Trash2, Eye, Tag, TrendingUp, ArrowUpRight, Warehouse,
} from "lucide-react"
import { motion } from "framer-motion"
import { toast } from "sonner"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuTrigger, DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ModuleContainer } from "@/components/crm/module-container"
import { PageHeader } from "@/components/ui/page-header"
import { StatCard } from "@/components/ui/stat-card"
import { StatusBadge } from "@/components/ui/status-badge"
import { EmptyState } from "@/components/ui/empty-state"
import { Skeleton } from "@/components/ui/skeleton"
import { formatCurrency, formatNumber, formatPercent } from "@/lib/format"
import { useUIStore } from "@/lib/store"
import { cn } from "@/lib/utils"

interface Product {
  id: string
  name: string
  sku: string
  category: string
  description: string | null
  price: number
  cost: number
  currency: string
  unit: string
  stock: number
  reorderLevel: number
  taxRate: number
  status: string
  tags: string | null
  createdAt: string
}

const CATEGORIES = ["Software", "Hardware", "Services", "Consulting", "Subscription", "Support"]
const UNITS = ["Each", "License", "Seat/Mo", "Account/Mo", "Hours", "Plan/Yr", "Project"]
const STATUSES = ["Active", "Inactive", "Discontinued"]

function productStatusTone(status: string): "success" | "neutral" | "danger" {
  if (status === "Active") return "success"
  if (status === "Discontinued") return "danger"
  return "neutral"
}

function stockTone(stock: number, reorder: number): "success" | "warning" | "danger" {
  if (stock <= 0) return "danger"
  if (stock <= reorder) return "warning"
  return "success"
}

export function ProductsModule() {
  const [products, setProducts] = React.useState<Product[]>([])
  const [loading, setLoading] = React.useState(true)
  const [search, setSearch] = React.useState("")
  const [category, setCategory] = React.useState<string>("All")
  const [createOpen, setCreateOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<Product | null>(null)

  const load = React.useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/products")
      if (res.ok) setProducts(await res.json())
    } catch {
      toast.error("Failed to load products")
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => { load() }, [load])

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase()
    return products.filter((p) => {
      const matchesSearch = !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)
      const matchesCategory = category === "All" || p.category === category
      return matchesSearch && matchesCategory
    })
  }, [products, search, category])

  const stats = React.useMemo(() => {
    const total = products.length
    const inventoryValue = products.reduce((s, p) => s + p.price * p.stock, 0)
    const lowStock = products.filter((p) => p.stock <= p.reorderLevel).length
    const avgMargin = products.length
      ? products.reduce((s, p) => s + (p.price > 0 ? ((p.price - p.cost) / p.price) * 100 : 0), 0) / products.length
      : 0
    return { total, inventoryValue, lowStock, avgMargin }
  }, [products])

  const deleteProduct = async (id: string) => {
    const prev = products
    setProducts((ps) => ps.filter((p) => p.id !== id))
    try {
      const res = await fetch(`/api/products/${id}`, { method: "DELETE" })
      if (!res.ok) throw new Error()
      toast.success("Product deleted")
    } catch {
      setProducts(prev)
      toast.error("Failed to delete product")
    }
  }

  const openEdit = (p: Product) => {
    setEditing(p)
    setCreateOpen(true)
  }

  return (
    <ModuleContainer>
      <PageHeader
        title="Products & Services"
        description="Manage your catalog, inventory, and pricing"
        icon={Package}
        actions={
          <Button size="sm" className="gradient-brand text-white shadow-brand gap-1.5" onClick={() => { setEditing(null); setCreateOpen(true) }}>
            <Plus className="h-4 w-4" /> New Product
          </Button>
        }
      />

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="Total Products" value={formatNumber(stats.total)} icon={Boxes} subtitle="In catalog" gradient="brand" delay={0} />
        <StatCard title="Inventory Value" value={formatCurrency(stats.inventoryValue, "INR", true)} icon={DollarSign} subtitle="At retail price" gradient="amber" delay={0.05} />
        <StatCard title="Low Stock" value={stats.lowStock} icon={AlertTriangle} subtitle="At or below reorder" gradient="rose" delay={0.1} />
        <StatCard title="Avg Margin" value={formatPercent(stats.avgMargin, 1)} icon={Percent} subtitle="Across catalog" gradient="teal" delay={0.15} />
      </div>

      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or SKU…"
            className="pl-9 h-9"
          />
        </div>
        <Tabs value={category} onValueChange={setCategory}>
          <TabsList className="h-9 overflow-x-auto max-w-full">
            <TabsTrigger value="All" className="text-xs">All</TabsTrigger>
            {CATEGORIES.map((c) => (
              <TabsTrigger key={c} value={c} className="text-xs">{c}</TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-56 rounded-xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="py-16">
            <EmptyState
              icon={Package}
              title="No products found"
              description="Try adjusting your search or category filter, or create a new product."
              action={
                <Button size="sm" className="gradient-brand text-white" onClick={() => { setEditing(null); setCreateOpen(true) }}>
                  <Plus className="h-4 w-4 mr-1.5" /> New Product
                </Button>
              }
            />
          </CardContent>
        </Card>
      ) : (
        <motion.div layout className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} onEdit={openEdit} onDelete={deleteProduct} />
          ))}
        </motion.div>
      )}

      <CreateProductDialog
        open={createOpen}
        onOpenChange={(v) => { setCreateOpen(v); if (!v) setEditing(null) }}
        onSaved={load}
        editing={editing}
      />
    </ModuleContainer>
  )
}

function ProductCard({
  product, index, onEdit, onDelete,
}: { product: Product; index: number; onEdit: (p: Product) => void; onDelete: (id: string) => void }) {
  const { setRoute } = useUIStore()
  const tone = stockTone(product.stock, product.reorderLevel)
  const stockPct = Math.min(100, Math.round((product.stock / Math.max(product.reorderLevel * 4, 1)) * 100))
  const margin = product.price > 0 ? ((product.price - product.cost) / product.price) * 100 : 0
  const lowStock = product.stock <= product.reorderLevel

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.03, 0.3) }}
    >
      <Card className={cn(
        "group relative h-full overflow-hidden transition-all hover:shadow-lg hover:-translate-y-0.5",
        lowStock && "border-amber-500/40 ring-1 ring-amber-500/20",
      )}>
        <CardContent className="p-4 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className={cn(
                "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                "bg-primary/10 text-primary",
              )}>
                <Package className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold leading-tight line-clamp-2">{product.name}</p>
                <Badge variant="outline" className="mt-1 text-[10px] font-mono">{product.sku}</Badge>
              </div>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onEdit(product)}><Pencil className="h-3.5 w-3.5 mr-2" /> Edit</DropdownMenuItem>
                <DropdownMenuItem onClick={() => onEdit(product)}><Eye className="h-3.5 w-3.5 mr-2" /> View details</DropdownMenuItem>
                <DropdownMenuItem onClick={() => { setRoute("inventory"); toast.info("Opening Inventory") }}><Boxes className="h-3.5 w-3.5 mr-2" /> View in Inventory</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-rose-600" onClick={() => onDelete(product.id)}>
                  <Trash2 className="h-3.5 w-3.5 mr-2" /> Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <StatusBadge tone="brand" size="sm"><Tag className="h-3 w-3" /> {product.category}</StatusBadge>
            <StatusBadge tone={productStatusTone(product.status)} size="sm" dot>{product.status}</StatusBadge>
          </div>

          {product.description && (
            <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">{product.description}</p>
          )}

          <div className="flex items-end justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Price</p>
              <p className="text-lg font-bold tabular-nums">{formatCurrency(product.price)}</p>
              <p className="text-[10px] text-muted-foreground">per {product.unit}</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground flex items-center gap-0.5 justify-end">
                <TrendingUp className="h-2.5 w-2.5" /> Margin
              </p>
              <p className={cn(
                "text-sm font-semibold tabular-nums",
                margin >= 50 ? "text-emerald-600 dark:text-emerald-400" : margin >= 25 ? "text-amber-600 dark:text-amber-400" : "text-rose-600 dark:text-rose-400",
              )}>
                {formatPercent(margin, 0)}
              </p>
            </div>
          </div>

          {/* Stock indicator */}
          <div className="rounded-lg border border-border/60 bg-muted/30 p-2.5 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Stock</span>
              <span className={cn(
                "font-semibold tabular-nums",
                tone === "success" && "text-emerald-600 dark:text-emerald-400",
                tone === "warning" && "text-amber-600 dark:text-amber-400",
                tone === "danger" && "text-rose-600 dark:text-rose-400",
              )}>
                {product.stock} {product.unit}
                {lowStock && <span className="ml-1 text-[10px]">· Low</span>}
              </span>
            </div>
            <Progress
              value={stockPct}
              className={cn(
                "h-1.5",
                tone === "danger" && "[&>div]:bg-rose-500",
                tone === "warning" && "[&>div]:bg-amber-500",
              )}
            />
            <p className="text-[10px] text-muted-foreground">Reorder at {product.reorderLevel}</p>
          </div>

          {/* Inventory link */}
          <button
            onClick={() => { setRoute("inventory"); toast.info(`Opening Inventory for ${product.name}`) }}
            className="flex w-full items-center justify-between rounded-lg border border-border/60 bg-muted/30 px-3 py-2 text-xs font-medium text-primary transition-colors hover:bg-primary/5 hover:border-primary/30"
          >
            <span className="flex items-center gap-1.5"><Warehouse className="h-3.5 w-3.5" /> View in Inventory</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </CardContent>
      </Card>
    </motion.div>
  )
}

function CreateProductDialog({
  open, onOpenChange, onSaved, editing,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  onSaved: () => void
  editing: Product | null
}) {
  const [saving, setSaving] = React.useState(false)
  const [form, setForm] = React.useState({
    name: "", sku: "", category: "Software", description: "",
    price: 0, cost: 0, unit: "Each", stock: 0, reorderLevel: 10, taxRate: 0,
    status: "Active",
  })

  React.useEffect(() => {
    if (editing) {
      setForm({
        name: editing.name,
        sku: editing.sku,
        category: editing.category,
        description: editing.description || "",
        price: editing.price,
        cost: editing.cost,
        unit: editing.unit,
        stock: editing.stock,
        reorderLevel: editing.reorderLevel,
        taxRate: editing.taxRate,
        status: editing.status,
      })
    } else {
      setForm({
        name: "", sku: "", category: "Software", description: "",
        price: 0, cost: 0, unit: "Each", stock: 0, reorderLevel: 10, taxRate: 0,
        status: "Active",
      })
    }
  }, [editing, open])

  const margin = form.price > 0 ? ((form.price - form.cost) / form.price) * 100 : 0

  const submit = async () => {
    if (!form.name || !form.sku) {
      toast.error("Product name and SKU are required")
      return
    }
    setSaving(true)
    try {
      const url = editing ? `/api/products/${editing.id}` : "/api/products"
      const method = editing ? "PATCH" : "POST"
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error || "Request failed")
      }
      toast.success(editing ? "Product updated" : "Product created")
      onOpenChange(false)
      onSaved()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to save product")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{editing ? "Edit Product" : "Create New Product"}</DialogTitle>
          <DialogDescription>
            {editing ? "Update product details and pricing" : "Add a new product or service to your catalog"}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 py-2">
          <div className="space-y-1.5">
            <Label className="text-xs">Product Name *</Label>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="SupaBuyer Pro License" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">SKU *</Label>
              <Input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} placeholder="SB-PRO-001" className="font-mono" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Category</Label>
              <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Price ($)</Label>
              <Input type="number" min={0} step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Cost ($)</Label>
              <Input type="number" min={0} step="0.01" value={form.cost} onChange={(e) => setForm({ ...form, cost: Number(e.target.value) })} />
            </div>
          </div>
          {form.price > 0 && (
            <div className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/40 px-3 py-2 text-xs">
              <span className="text-muted-foreground">Calculated margin</span>
              <span className={cn(
                "font-semibold tabular-nums",
                margin >= 50 ? "text-emerald-600 dark:text-emerald-400" : margin >= 25 ? "text-amber-600 dark:text-amber-400" : "text-rose-600 dark:text-rose-400",
              )}>
                {formatPercent(margin, 1)}
              </span>
            </div>
          )}
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Unit</Label>
              <Select value={form.unit} onValueChange={(v) => setForm({ ...form, unit: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{UNITS.map((u) => <SelectItem key={u} value={u}>{u}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Stock</Label>
              <Input type="number" min={0} value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Reorder At</Label>
              <Input type="number" min={0} value={form.reorderLevel} onChange={(e) => setForm({ ...form, reorderLevel: Number(e.target.value) })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Tax Rate (%)</Label>
              <Input type="number" min={0} step="0.1" value={form.taxRate} onChange={(e) => setForm({ ...form, taxRate: Number(e.target.value) })} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Status</Label>
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Description</Label>
            <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Brief product description…" rows={2} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={submit} disabled={saving} className="gradient-brand text-white">
            {saving ? "Saving…" : editing ? "Update Product" : "Create Product"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
