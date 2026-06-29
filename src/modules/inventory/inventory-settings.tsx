"use client"

import * as React from "react"
import {
  Tag, Award, Ruler, ScanBarcode, Plug, Plus, Save, Boxes, Trash2, Edit,
  Check, Settings, Cpu, Zap, MessageCircle, Slack, Receipt, BookUser, Users,
  Building2, ExternalLink,
} from "lucide-react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { StatusBadge } from "@/components/ui/status-badge"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { CATEGORIES, BRANDS, UNITS } from "@/lib/inventory-data"
import { formatCurrency } from "@/lib/format"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

interface Integration {
  id: string
  name: string
  icon: typeof Plug
  desc: string
  category: "SupaBuyer" | "Payments" | "Accounting" | "Communication"
  status: "connected" | "available"
}

const INTEGRATIONS: Integration[] = [
  { id: "sb-crm", name: "SupaBuyer CRM", icon: Users, desc: "Sync customer orders, sales pipeline & invoices with inventory.", category: "SupaBuyer", status: "connected" },
  { id: "sb-invoice", name: "SupaBuyer Invoice", icon: Receipt, desc: "Auto-generate GST invoices on stock-out transactions.", category: "SupaBuyer", status: "connected" },
  { id: "sb-hr", name: "SupaBuyer HR", icon: Building2, desc: "Map warehouse staff & managers to inventory roles.", category: "SupaBuyer", status: "connected" },
  { id: "sb-b2b", name: "SupaBuyer B2B Marketplace", icon: Boxes, desc: "Publish inventory to B2B catalog & receive orders directly.", category: "SupaBuyer", status: "available" },
  { id: "stripe", name: "Stripe", icon: Cpu, desc: "Accept international PO payments in 135+ currencies.", category: "Payments", status: "connected" },
  { id: "razorpay", name: "Razorpay", icon: Zap, desc: "Accept UPI, cards & net-banking for Indian suppliers.", category: "Payments", status: "connected" },
  { id: "tally", name: "Tally", icon: BookUser, desc: "Sync inventory vouchers & purchase entries to Tally Prime.", category: "Accounting", status: "available" },
  { id: "zoho", name: "Zoho Books", icon: BookUser, desc: "Sync stock journals & purchase bills with Zoho Books.", category: "Accounting", status: "available" },
  { id: "slack", name: "Slack", icon: Slack, desc: "Receive stock alerts, PO approvals & daily digests in Slack.", category: "Communication", status: "connected" },
  { id: "wa", name: "WhatsApp Business", icon: MessageCircle, desc: "Send critical stock alerts via WhatsApp Business API.", category: "Communication", status: "available" },
]

export function InventorySettings() {
  const [loading, setLoading] = React.useState(true)
  const [cats, setCats] = React.useState(CATEGORIES)
  const [brands, setBrands] = React.useState(BRANDS)
  const [units, setUnits] = React.useState(UNITS)
  const [integrations, setIntegrations] = React.useState(INTEGRATIONS)
  const [tab, setTab] = React.useState("categories")
  const [dialog, setDialog] = React.useState<null | "category" | "brand" | "unit">(null)
  const [barcodeFormat, setBarcodeFormat] = React.useState("code128")
  const [settings, setSettings] = React.useState({
    autoPrint: true, rfidEnabled: false, labelPrinter: "Zebra ZD420", rfidReader: "Zebra FX9600",
    labelSize: "4x6", printQty: 1, scanBeep: true, autoSync: true, lowInkAlert: true,
  })

  React.useEffect(() => {
    const t = setTimeout(() => setLoading(false), 500)
    return () => clearTimeout(t)
  }, [])

  const toggleIntegration = (id: string) => {
    setIntegrations(is => is.map(i => i.id === id ? { ...i, status: i.status === "connected" ? "available" : "connected" } : i))
    const it = integrations.find(i => i.id === id)
    if (it) {
      toast.success(it.status === "connected" ? "Disconnected" : "Connected", { description: `${it.name} ${it.status === "connected" ? "is now disconnected" : "is now connected"}.` })
    }
  }

  const saveSection = (name: string) => {
    toast.success(`${name} saved`, { description: "Changes have been persisted successfully." })
  }

  if (loading) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-12 rounded-lg w-full max-w-md" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 9 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4 }}
        className="relative overflow-hidden rounded-2xl gradient-brand p-5 text-white shadow-brand"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.25),transparent_55%)]" />
        <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-amber-400/20 blur-2xl" />
        <div className="relative flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-white/80 flex items-center gap-1.5">
              <Settings className="h-3.5 w-3.5" /> Configuration Center
            </span>
            <h2 className="text-xl sm:text-2xl font-bold">Inventory Settings</h2>
            <p className="text-sm text-white/80 max-w-lg">
              Manage categories, brands, units, barcode/RFID hardware & ecosystem integrations.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge className="bg-white/15 text-white border-0 backdrop-blur-sm">
              <Check className="h-3 w-3 mr-1" /> All systems operational
            </Badge>
          </div>
        </div>
      </motion.div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="w-full sm:w-auto overflow-x-auto h-auto flex-wrap">
          <TabsTrigger value="categories" className="gap-1.5"><Tag className="h-3.5 w-3.5" /> Categories</TabsTrigger>
          <TabsTrigger value="brands" className="gap-1.5"><Award className="h-3.5 w-3.5" /> Brands</TabsTrigger>
          <TabsTrigger value="units" className="gap-1.5"><Ruler className="h-3.5 w-3.5" /> Units</TabsTrigger>
          <TabsTrigger value="barcode" className="gap-1.5"><ScanBarcode className="h-3.5 w-3.5" /> Barcode / RFID</TabsTrigger>
          <TabsTrigger value="integrations" className="gap-1.5"><Plug className="h-3.5 w-3.5" /> Integrations</TabsTrigger>
        </TabsList>

        {/* Categories */}
        <TabsContent value="categories" className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold">Product Categories</h3>
              <p className="text-xs text-muted-foreground mt-0.5">{cats.length} categories · {cats.reduce((s, c) => s + c.count, 0)} total products</p>
            </div>
            <Button size="sm" onClick={() => setDialog("category")} className="gradient-brand text-white border-0">
              <Plus className="h-3.5 w-3.5 mr-1" /> Add Category
            </Button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {cats.map((c, i) => (
              <motion.div key={c.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
                <Card className="group hover:shadow-md transition-all duration-300">
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-white", c.color)}>
                      <Tag className="h-5 w-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold truncate">{c.name}</p>
                      <p className="text-xs text-muted-foreground">{c.count} products</p>
                    </div>
                    <Button variant="ghost" size="sm" className="h-7 w-7 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => toast.info("Edit category", { description: c.name })}>
                      <Edit className="h-3.5 w-3.5" />
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
          <div className="flex justify-end">
            <Button onClick={() => saveSection("Categories")} className="gradient-brand text-white border-0">
              <Save className="h-4 w-4 mr-1" /> Save Changes
            </Button>
          </div>
        </TabsContent>

        {/* Brands */}
        <TabsContent value="brands" className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold">Product Brands</h3>
              <p className="text-xs text-muted-foreground mt-0.5">{brands.length} brands · {brands.reduce((s, b) => s + b.count, 0)} products</p>
            </div>
            <Button size="sm" onClick={() => setDialog("brand")} className="gradient-brand text-white border-0">
              <Plus className="h-3.5 w-3.5 mr-1" /> Add Brand
            </Button>
          </div>
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="pl-6">Brand Name</TableHead>
                    <TableHead>Product Count</TableHead>
                    <TableHead>Revenue (INR)</TableHead>
                    <TableHead className="hidden md:table-cell">Avg / Product</TableHead>
                    <TableHead className="pr-6 text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {brands.map((b, i) => (
                    <TableRow key={b.id}>
                      <TableCell className="pl-6">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                            <Award className="h-4 w-4" />
                          </div>
                          <span className="text-sm font-medium">{b.name}</span>
                          {i === 0 && <StatusBadge tone="brand" size="sm">Top</StatusBadge>}
                        </div>
                      </TableCell>
                      <TableCell className="font-medium tabular-nums">{b.count}</TableCell>
                      <TableCell className="font-semibold tabular-nums">{formatCurrency(b.revenue, "INR", true)}</TableCell>
                      <TableCell className="hidden md:table-cell tabular-nums text-muted-foreground">{formatCurrency(Math.round(b.revenue / b.count), "INR", true)}</TableCell>
                      <TableCell className="pr-6 text-right">
                        <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => toast.info("Edit brand", { description: b.name })}>
                          <Edit className="h-3.5 w-3.5" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
          <div className="flex justify-end">
            <Button onClick={() => saveSection("Brands")} className="gradient-brand text-white border-0">
              <Save className="h-4 w-4 mr-1" /> Save Changes
            </Button>
          </div>
        </TabsContent>

        {/* Units */}
        <TabsContent value="units" className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold">Units of Measure</h3>
              <p className="text-xs text-muted-foreground mt-0.5">{units.length} units across {new Set(units.map(u => u.category)).size} categories</p>
            </div>
            <Button size="sm" onClick={() => setDialog("unit")} className="gradient-brand text-white border-0">
              <Plus className="h-3.5 w-3.5 mr-1" /> Add Unit
            </Button>
          </div>
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="pl-6">Unit Name</TableHead>
                    <TableHead>Symbol</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead className="hidden md:table-cell">Used In</TableHead>
                    <TableHead className="pr-6 text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {units.map(u => (
                    <TableRow key={u.id}>
                      <TableCell className="pl-6">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 font-mono text-xs font-bold">
                            {u.symbol.slice(0, 2)}
                          </div>
                          <span className="text-sm font-medium">{u.name}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <code className="rounded bg-muted px-1.5 py-0.5 text-xs">{u.symbol}</code>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-[10px]">{u.category}</Badge>
                      </TableCell>
                      <TableCell className="hidden md:table-cell text-muted-foreground text-xs">{Math.floor(Math.random() * 12 + 1)} products</TableCell>
                      <TableCell className="pr-6 text-right">
                        <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => toast.info("Edit unit", { description: u.name })}>
                          <Edit className="h-3.5 w-3.5" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
          <div className="flex justify-end">
            <Button onClick={() => saveSection("Units")} className="gradient-brand text-white border-0">
              <Save className="h-4 w-4 mr-1" /> Save Changes
            </Button>
          </div>
        </TabsContent>

        {/* Barcode / RFID */}
        <TabsContent value="barcode" className="space-y-4">
          <div>
            <h3 className="text-base font-semibold flex items-center gap-2">
              <ScanBarcode className="h-4 w-4 text-primary" /> Barcode & RFID Configuration
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">Configure barcode format, label printer & RFID hardware</p>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {/* Barcode format */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Barcode Format</CardTitle>
                <CardDescription className="text-xs">Standard used for product labels</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "code128", name: "Code 128", desc: "Alphanumeric" },
                    { id: "ean13", name: "EAN-13", desc: "13-digit numeric" },
                    { id: "qr", name: "QR Code", desc: "2D matrix" },
                  ].map(f => (
                    <button
                      key={f.id}
                      onClick={() => setBarcodeFormat(f.id)}
                      className={cn(
                        "rounded-lg border p-3 text-left transition-all",
                        barcodeFormat === f.id
                          ? "border-primary bg-primary/5 ring-1 ring-primary"
                          : "border-border hover:border-primary/40 hover:bg-accent"
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold">{f.name}</span>
                        {barcodeFormat === f.id && <Check className="h-3 w-3 text-primary" />}
                      </div>
                      <p className="text-[10px] text-muted-foreground mt-1">{f.desc}</p>
                    </button>
                  ))}
                </div>
                <div className="rounded-lg bg-muted/40 p-3">
                  <p className="text-[10px] uppercase text-muted-foreground mb-1">Preview</p>
                  <div className="flex items-center justify-center h-12 rounded bg-background border-2 border-dashed border-border">
                    <span className="font-mono text-xs">||||  ||||| |||| |||  ||||</span>
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-1 text-center">8901234567890</p>
                </div>
              </CardContent>
            </Card>

            {/* Label printer */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Label Printer</CardTitle>
                <CardDescription className="text-xs">Hardware configuration for label printing</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="lp">Printer Model</Label>
                  <Input
                    id="lp"
                    value={settings.labelPrinter}
                    onChange={e => setSettings(s => ({ ...s, labelPrinter: e.target.value }))}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="ls">Label Size</Label>
                    <Select value={settings.labelSize} onValueChange={v => setSettings(s => ({ ...s, labelSize: v }))}>
                      <SelectTrigger id="ls" className="w-full"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="4x6">4" × 6"</SelectItem>
                        <SelectItem value="3x2">3" × 2"</SelectItem>
                        <SelectItem value="2x1">2" × 1"</SelectItem>
                        <SelectItem value="a4">A4 sheet</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="pq">Copies</Label>
                    <Input
                      id="pq" type="number" min={1}
                      value={settings.printQty}
                      onChange={e => setSettings(s => ({ ...s, printQty: parseInt(e.target.value) || 1 }))}
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between rounded-lg border p-2.5">
                  <Label htmlFor="ap" className="text-xs">Auto-print on GRN</Label>
                  <Switch id="ap" checked={settings.autoPrint} onCheckedChange={c => setSettings(s => ({ ...s, autoPrint: c }))} />
                </div>
                <div className="flex items-center justify-between rounded-lg border p-2.5">
                  <Label htmlFor="li" className="text-xs">Low ink alert</Label>
                  <Switch id="li" checked={settings.lowInkAlert} onCheckedChange={c => setSettings(s => ({ ...s, lowInkAlert: c }))} />
                </div>
              </CardContent>
            </Card>

            {/* RFID reader */}
            <Card className="lg:col-span-2">
              <CardHeader className="pb-2 flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Cpu className="h-4 w-4" /> RFID Reader Configuration
                  </CardTitle>
                  <CardDescription className="text-xs">Long-range fixed RFID reader for warehouse gates</CardDescription>
                </div>
                <Switch
                  checked={settings.rfidEnabled}
                  onCheckedChange={c => {
                    setSettings(s => ({ ...s, rfidEnabled: c }))
                    toast.success(c ? "RFID reader enabled" : "RFID reader disabled")
                  }}
                />
              </CardHeader>
              <CardContent className={cn("space-y-3 transition-opacity", !settings.rfidEnabled && "opacity-50 pointer-events-none")}>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="rr">Reader Model</Label>
                    <Input
                      id="rr"
                      value={settings.rfidReader}
                      onChange={e => setSettings(s => ({ ...s, rfidReader: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="rf">Frequency</Label>
                    <Select defaultValue="uhf">
                      <SelectTrigger id="rf" className="w-full"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="uhf">UHF (860-960 MHz)</SelectItem>
                        <SelectItem value="hf">HF (13.56 MHz)</SelectItem>
                        <SelectItem value="lf">LF (125-134 kHz)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid sm:grid-cols-3 gap-3">
                  <div className="flex items-center justify-between rounded-lg border p-2.5">
                    <Label htmlFor="sb" className="text-xs">Scan beep</Label>
                    <Switch id="sb" checked={settings.scanBeep} onCheckedChange={c => setSettings(s => ({ ...s, scanBeep: c }))} />
                  </div>
                  <div className="flex items-center justify-between rounded-lg border p-2.5">
                    <Label htmlFor="asy" className="text-xs">Auto-sync cloud</Label>
                    <Switch id="asy" checked={settings.autoSync} onCheckedChange={c => setSettings(s => ({ ...s, autoSync: c }))} />
                  </div>
                  <div className="rounded-lg border p-2.5 flex items-center justify-between">
                    <span className="text-xs">Status</span>
                    <StatusBadge tone="success" size="sm" dot>Online</StatusBadge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          <div className="flex justify-end">
            <Button onClick={() => saveSection("Barcode / RFID")} className="gradient-brand text-white border-0">
              <Save className="h-4 w-4 mr-1" /> Save Configuration
            </Button>
          </div>
        </TabsContent>

        {/* Integrations */}
        <TabsContent value="integrations" className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold">Ecosystem Integrations</h3>
              <p className="text-xs text-muted-foreground mt-0.5">{integrations.filter(i => i.status === "connected").length} of {integrations.length} connected</p>
            </div>
            <Badge variant="outline" className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 mr-1" /> SSO enabled
            </Badge>
          </div>
          {(["SupaBuyer", "Payments", "Accounting", "Communication"] as const).map(group => {
            const items = integrations.filter(i => i.category === group)
            if (!items.length) return null
            return (
              <div key={group} className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-1.5">
                  {group === "SupaBuyer" && <Building2 className="h-3 w-3" />}
                  {group === "Payments" && <Cpu className="h-3 w-3" />}
                  {group === "Accounting" && <BookUser className="h-3 w-3" />}
                  {group === "Communication" && <MessageCircle className="h-3 w-3" />}
                  {group}
                </p>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((it, i) => (
                    <motion.div key={it.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
                      <Card className={cn("h-full hover:shadow-md transition-all duration-300", it.status === "connected" && "border-emerald-500/30")}>
                        <CardContent className="p-4 space-y-3">
                          <div className="flex items-start justify-between">
                            <div className="flex items-start gap-2.5 min-w-0">
                              <div className={cn(
                                "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
                                it.status === "connected" ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" : "bg-muted text-muted-foreground"
                              )}>
                                <it.icon className="h-4.5 w-4.5" />
                              </div>
                              <div className="min-w-0">
                                <p className="text-sm font-semibold truncate">{it.name}</p>
                                <StatusBadge tone={it.status === "connected" ? "success" : "neutral"} size="sm" dot>
                                  {it.status === "connected" ? "Connected" : "Available"}
                                </StatusBadge>
                              </div>
                            </div>
                          </div>
                          <p className="text-[11px] text-muted-foreground leading-relaxed line-clamp-2">{it.desc}</p>
                          <div className="flex items-center gap-1.5">
                            <Button
                              size="sm"
                              variant={it.status === "connected" ? "outline" : "default"}
                              className={cn("h-7 text-[11px] flex-1", it.status !== "connected" && "gradient-brand text-white border-0")}
                              onClick={() => toggleIntegration(it.id)}
                            >
                              {it.status === "connected" ? (
                                <><Trash2 className="h-3 w-3 mr-1" /> Disconnect</>
                              ) : (
                                <><Plug className="h-3 w-3 mr-1" /> Connect</>
                              )}
                            </Button>
                            {it.status === "connected" && (
                              <Button
                                size="sm" variant="ghost" className="h-7 w-7 p-0"
                                onClick={() => toast.info(`Opening ${it.name} settings…`)}
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                              </Button>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </div>
            )
          })}
        </TabsContent>
      </Tabs>

      {/* Add dialog (mock — shared for category/brand/unit) */}
      <Dialog open={!!dialog} onOpenChange={o => !o && setDialog(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {dialog === "category" && <Tag className="h-5 w-5 text-primary" />}
              {dialog === "brand" && <Award className="h-5 w-5 text-primary" />}
              {dialog === "unit" && <Ruler className="h-5 w-5 text-primary" />}
              Add New {dialog === "category" ? "Category" : dialog === "brand" ? "Brand" : "Unit"}
            </DialogTitle>
            <DialogDescription>
              {dialog === "category" && "Create a new product category to organize your inventory."}
              {dialog === "brand" && "Register a new brand to assign to products."}
              {dialog === "unit" && "Define a new unit of measure for stock quantities."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            {dialog === "category" && (
              <>
                <div className="space-y-1.5">
                  <Label>Category Name</Label>
                  <Input placeholder="e.g. Hardware Components" />
                </div>
                <div className="space-y-1.5">
                  <Label>Color Tag</Label>
                  <div className="flex gap-2 flex-wrap">
                    {["bg-emerald-500", "bg-amber-500", "bg-violet-500", "bg-rose-500", "bg-teal-500", "bg-orange-500"].map(c => (
                      <button key={c} className={cn("h-7 w-7 rounded-lg", c)} type="button" />
                    ))}
                  </div>
                </div>
              </>
            )}
            {dialog === "brand" && (
              <div className="space-y-1.5">
                <Label>Brand Name</Label>
                <Input placeholder="e.g. NewBrand Inc" />
              </div>
            )}
            {dialog === "unit" && (
              <>
                <div className="space-y-1.5">
                  <Label>Unit Name</Label>
                  <Input placeholder="e.g. Dozen" />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1.5">
                    <Label>Symbol</Label>
                    <Input placeholder="e.g. dz" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Category</Label>
                    <Select defaultValue="Count">
                      <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Count">Count</SelectItem>
                        <SelectItem value="Weight">Weight</SelectItem>
                        <SelectItem value="Volume">Volume</SelectItem>
                        <SelectItem value="Length">Length</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialog(null)}>Cancel</Button>
            <Button
              className="gradient-brand text-white border-0"
              onClick={() => {
                toast.success(`${dialog} created`, { description: "Your new entry has been added." })
                setDialog(null)
              }}
            >
              <Plus className="h-4 w-4 mr-1" /> Create
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

