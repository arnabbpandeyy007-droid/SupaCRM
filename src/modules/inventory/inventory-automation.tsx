"use client"

import * as React from "react"
import {
  Zap, Bell, CalendarClock, AlertTriangle, FileCheck, Mail, MessageCircle,
  Slack, Plus, ArrowRight, Workflow, Clock, Send, Timer, Settings2,
  Bot, PlayCircle, CheckCircle2, Activity, ShieldCheck,
} from "lucide-react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { StatCard } from "@/components/ui/stat-card"
import { StatusBadge } from "@/components/ui/status-badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

interface AutomationRule {
  id: string
  name: string
  icon: typeof Zap
  trigger: string
  condition: string
  action: string
  enabled: boolean
  runs: number
  lastRun: string
  category: "Reorder" | "Alert" | "Workflow" | "Notification"
  tone: "brand" | "warning" | "danger" | "info" | "success"
}

const INITIAL_RULES: AutomationRule[] = [
  {
    id: "ar1", name: "Automatic Reorder", icon: Zap, trigger: "Stock ≤ safety level", condition: "Product is Active & ABC=A",
    action: "Create draft PO to primary supplier", enabled: true, runs: 142, lastRun: "12 min ago",
    category: "Reorder", tone: "brand",
  },
  {
    id: "ar2", name: "Low Stock Alerts", icon: Bell, trigger: "Stock ≤ reorder level", condition: "Any warehouse",
    action: "Send email + push notification to manager", enabled: true, runs: 389, lastRun: "3 min ago",
    category: "Alert", tone: "warning",
  },
  {
    id: "ar3", name: "Expiry Alerts", icon: CalendarClock, trigger: "Batch expires in ≤ 30 days", condition: "Expiry-tracked products",
    action: "Quarantine batch & notify QC team", enabled: true, runs: 28, lastRun: "1 hour ago",
    category: "Alert", tone: "danger",
  },
  {
    id: "ar4", name: "Negative Stock Alerts", icon: AlertTriangle, trigger: "Stock < 0 detected", condition: "Any product",
    action: "Halt sales & page warehouse manager", enabled: true, runs: 3, lastRun: "2 days ago",
    category: "Alert", tone: "danger",
  },
  {
    id: "ar5", name: "Approval Workflow", icon: FileCheck, trigger: "PO value > ₹5,00,000", condition: "All warehouses",
    action: "Route to Finance Head for approval", enabled: true, runs: 47, lastRun: "4 hours ago",
    category: "Workflow", tone: "info",
  },
  {
    id: "ar6", name: "Email Notifications", icon: Mail, trigger: "Daily 09:00 IST", condition: "Daily digest",
    action: "Send inventory summary email to stakeholders", enabled: true, runs: 365, lastRun: "Today 09:00",
    category: "Notification", tone: "info",
  },
  {
    id: "ar7", name: "WhatsApp Alerts", icon: MessageCircle, trigger: "Critical stock event", condition: "Stock = 0 or Damage > 5%",
    action: "Send WhatsApp Business message to managers", enabled: false, runs: 87, lastRun: "Yesterday 16:22",
    category: "Notification", tone: "success",
  },
  {
    id: "ar8", name: "Slack Integration", icon: Slack, trigger: "PO received fully", condition: "Any PO status = Received",
    action: "Post update to #inventory-ops Slack channel", enabled: true, runs: 215, lastRun: "30 min ago",
    category: "Notification", tone: "info",
  },
]

const TRIGGERS = [
  "Stock ≤ reorder level", "Stock ≤ safety level", "Stock = 0", "Batch expiring soon",
  "PO received", "PO value exceeds threshold", "Damage detected", "Daily scheduled",
  "Weekly scheduled", "Negative stock", "New product added", "Supplier rating drops",
]
const CONDITIONS = [
  "Any warehouse", "Specific warehouse", "ABC class A only", "Expiry-tracked products",
  "Active products", "High-value items only", "All products", "Specific category",
]
const ACTIONS = [
  "Create draft PO", "Send email notification", "Send push notification", "Send WhatsApp message",
  "Post to Slack", "Quarantine batch", "Route for approval", "Generate report",
  "Adjust reorder level", "Schedule physical count",
]

const toneClass: Record<string, string> = {
  brand: "bg-primary/10 text-primary border-primary/20",
  warning: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
  danger: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
  info: "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20",
  success: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
}

export function InventoryAutomation() {
  const [loading, setLoading] = React.useState(true)
  const [rules, setRules] = React.useState<AutomationRule[]>(INITIAL_RULES)
  const [open, setOpen] = React.useState(false)
  const [form, setForm] = React.useState({ name: "", trigger: TRIGGERS[0], condition: CONDITIONS[0], action: ACTIONS[0], enabled: true })

  React.useEffect(() => {
    const t = setTimeout(() => setLoading(false), 500)
    return () => clearTimeout(t)
  }, [])

  const toggleRule = (id: string) => {
    setRules(rs => rs.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r))
    const r = rules.find(r => r.id === id)
    if (r) {
      toast.success(`Rule ${r.enabled ? "disabled" : "enabled"}`, { description: r.name })
    }
  }

  const createRule = () => {
    if (!form.name.trim()) {
      toast.error("Rule name required")
      return
    }
    const newRule: AutomationRule = {
      id: `ar${rules.length + 1}`,
      name: form.name,
      icon: Zap,
      trigger: form.trigger,
      condition: form.condition,
      action: form.action,
      enabled: form.enabled,
      runs: 0,
      lastRun: "Never",
      category: "Workflow",
      tone: "brand",
    }
    setRules([newRule, ...rules])
    toast.success("Rule created", { description: `"${form.name}" is now ${form.enabled ? "active" : "paused"}.` })
    setOpen(false)
    setForm({ name: "", trigger: TRIGGERS[0], condition: CONDITIONS[0], action: ACTIONS[0], enabled: true })
  }

  if (loading) {
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
        <Skeleton className="h-80 rounded-xl" />
        <div className="grid gap-3 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-44 rounded-xl" />)}
        </div>
      </div>
    )
  }

  const activeCount = rules.filter(r => r.enabled).length
  const totalRuns = rules.reduce((s, r) => s + r.runs, 0)

  return (
    <div className="space-y-5">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4 }}
        className="relative overflow-hidden rounded-2xl gradient-brand p-5 text-white shadow-brand"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.25),transparent_55%)]" />
        <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-amber-400/20 blur-2xl" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-white/80 flex items-center gap-1.5">
              <Workflow className="h-3.5 w-3.5" /> Workflow Automation Engine
            </span>
            <h2 className="text-xl sm:text-2xl font-bold">Inventory Automation</h2>
            <p className="text-sm text-white/80 max-w-lg">
              Build trigger-based rules to auto-reorder, alert, approve & notify across email, WhatsApp & Slack.
            </p>
          </div>
          <Button
            size="sm"
            variant="secondary"
            className="bg-white text-primary hover:bg-white/90 gap-1.5"
            onClick={() => setOpen(true)}
          >
            <Plus className="h-4 w-4" /> New Rule
          </Button>
        </div>
      </motion.div>

      {/* StatCards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="Active Rules" value={activeCount} icon={Zap} gradient="brand" subtitle={`${rules.length} total configured`} delay={0} />
        <StatCard title="Runs This Month" value={totalRuns.toLocaleString()} icon={Activity} change={18.5} changeLabel="vs last month" gradient="amber" delay={0.05} />
        <StatCard title="Alerts Sent" value="1,247" icon={Bell} change={22.3} changeLabel="this month" gradient="rose" delay={0.1} />
        <StatCard title="Time Saved" value="84h" icon={Timer} gradient="teal" subtitle="~₹2.1L manual effort" delay={0.15} />
      </div>

      {/* Workflow Builder Visual */}
      <Card className="relative overflow-hidden border-primary/30">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-amber-500/5 to-transparent" />
        <CardHeader className="relative pb-2 flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              <Workflow className="h-4 w-4 text-primary" /> Workflow Builder
            </CardTitle>
            <CardDescription className="text-xs">Visualise how triggers flow into actions</CardDescription>
          </div>
          <StatusBadge tone="brand" size="sm">Example: Auto Reorder</StatusBadge>
        </CardHeader>
        <CardContent className="relative">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-stretch">
            {/* Trigger */}
            <div className="flex-1 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400">
                  <Zap className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Step 1</p>
                  <p className="text-xs font-semibold">Trigger</p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">When stock falls below</p>
              <p className="text-sm font-bold">Safety Stock Level</p>
              <div className="mt-2 flex flex-wrap gap-1">
                <Badge variant="outline" className="text-[9px] py-0">Realtime</Badge>
                <Badge variant="outline" className="text-[9px] py-0">Per SKU</Badge>
              </div>
            </div>

            <div className="flex items-center justify-center lg:flex-col">
              <ArrowRight className="h-5 w-5 text-muted-foreground rotate-90 lg:rotate-0" />
            </div>

            {/* Condition */}
            <div className="flex-1 rounded-xl border border-sky-500/30 bg-sky-500/5 p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-500/15 text-sky-600 dark:text-sky-400">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Step 2</p>
                  <p className="text-xs font-semibold">Condition</p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">If product is Active and</p>
              <p className="text-sm font-bold">ABC Class = A</p>
              <div className="mt-2 flex flex-wrap gap-1">
                <Badge variant="outline" className="text-[9px] py-0">Filter</Badge>
                <Badge variant="outline" className="text-[9px] py-0">Smart</Badge>
              </div>
            </div>

            <div className="flex items-center justify-center lg:flex-col">
              <ArrowRight className="h-5 w-5 text-muted-foreground rotate-90 lg:rotate-0" />
            </div>

            {/* Action */}
            <div className="flex-1 rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                  <FileCheck className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Step 3</p>
                  <p className="text-xs font-semibold">Action</p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">Auto-create draft PO to</p>
              <p className="text-sm font-bold">Primary Supplier</p>
              <div className="mt-2 flex flex-wrap gap-1">
                <Badge variant="outline" className="text-[9px] py-0">PO Draft</Badge>
                <Badge variant="outline" className="text-[9px] py-0">Approval</Badge>
              </div>
            </div>

            <div className="flex items-center justify-center lg:flex-col">
              <ArrowRight className="h-5 w-5 text-muted-foreground rotate-90 lg:rotate-0" />
            </div>

            {/* Result */}
            <div className="flex-1 rounded-xl border border-primary/30 gradient-brand p-4 text-white">
              <div className="flex items-center gap-2 mb-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/20">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wide text-white/70">Result</p>
                  <p className="text-xs font-semibold">Outcomes</p>
                </div>
              </div>
              <p className="text-xs text-white/85">142 POs auto-created</p>
              <p className="text-sm font-bold">₹4.2L saved</p>
              <div className="mt-2 flex flex-wrap gap-1">
                <Badge className="bg-white/20 text-white border-0 text-[9px] py-0">Auto</Badge>
                <Badge className="bg-white/20 text-white border-0 text-[9px] py-0">Logged</Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Rule cards */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-base font-semibold flex items-center gap-2">
              <Bot className="h-4 w-4 text-primary" /> Automation Rules
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">{activeCount} active · {rules.length - activeCount} paused</p>
          </div>
          <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
            <Plus className="h-3.5 w-3.5 mr-1" /> New Rule
          </Button>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {rules.map((r, i) => (
            <motion.div
              key={r.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
            >
              <Card className={cn("group hover:shadow-md transition-all duration-300 overflow-hidden", !r.enabled && "opacity-70")}>
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <div className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border", toneClass[r.tone])}>
                        <r.icon className="h-4.5 w-4.5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold leading-tight truncate">{r.name}</p>
                        <div className="flex items-center gap-1.5 mt-1">
                          <StatusBadge tone={r.enabled ? "success" : "neutral"} size="sm" dot>{r.enabled ? "Active" : "Paused"}</StatusBadge>
                          <Badge variant="outline" className="text-[9px] py-0">{r.category}</Badge>
                        </div>
                      </div>
                    </div>
                    <Switch checked={r.enabled} onCheckedChange={() => toggleRule(r.id)} />
                  </div>

                  {/* Flow mini */}
                  <div className="rounded-lg bg-muted/40 p-2.5 space-y-1.5">
                    <div className="flex items-start gap-2">
                      <span className="text-[9px] uppercase text-amber-600 dark:text-amber-400 font-bold mt-0.5 w-12 shrink-0">Trigger</span>
                      <p className="text-[11px] text-muted-foreground">{r.trigger}</p>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="text-[9px] uppercase text-sky-600 dark:text-sky-400 font-bold mt-0.5 w-12 shrink-0">If</span>
                      <p className="text-[11px] text-muted-foreground">{r.condition}</p>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="text-[9px] uppercase text-emerald-600 dark:text-emerald-400 font-bold mt-0.5 w-12 shrink-0">Then</span>
                      <p className="text-[11px] font-medium">{r.action}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                      <span className="flex items-center gap-1"><PlayCircle className="h-3 w-3" />{r.runs} runs</span>
                      <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{r.lastRun}</span>
                    </div>
                    <Button
                      variant="ghost" size="sm" className="h-7 text-[11px]"
                      onClick={() => toast.success("Running rule manually", { description: r.name })}
                    >
                      <PlayCircle className="h-3 w-3 mr-1" /> Run now
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>

      {/* New Rule Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-primary" /> Create Automation Rule
            </DialogTitle>
            <DialogDescription>
              Define a trigger, condition & action. The rule will run automatically when the trigger fires.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="r-name">Rule Name</Label>
              <Input
                id="r-name"
                placeholder="e.g. Auto-reorder Steel Rod"
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              />
            </div>

            <div className="space-y-1.5">
              <Label>Trigger</Label>
              <Select value={form.trigger} onValueChange={v => setForm(f => ({ ...f, trigger: v }))}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TRIGGERS.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Condition (If)</Label>
              <Select value={form.condition} onValueChange={v => setForm(f => ({ ...f, condition: v }))}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CONDITIONS.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Action (Then)</Label>
              <Select value={form.action} onValueChange={v => setForm(f => ({ ...f, action: v }))}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ACTIONS.map(a => <SelectItem key={a} value={a}>{a}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between rounded-lg border p-3">
              <div className="space-y-0.5">
                <Label htmlFor="r-enabled" className="text-sm">Enable immediately</Label>
                <p className="text-[11px] text-muted-foreground">Rule starts running as soon as it's saved.</p>
              </div>
              <Switch
                id="r-enabled"
                checked={form.enabled}
                onCheckedChange={c => setForm(f => ({ ...f, enabled: c }))}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button className="gradient-brand text-white border-0" onClick={createRule}>
              <Plus className="h-4 w-4 mr-1" /> Create Rule
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
