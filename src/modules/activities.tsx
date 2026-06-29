"use client"

import * as React from "react"
import {
  Activity, Phone, Mail, CalendarClock, FileText, MessageSquare,
  MapPin, Plus, Search, ArrowDownLeft, ArrowUpRight, Clock, Inbox,
} from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { toast } from "sonner"
import { isThisWeek } from "date-fns"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ModuleContainer } from "@/components/crm/module-container"
import { PageHeader } from "@/components/ui/page-header"
import { StatusBadge } from "@/components/ui/status-badge"
import { StatCard } from "@/components/ui/stat-card"
import { EmptyState } from "@/components/ui/empty-state"
import { formatRelative, initials, colorFromString } from "@/lib/format"
import { TEAM_MEMBERS } from "@/lib/team"
import { cn } from "@/lib/utils"

interface ActivityRecord {
  id: string
  type: string // Call, Email, Meeting, Note, WhatsApp, Visit
  title: string
  description: string | null
  direction: string | null // Incoming, Outgoing
  duration: number | null // minutes
  outcome: string | null
  performedBy: string | null
  occurredAt: string
  createdAt: string
}

const TYPE_TABS = [
  { id: "all", label: "All", icon: Activity },
  { id: "Call", label: "Calls", icon: Phone },
  { id: "Email", label: "Emails", icon: Mail },
  { id: "Meeting", label: "Meetings", icon: CalendarClock },
  { id: "Note", label: "Notes", icon: FileText },
  { id: "WhatsApp", label: "WhatsApp", icon: MessageSquare },
  { id: "Visit", label: "Visits", icon: MapPin },
] as const

const TYPE_META: Record<string, { icon: typeof Phone; bg: string; fg: string; ring: string }> = {
  Call: { icon: Phone, bg: "bg-amber-500/10", fg: "text-amber-600 dark:text-amber-400", ring: "ring-amber-500/20" },
  Email: { icon: Mail, bg: "bg-sky-500/10", fg: "text-sky-600 dark:text-sky-400", ring: "ring-sky-500/20" },
  Meeting: { icon: CalendarClock, bg: "bg-emerald-500/10", fg: "text-emerald-600 dark:text-emerald-400", ring: "ring-emerald-500/20" },
  Note: { icon: FileText, bg: "bg-violet-500/10", fg: "text-violet-600 dark:text-violet-400", ring: "ring-violet-500/20" },
  WhatsApp: { icon: MessageSquare, bg: "bg-teal-500/10", fg: "text-teal-600 dark:text-teal-400", ring: "ring-teal-500/20" },
  Visit: { icon: MapPin, bg: "bg-rose-500/10", fg: "text-rose-600 dark:text-rose-400", ring: "ring-rose-500/20" },
}

const ACTIVITY_TYPES = ["Call", "Email", "Meeting", "Note", "WhatsApp", "Visit"] as const
const DIRECTIONS = ["Incoming", "Outgoing"] as const

function formatDuration(min: number | null): string {
  if (!min || min <= 0) return ""
  if (min < 60) return `${min}m`
  const h = Math.floor(min / 60)
  const m = min % 60
  return m ? `${h}h ${m}m` : `${h}h`
}

export function ActivitiesModule() {
  const [activities, setActivities] = React.useState<ActivityRecord[]>([])
  const [loading, setLoading] = React.useState(true)
  const [activeTab, setActiveTab] = React.useState<string>("all")
  const [search, setSearch] = React.useState("")
  const [createOpen, setCreateOpen] = React.useState(false)

  const load = React.useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/activities")
      if (res.ok) setActivities(await res.json())
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => { load() }, [load])

  const filtered = React.useMemo(() => {
    return activities.filter((a) => {
      if (activeTab !== "all" && a.type !== activeTab) return false
      if (search.trim()) {
        const q = search.toLowerCase()
        return (
          a.title.toLowerCase().includes(q) ||
          (a.description?.toLowerCase().includes(q) ?? false) ||
          (a.performedBy?.toLowerCase().includes(q) ?? false)
        )
      }
      return true
    })
  }, [activities, activeTab, search])

  // Stats
  const total = activities.length
  const thisWeek = activities.filter((a) => isThisWeek(new Date(a.occurredAt), { weekStartsOn: 1 })).length
  const calls = activities.filter((a) => a.type === "Call").length
  const emails = activities.filter((a) => a.type === "Email").length

  return (
    <ModuleContainer>
      <PageHeader
        title="Activities"
        description="A unified timeline of every interaction with your customers"
        icon={Activity}
        actions={
          <Button size="sm" className="gradient-brand text-white shadow-brand gap-1.5" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" /> Log Activity
          </Button>
        }
      />

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard title="Total Activities" value={total} icon={Activity} subtitle="All time" gradient="brand" delay={0} />
        <StatCard title="This Week" value={thisWeek} icon={CalendarClock} subtitle="Last 7 days" gradient="teal" delay={0.05} />
        <StatCard title="Calls Logged" value={calls} icon={Phone} subtitle="Inbound + outbound" gradient="amber" delay={0.1} />
        <StatCard title="Emails Sent" value={emails} icon={Mail} subtitle="Tracked" gradient="violet" delay={0.15} />
      </div>

      {/* Filter tabs + search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="h-9 flex-wrap">
            {TYPE_TABS.map((t) => {
              const Icon = t.icon
              const count = t.id === "all" ? activities.length : activities.filter((a) => a.type === t.id).length
              return (
                <TabsTrigger key={t.id} value={t.id} className="text-xs gap-1.5">
                  <Icon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{t.label}</span>
                  <span className="sm:hidden">{t.label}</span>
                  <Badge variant="secondary" className="ml-0.5 text-[9px] h-4 px-1">{count}</Badge>
                </TabsTrigger>
              )
            })}
          </TabsList>
        </Tabs>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search activities…"
            className="pl-9 h-9"
          />
        </div>
      </div>

      {/* Timeline */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="space-y-3 p-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="flex gap-4">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-1/3" />
                    <Skeleton className="h-3 w-full" />
                    <Skeleton className="h-3 w-2/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={Inbox}
              title="No activities found"
              description="Try adjusting your filters or log a new activity."
              action={
                <Button size="sm" className="gradient-brand text-white shadow-brand gap-1.5" onClick={() => setCreateOpen(true)}>
                  <Plus className="h-4 w-4" /> Log Activity
                </Button>
              }
            />
          ) : (
            <ScrollArea className="h-[640px]">
              <div className="relative px-4 py-4 sm:px-6">
                {/* Timeline vertical line */}
                <div className="absolute left-[35px] sm:left-[47px] top-6 bottom-6 w-px bg-border/60" />
                <div className="space-y-4">
                  <AnimatePresence mode="popLayout">
                    {filtered.map((a, idx) => (
                      <TimelineItem key={a.id} activity={a} idx={idx} />
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>

      <CreateActivityDialog open={createOpen} onOpenChange={setCreateOpen} onCreated={load} />
    </ModuleContainer>
  )
}

function TimelineItem({ activity, idx }: { activity: ActivityRecord; idx: number }) {
  const meta = TYPE_META[activity.type] || TYPE_META.Note
  const Icon = meta.icon
  const isIncoming = activity.direction === "Incoming"
  const isOutgoing = activity.direction === "Outgoing"
  const DirectionIcon = isIncoming ? ArrowDownLeft : ArrowUpRight

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 8 }}
      transition={{ duration: 0.2, delay: Math.min(idx * 0.02, 0.3) }}
      className="relative flex gap-3 sm:gap-4"
    >
      {/* Icon bubble */}
      <div className={cn(
        "relative z-10 flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-full ring-2 ring-background",
        meta.bg, meta.fg
      )}>
        <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
        {(isIncoming || isOutgoing) && (
          <span className={cn(
            "absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full ring-2 ring-background",
            isIncoming ? "bg-emerald-500 text-white" : "bg-sky-500 text-white"
          )}>
            <DirectionIcon className="h-2.5 w-2.5" />
          </span>
        )}
      </div>

      {/* Content */}
      <div className="min-w-0 flex-1 pb-2">
        <div className="rounded-lg border border-border/60 bg-card p-3 transition-colors hover:bg-muted/30">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className={cn("text-[10px] gap-1", meta.fg, meta.bg, "border-transparent")}>
                  <Icon className="h-2.5 w-2.5" />
                  {activity.type}
                </Badge>
                <h4 className="text-sm font-semibold leading-snug">{activity.title}</h4>
              </div>
              {activity.description && (
                <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{activity.description}</p>
              )}
            </div>
            <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground shrink-0">
              <Clock className="h-2.5 w-2.5" />
              {formatRelative(activity.occurredAt)}
            </div>
          </div>

          {/* Meta row */}
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {activity.direction && (
              <StatusBadge
                tone={isIncoming ? "success" : "info"}
                size="sm"
              >
                {activity.direction}
              </StatusBadge>
            )}
            {activity.duration && activity.duration > 0 && (
              <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground">
                <Clock className="h-2.5 w-2.5" />
                {formatDuration(activity.duration)}
              </span>
            )}
            {activity.outcome && (
              <Badge variant="outline" className="text-[10px] py-0 px-1.5">
                Outcome: {activity.outcome}
              </Badge>
            )}
            {activity.performedBy && (
              <div className="ml-auto flex items-center gap-1.5">
                <Avatar className="h-5 w-5">
                  <AvatarFallback className={cn("text-[8px] font-semibold", colorFromString(activity.performedBy))}>
                    {initials(activity.performedBy)}
                  </AvatarFallback>
                </Avatar>
                <span className="text-[10px] text-muted-foreground">{activity.performedBy}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  )
}

function CreateActivityDialog({
  open, onOpenChange, onCreated,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  onCreated: () => void
}) {
  const [saving, setSaving] = React.useState(false)
  const now = new Date()
  const [form, setForm] = React.useState({
    type: "Call" as string,
    title: "",
    description: "",
    direction: "Outgoing" as string,
    duration: 15,
    occurredAt: `${now.toISOString().slice(0, 10)}T${now.toTimeString().slice(0, 5)}`,
    performedBy: "Sarah Chen",
  })

  const submit = async () => {
    if (!form.title.trim()) {
      toast.error("Activity title is required")
      return
    }
    setSaving(true)
    try {
      const res = await fetch("/api/activities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: form.type,
          title: form.title.trim(),
          description: form.description || null,
          direction: form.direction || null,
          duration: (form.type === "Call" || form.type === "Meeting") ? Number(form.duration) || null : null,
          occurredAt: form.occurredAt ? new Date(form.occurredAt).toISOString() : new Date().toISOString(),
          performedBy: form.performedBy || null,
        }),
      })
      if (!res.ok) throw new Error()
      toast.success("Activity logged")
      const resetNow = new Date()
      setForm({
        type: "Call",
        title: "",
        description: "",
        direction: "Outgoing",
        duration: 15,
        occurredAt: `${resetNow.toISOString().slice(0, 10)}T${resetNow.toTimeString().slice(0, 5)}`,
        performedBy: "Sarah Chen",
      })
      onOpenChange(false)
      onCreated()
    } catch {
      toast.error("Failed to log activity")
    } finally {
      setSaving(false)
    }
  }

  const showDuration = form.type === "Call" || form.type === "Meeting"

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Log Activity</DialogTitle>
          <DialogDescription>Record an interaction with a customer or prospect</DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 py-2">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Type</Label>
              <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {ACTIVITY_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Direction</Label>
              <Select value={form.direction} onValueChange={(v) => setForm({ ...form, direction: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {DIRECTIONS.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                  <SelectItem value="—">—</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Title *</Label>
            <Input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Discovery call with Acme"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Description</Label>
            <Textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Summary of the interaction, next steps, outcomes…"
              rows={3}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Occurred At</Label>
              <Input
                type="datetime-local"
                value={form.occurredAt}
                onChange={(e) => setForm({ ...form, occurredAt: e.target.value })}
              />
            </div>
            {showDuration && (
              <div className="space-y-1.5">
                <Label className="text-xs">Duration (min)</Label>
                <Input
                  type="number"
                  min={1}
                  value={form.duration}
                  onChange={(e) => setForm({ ...form, duration: Number(e.target.value) })}
                />
              </div>
            )}
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Performed By</Label>
            <Select value={form.performedBy} onValueChange={(v) => setForm({ ...form, performedBy: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {TEAM_MEMBERS.map((m) => <SelectItem key={m.id} value={m.name}>{m.name} · {m.role}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={submit} disabled={saving} className="gradient-brand text-white">
            {saving ? "Logging…" : "Log Activity"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
