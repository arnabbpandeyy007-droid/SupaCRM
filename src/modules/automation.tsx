"use client"

import * as React from "react"
import {
  Workflow, Plus, Zap, Mail, UserPlus, AlertTriangle, Gift, RefreshCw,
  TrendingUp, Ticket as TicketIcon, ListTodo, ArrowRight, ArrowDown, MoreHorizontal,
  Clock, Activity, Settings2, Sparkles, Play, Pause,
} from "lucide-react"
import { motion } from "framer-motion"
import { toast } from "sonner"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { StatCard } from "@/components/ui/stat-card"
import { StatusBadge } from "@/components/ui/status-badge"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"
import { ModuleContainer } from "@/components/crm/module-container"
import { PageHeader } from "@/components/ui/page-header"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { formatRelative } from "@/lib/format"
import { cn } from "@/lib/utils"

type TriggerType = "Lead" | "Deal" | "Customer" | "Task" | "Ticket" | "Schedule"

interface Workflow {
  id: string
  name: string
  description: string
  trigger: { type: TriggerType; event: string }
  condition: string
  action: { type: string; description: string }
  enabled: boolean
  runCount: number
  lastRun: string | null
  category: string
}

const TRIGGER_TONES: Record<TriggerType, "success" | "warning" | "danger" | "info" | "brand" | "neutral"> = {
  Lead: "info",
  Deal: "brand",
  Customer: "success",
  Task: "warning",
  Ticket: "danger",
  Schedule: "neutral",
}

const TRIGGER_ICONS: Record<TriggerType, typeof UserPlus> = {
  Lead: UserPlus,
  Deal: TrendingUp,
  Customer: Gift,
  Task: ListTodo,
  Ticket: TicketIcon,
  Schedule: Clock,
}

const ACTION_ICONS: Record<string, typeof Mail> = {
  Email: Mail,
  Assign: UserPlus,
  Task: ListTodo,
  Notify: AlertTriangle,
  Discount: Gift,
  Score: Sparkles,
  Route: TicketIcon,
  Reminder: RefreshCw,
}

const INITIAL_WORKFLOWS: Workflow[] = [
  {
    id: "w1",
    name: "Auto-assign new leads",
    description: "Round-robin assignment of inbound leads to sales reps",
    trigger: { type: "Lead", event: "When a new lead is created" },
    condition: "Lead source is Website or LinkedIn AND score > 50",
    action: { type: "Assign", description: "Assign to next available rep + notify" },
    enabled: true,
    runCount: 1284,
    lastRun: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
    category: "Sales",
  },
  {
    id: "w2",
    name: "Welcome email on signup",
    description: "Send personalized welcome sequence to new customers",
    trigger: { type: "Customer", event: "When customer status becomes Active" },
    condition: "Customer type is Individual",
    action: { type: "Email", description: "Send welcome email + onboarding guide" },
    enabled: true,
    runCount: 892,
    lastRun: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    category: "Onboarding",
  },
  {
    id: "w3",
    name: "Escalate stale deals",
    description: "Flag opportunities stuck in same stage for 7+ days",
    trigger: { type: "Deal", event: "Daily check on opportunities" },
    condition: "Days in current stage > 7 AND stage not in (Closed Won, Closed Lost)",
    action: { type: "Notify", description: "Notify owner + create escalation task" },
    enabled: true,
    runCount: 234,
    lastRun: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
    category: "Sales",
  },
  {
    id: "w4",
    name: "Birthday discount campaign",
    description: "Surprise VIP customers with birthday gift",
    trigger: { type: "Schedule", event: "Daily at 9:00 AM" },
    condition: "Customer birthday = today AND segment = VIP",
    action: { type: "Discount", description: "Send 25% off coupon + personalized email" },
    enabled: true,
    runCount: 67,
    lastRun: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
    category: "Marketing",
  },
  {
    id: "w5",
    name: "Renewal reminder sequence",
    description: "30/15/7-day renewal reminders for subscription customers",
    trigger: { type: "Schedule", event: "Daily at 8:00 AM" },
    condition: "Customer has active subscription AND renewal in 30/15/7 days",
    action: { type: "Email", description: "Send renewal reminder + assign to AM" },
    enabled: true,
    runCount: 412,
    lastRun: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
    category: "Renewals",
  },
  {
    id: "w6",
    name: "Lead score update",
    description: "Recalculate lead score based on engagement signals",
    trigger: { type: "Lead", event: "When lead activity logged" },
    condition: "Activity type in (Email Open, Link Click, Site Visit)",
    action: { type: "Score", description: "Increase score by 5–15 based on activity" },
    enabled: true,
    runCount: 3127,
    lastRun: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    category: "Sales",
  },
  {
    id: "w7",
    name: "Ticket auto-routing",
    description: "Route support tickets based on category and priority",
    trigger: { type: "Ticket", event: "When a new ticket is created" },
    condition: "Priority = Urgent OR category = Technical",
    action: { type: "Route", description: "Assign to technical team + set SLA" },
    enabled: false,
    runCount: 521,
    lastRun: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
    category: "Support",
  },
  {
    id: "w8",
    name: "Follow-up task creation",
    description: "Auto-create follow-up tasks after calls and meetings",
    trigger: { type: "Task", event: "When activity type = Call or Meeting" },
    condition: "Activity outcome != Completed",
    action: { type: "Task", description: "Create follow-up task due in 2 days" },
    enabled: true,
    runCount: 1843,
    lastRun: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
    category: "Productivity",
  },
]

const TRIGGER_TYPES: TriggerType[] = ["Lead", "Deal", "Customer", "Task", "Ticket", "Schedule"]
const ACTION_TYPES = ["Email", "Assign", "Task", "Notify", "Discount", "Score", "Route", "Reminder"]
const ACTION_DESCRIPTIONS: Record<string, string> = {
  Email: "Send an email",
  Assign: "Assign to a user or team",
  Task: "Create a follow-up task",
  Notify: "Send a notification",
  Discount: "Apply a discount",
  Score: "Update lead score",
  Route: "Route to a team",
  Reminder: "Send a reminder",
}

export function AutomationModule() {
  const [workflows, setWorkflows] = React.useState<Workflow[]>(INITIAL_WORKFLOWS)
  const [loading, setLoading] = React.useState(true)
  const [createOpen, setCreateOpen] = React.useState(false)
  const [selectedId, setSelectedId] = React.useState<string | null>(null)

  React.useEffect(() => {
    const t = setTimeout(() => setLoading(false), 400)
    return () => clearTimeout(t)
  }, [])

  const toggleWorkflow = (id: string, enabled: boolean) => {
    setWorkflows((ws) => ws.map((w) => (w.id === id ? { ...w, enabled } : w)))
    const w = workflows.find((x) => x.id === id)
    toast.success(`Workflow ${enabled ? "enabled" : "paused"}`, {
      description: w ? `"${w.name}" is now ${enabled ? "active" : "paused"}` : undefined,
    })
  }

  const runNow = (id: string) => {
    setWorkflows((ws) =>
      ws.map((w) =>
        w.id === id
          ? { ...w, runCount: w.runCount + 1, lastRun: new Date().toISOString() }
          : w
      )
    )
    const w = workflows.find((x) => x.id === id)
    toast.success(`Workflow executed`, { description: w ? `"${w.name}" ran successfully` : undefined })
  }

  const deleteWorkflow = (id: string) => {
    setWorkflows((ws) => ws.filter((w) => w.id !== id))
    toast.success("Workflow deleted")
  }

  const createWorkflow = (wf: Workflow) => {
    setWorkflows((ws) => [wf, ...ws])
    toast.success(`Workflow "${wf.name}" created`, { description: "Toggle the switch to activate it" })
  }

  const activeCount = workflows.filter((w) => w.enabled).length
  const totalRuns = workflows.reduce((s, w) => s + w.runCount, 0)

  const selected = workflows.find((w) => w.id === selectedId)

  return (
    <ModuleContainer>
      <PageHeader
        title="Workflow Automation"
        description="Build rules that run your CRM on autopilot"
        icon={Workflow}
        actions={
          <Button size="sm" className="gradient-brand text-white shadow-brand gap-1.5" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" /> New Workflow
          </Button>
        }
      />

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="Active Workflows" value={activeCount} icon={Zap} subtitle={`${workflows.length} total`} gradient="brand" delay={0} />
        <StatCard title="Runs This Month" value={totalRuns.toLocaleString()} icon={Activity} change={18.4} changeLabel="vs last month" gradient="amber" delay={0.05} />
        <StatCard title="Time Saved" value="1,284h" icon={Clock} change={22.1} changeLabel="this quarter" gradient="violet" delay={0.1} />
        <StatCard title="Tasks Automated" value="3,847" icon={ListTodo} change={14.8} changeLabel="auto-created" gradient="teal" delay={0.15} />
      </div>

      {/* Workflows list */}
      <div className="space-y-3">
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)}
          </div>
        ) : (
          workflows.map((w, i) => {
            const TrigIcon = TRIGGER_ICONS[w.trigger.type]
            const ActIcon = ACTION_ICONS[w.action.type] || Settings2
            return (
              <motion.div
                key={w.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.04 }}
              >
                <Card className={cn("group transition-all hover:shadow-md", w.enabled ? "border-border/60" : "opacity-70 border-dashed")}>
                  <CardContent className="p-4 sm:p-5">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                      {/* Left: workflow info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <div className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg", w.enabled ? "gradient-brand text-white" : "bg-muted text-muted-foreground")}>
                            <Workflow className="h-5 w-5" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold truncate">{w.name}</p>
                            <p className="text-xs text-muted-foreground truncate">{w.description}</p>
                          </div>
                          <StatusBadge tone={TRIGGER_TONES[w.trigger.type]} size="sm">{w.trigger.type}</StatusBadge>
                          <Badge variant="outline" className="text-[10px]">{w.category}</Badge>
                        </div>

                        {/* Builder visualization: trigger → condition → action */}
                        <div className="mt-4 grid gap-2 sm:grid-cols-3">
                          {/* Trigger step */}
                          <div className="rounded-lg border border-info/20 bg-info/5 p-2.5">
                            <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-info">
                              <TrigIcon className="h-3 w-3" /> Trigger
                            </div>
                            <p className="mt-1 text-[11px] font-medium leading-snug">{w.trigger.event}</p>
                          </div>

                          {/* Condition step */}
                          <div className="rounded-lg border border-warning/20 bg-warning/5 p-2.5">
                            <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-amber-600 dark:text-amber-400">
                              <AlertTriangle className="h-3 w-3" /> Condition
                            </div>
                            <p className="mt-1 text-[11px] font-medium leading-snug line-clamp-2">{w.condition}</p>
                          </div>

                          {/* Action step */}
                          <div className="rounded-lg border border-success/20 bg-success/5 p-2.5">
                            <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-600 dark:text-emerald-400">
                              <ActIcon className="h-3 w-3" /> Action
                            </div>
                            <p className="mt-1 text-[11px] font-medium leading-snug">{w.action.description}</p>
                          </div>
                        </div>

                        {/* Stats */}
                        <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Activity className="h-3 w-3" />
                            <span className="font-medium text-foreground tabular-nums">{w.runCount.toLocaleString()}</span> runs
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {w.lastRun ? `Last: ${formatRelative(w.lastRun)}` : "Never run"}
                          </span>
                        </div>
                      </div>

                      {/* Right: actions */}
                      <div className="flex items-center gap-2 lg:flex-col lg:items-end">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">
                            {w.enabled ? "Active" : "Paused"}
                          </span>
                          <Switch
                            checked={w.enabled}
                            onCheckedChange={(c) => toggleWorkflow(w.id, c)}
                          />
                        </div>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-7 w-7">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => setSelectedId(w.id)}>
                              <Settings2 className="h-3.5 w-3.5 mr-2" /> View builder
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => runNow(w.id)}>
                              <Play className="h-3.5 w-3.5 mr-2" /> Run now
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => toggleWorkflow(w.id, !w.enabled)}>
                              <Pause className="h-3.5 w-3.5 mr-2" /> {w.enabled ? "Pause" : "Enable"}
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-rose-600" onClick={() => deleteWorkflow(w.id)}>
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )
          })
        )}
      </div>

      {/* Create dialog */}
      <CreateWorkflowDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreate={createWorkflow}
      />

      {/* Builder dialog */}
      <WorkflowBuilderDialog
        workflow={selected || null}
        onOpenChange={(o) => !o && setSelectedId(null)}
      />
    </ModuleContainer>
  )
}

// -------- Create Workflow Dialog --------
function CreateWorkflowDialog({
  open,
  onOpenChange,
  onCreate,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  onCreate: (wf: Workflow) => void
}) {
  const [name, setName] = React.useState("")
  const [description, setDescription] = React.useState("")
  const [triggerType, setTriggerType] = React.useState<TriggerType>("Lead")
  const [triggerEvent, setTriggerEvent] = React.useState("When a new lead is created")
  const [condition, setCondition] = React.useState("")
  const [actionType, setActionType] = React.useState("Email")
  const [actionDesc, setActionDesc] = React.useState(ACTION_DESCRIPTIONS["Email"])
  const [enabled, setEnabled] = React.useState(false)
  const [saving, setSaving] = React.useState(false)

  const submit = () => {
    if (!name.trim()) {
      toast.error("Workflow name is required")
      return
    }
    if (!condition.trim()) {
      toast.error("Condition is required")
      return
    }
    setSaving(true)
    setTimeout(() => {
      const wf: Workflow = {
        id: `w${Date.now()}`,
        name: name.trim(),
        description: description.trim() || "Custom workflow",
        trigger: { type: triggerType, event: triggerEvent || `When ${triggerType.toLowerCase()} changes` },
        condition: condition.trim(),
        action: { type: actionType, description: actionDesc },
        enabled,
        runCount: 0,
        lastRun: null,
        category: triggerType,
      }
      onCreate(wf)
      // Reset form
      setName("")
      setDescription("")
      setCondition("")
      setEnabled(false)
      setSaving(false)
      onOpenChange(false)
    }, 400)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create Workflow</DialogTitle>
          <DialogDescription>Define a trigger, condition, and action</DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 py-2">
          <div className="space-y-1.5">
            <Label className="text-xs">Workflow Name *</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Auto-assign new leads" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Description</Label>
            <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Brief description of what this workflow does" />
          </div>

          {/* Trigger */}
          <div className="rounded-lg border border-info/20 bg-info/5 p-3 space-y-2">
            <Label className="text-xs font-semibold uppercase tracking-wide text-info flex items-center gap-1.5">
              <Zap className="h-3 w-3" /> Trigger
            </Label>
            <div className="grid grid-cols-2 gap-2">
              <Select value={triggerType} onValueChange={(v) => setTriggerType(v as TriggerType)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {TRIGGER_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
              <Input value={triggerEvent} onChange={(e) => setTriggerEvent(e.target.value)} placeholder="Event description" />
            </div>
          </div>

          {/* Condition */}
          <div className="rounded-lg border border-warning/20 bg-warning/5 p-3 space-y-2">
            <Label className="text-xs font-semibold uppercase tracking-wide text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
              <AlertTriangle className="h-3 w-3" /> Condition *
            </Label>
            <Textarea
              value={condition}
              onChange={(e) => setCondition(e.target.value)}
              placeholder="e.g. Lead source is Website AND score > 50"
              rows={2}
              className="bg-background"
            />
          </div>

          {/* Action */}
          <div className="rounded-lg border border-success/20 bg-success/5 p-3 space-y-2">
            <Label className="text-xs font-semibold uppercase tracking-wide text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
              <Settings2 className="h-3 w-3" /> Action
            </Label>
            <div className="grid gap-2">
              <Select value={actionType} onValueChange={(v) => { setActionType(v); setActionDesc(ACTION_DESCRIPTIONS[v]) }}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {ACTION_TYPES.map((a) => <SelectItem key={a} value={a}>{a}</SelectItem>)}
                </SelectContent>
              </Select>
              <Input value={actionDesc} onChange={(e) => setActionDesc(e.target.value)} placeholder="Action description" />
            </div>
          </div>

          {/* Enabled */}
          <div className="flex items-center justify-between rounded-lg border border-border/60 p-3">
            <div>
              <p className="text-xs font-medium">Enable immediately</p>
              <p className="text-[10px] text-muted-foreground">Toggle off to save as draft</p>
            </div>
            <Switch checked={enabled} onCheckedChange={setEnabled} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={submit} disabled={saving} className="gradient-brand text-white">
            {saving ? "Creating…" : "Create Workflow"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// -------- Workflow Builder Dialog (visual builder) --------
function WorkflowBuilderDialog({
  workflow,
  onOpenChange,
}: {
  workflow: Workflow | null
  onOpenChange: (v: boolean) => void
}) {
  if (!workflow) return null
  const TrigIcon = TRIGGER_ICONS[workflow.trigger.type]
  const ActIcon = ACTION_ICONS[workflow.action.type] || Settings2

  return (
    <Dialog open={!!workflow} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Workflow className="h-4 w-4" /> {workflow.name}
          </DialogTitle>
          <DialogDescription>{workflow.description}</DialogDescription>
        </DialogHeader>

        <div className="py-3">
          {/* Vertical flow on mobile, horizontal on desktop */}
          <div className="flex flex-col gap-0 lg:flex-row lg:items-stretch lg:gap-0">
            {/* Step 1: Trigger */}
            <div className="flex-1">
              <FlowStep
                title="Trigger"
                icon={<TrigIcon className="h-4 w-4" />}
                tone="info"
                content={workflow.trigger.event}
                meta={workflow.trigger.type}
              />
            </div>
            <FlowArrow />
            {/* Step 2: Condition */}
            <div className="flex-1">
              <FlowStep
                title="Condition"
                icon={<AlertTriangle className="h-4 w-4" />}
                tone="warning"
                content={workflow.condition}
                meta="If matches"
              />
            </div>
            <FlowArrow />
            {/* Step 3: Action */}
            <div className="flex-1">
              <FlowStep
                title="Action"
                icon={<ActIcon className="h-4 w-4" />}
                tone="success"
                content={workflow.action.description}
                meta={workflow.action.type}
              />
            </div>
          </div>

          {/* Stats footer */}
          <div className="mt-5 grid grid-cols-3 gap-3">
            <div className="rounded-lg border border-border/60 bg-card p-3 text-center">
              <p className="text-lg font-bold tabular-nums">{workflow.runCount.toLocaleString()}</p>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Total Runs</p>
            </div>
            <div className="rounded-lg border border-border/60 bg-card p-3 text-center">
              <p className="text-lg font-bold tabular-nums">{workflow.enabled ? "Active" : "Paused"}</p>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Status</p>
            </div>
            <div className="rounded-lg border border-border/60 bg-card p-3 text-center">
              <p className="text-sm font-bold">{workflow.lastRun ? formatRelative(workflow.lastRun) : "Never"}</p>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Last Run</p>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Close</Button>
          <Button className="gradient-brand text-white" onClick={() => toast.success("Builder saved", { description: "Changes are live" })}>
            Save changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function FlowStep({
  title,
  icon,
  tone,
  content,
  meta,
}: {
  title: string
  icon: React.ReactNode
  tone: "info" | "warning" | "success"
  content: string
  meta: string
}) {
  const toneClass = {
    info: "border-info/30 bg-info/10 text-info",
    warning: "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400",
    success: "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  }[tone]
  return (
    <div className={cn("rounded-xl border p-4 h-full", toneClass)}>
      <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide">
        {icon} {title}
      </div>
      <p className="mt-2 text-sm font-medium leading-snug">{content}</p>
      <Badge variant="outline" className="mt-2 text-[10px] bg-background/60">{meta}</Badge>
    </div>
  )
}

function FlowArrow() {
  return (
    <>
      {/* Vertical arrow on mobile */}
      <div className="flex justify-center py-1.5 lg:hidden">
        <ArrowDown className="h-4 w-4 text-muted-foreground" />
      </div>
      {/* Horizontal arrow on desktop */}
      <div className="hidden lg:flex items-center justify-center px-1">
        <ArrowRight className="h-4 w-4 text-muted-foreground" />
      </div>
    </>
  )
}
