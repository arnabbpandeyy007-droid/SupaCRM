"use client"

import * as React from "react"
import {
  CalendarDays, Plus, Phone, Mail, CalendarClock, CheckSquare, RotateCw,
  AlertTriangle, ChevronLeft, ChevronRight, Inbox, Pencil, Trash2, MoreHorizontal,
} from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { toast } from "sonner"
import {
  isSameDay, isToday, isThisWeek, format, startOfWeek, addDays,
} from "date-fns"
import { DayButton } from "react-day-picker"
import { Calendar } from "@/components/ui/calendar"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Skeleton } from "@/components/ui/skeleton"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu"
import { ModuleContainer } from "@/components/crm/module-container"
import { PageHeader } from "@/components/ui/page-header"
import { StatusBadge } from "@/components/ui/status-badge"
import { StatCard } from "@/components/ui/stat-card"
import { EmptyState } from "@/components/ui/empty-state"
import {
  priorityTone, formatDate, isOverdue, initials, colorFromString,
} from "@/lib/format"
import { TEAM_MEMBERS, teamMemberName } from "@/lib/team"
import { cn } from "@/lib/utils"

// ---- Types ----
interface Task {
  id: string
  title: string
  description: string | null
  priority: string
  status: string
  type: string
  dueDate: string | null
  assigneeId: string | null
  relatedType: string | null
  completedAt: string | null
  createdAt: string
}

const TYPES = ["Task", "Call", "Meeting", "Email", "Follow-up"] as const
const PRIORITIES = ["Low", "Medium", "High", "Urgent"] as const

const TYPE_ICONS: Record<string, typeof Phone> = {
  Task: CheckSquare,
  Call: Phone,
  Meeting: CalendarClock,
  Email: Mail,
  "Follow-up": RotateCw,
}

// Map event type to dot color
const TYPE_DOT_COLOR: Record<string, string> = {
  Meeting: "bg-emerald-500",
  Call: "bg-amber-500",
  Email: "bg-sky-500",
  "Follow-up": "bg-violet-500",
  Task: "bg-muted-foreground",
}

// Context to share event counts to custom DayButton
const EventDatesContext = React.createContext<Map<string, { count: number; types: Set<string> }>>(new Map())

function CalendarDayButtonWithDots({
  className,
  day,
  modifiers,
  ...props
}: React.ComponentProps<typeof DayButton>) {
  const eventDates = React.useContext(EventDatesContext)
  const key = day.date.toDateString()
  const info = eventDates.get(key)

  // Pick top 3 distinct colors
  const dotColors = info ? Array.from(info.types).slice(0, 3).map((t) => TYPE_DOT_COLOR[t] || "bg-muted-foreground") : []

  return (
    <Button
      variant="ghost"
      size="icon"
      data-day={day.date.toLocaleDateString()}
      data-selected-single={
        modifiers.selected &&
        !modifiers.range_start &&
        !modifiers.range_end &&
        !modifiers.range_middle
      }
      className={cn(
        "data-[selected-single=true]:bg-primary data-[selected-single=true]:text-primary-foreground dark:hover:text-accent-foreground flex aspect-square size-auto w-full min-w-(--cell-size) flex-col gap-0.5 leading-none font-normal",
        className
      )}
      {...props}
    >
      <span className="text-xs">{day.date.getDate()}</span>
      {dotColors.length > 0 && (
        <span className="flex items-center justify-center gap-0.5">
          {dotColors.map((c, i) => (
            <span key={i} className={cn("h-1 w-1 rounded-full", c)} />
          ))}
        </span>
      )}
    </Button>
  )
}

export function CalendarModule() {
  const [tasks, setTasks] = React.useState<Task[]>([])
  const [loading, setLoading] = React.useState(true)
  const [selectedDate, setSelectedDate] = React.useState<Date>(new Date())
  const [month, setMonth] = React.useState<Date>(new Date())
  const [createOpen, setCreateOpen] = React.useState(false)
  const [editingEvent, setEditingEvent] = React.useState<Task | null>(null)

  const load = React.useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/tasks")
      if (res.ok) setTasks(await res.json())
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => { load() }, [load])

  // Only show events for non-completed/cancelled tasks with a dueDate
  const events = React.useMemo(
    () => tasks.filter((t) => t.dueDate && t.status !== "Cancelled"),
    [tasks]
  )

  // Map of date string -> { count, types }
  const eventDatesMap = React.useMemo(() => {
    const m = new Map<string, { count: number; types: Set<string> }>()
    for (const e of events) {
      if (!e.dueDate) continue
      const d = new Date(e.dueDate)
      const key = d.toDateString()
      const entry = m.get(key) || { count: 0, types: new Set<string>() }
      entry.count += 1
      entry.types.add(e.type)
      m.set(key, entry)
    }
    return m
  }, [events])

  // Tasks for selected date
  const agendaItems = React.useMemo(
    () => events
      .filter((t) => t.dueDate && isSameDay(new Date(t.dueDate), selectedDate))
      .sort((a, b) => {
        const ad = a.dueDate ? new Date(a.dueDate).getTime() : 0
        const bd = b.dueDate ? new Date(b.dueDate).getTime() : 0
        return ad - bd
      }),
    [events, selectedDate]
  )

  // Quick stats
  const eventsToday = events.filter((t) => t.dueDate && isToday(new Date(t.dueDate))).length
  const eventsThisWeek = events.filter((t) => t.dueDate && isThisWeek(new Date(t.dueDate), { weekStartsOn: 1 })).length
  const overdueEvents = events.filter(
    (t) => t.dueDate && t.status !== "Completed" && isOverdue(t.dueDate) && !isToday(new Date(t.dueDate))
  ).length

  // Week strip preview (mobile-friendly quick nav)
  const weekStart = startOfWeek(selectedDate, { weekStartsOn: 1 })
  const weekDays = Array.from({ length: 7 }).map((_, i) => addDays(weekStart, i))

  return (
    <ModuleContainer>
      <PageHeader
        title="Calendar"
        description="Stay on top of meetings, calls, and follow-ups"
        icon={CalendarDays}
        actions={
          <Button size="sm" className="gradient-brand text-white shadow-brand gap-1.5" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" /> New Event
          </Button>
        }
      />

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <StatCard title="Events Today" value={eventsToday} icon={CalendarDays} subtitle="Scheduled today" gradient="brand" delay={0} />
        <StatCard title="This Week" value={eventsThisWeek} icon={CalendarClock} subtitle="Upcoming 7 days" gradient="amber" delay={0.05} />
        <StatCard title="Overdue" value={overdueEvents} icon={AlertTriangle} subtitle="Past due date" gradient="rose" delay={0.1} />
      </div>

      <div className="grid gap-4 lg:grid-cols-[auto_1fr]">
        {/* Left: Calendar */}
        <Card className="lg:w-[380px]">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Month View</CardTitle>
            <CardDescription className="text-xs">Dot colors indicate event types</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center">
            {loading ? (
              <Skeleton className="h-[320px] w-full" />
            ) : (
              <EventDatesContext.Provider value={eventDatesMap}>
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={(d) => d && setSelectedDate(d)}
                  month={month}
                  onMonthChange={setMonth}
                  className="w-full"
                  components={{ DayButton: CalendarDayButtonWithDots }}
                />
              </EventDatesContext.Provider>
            )}
            {/* Legend */}
            <div className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[10px] text-muted-foreground">
              {(["Meeting", "Call", "Email", "Follow-up", "Task"] as const).map((t) => (
                <span key={t} className="flex items-center gap-1">
                  <span className={cn("h-1.5 w-1.5 rounded-full", TYPE_DOT_COLOR[t])} />
                  {t}
                </span>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Right: Agenda */}
        <Card className="flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                {isToday(selectedDate) ? "Today" : formatDate(selectedDate, "EEEE, MMM d")}
                {isToday(selectedDate) && <Badge variant="secondary" className="text-[10px]">Today</Badge>}
              </CardTitle>
              <CardDescription className="text-xs">
                {agendaItems.length} {agendaItems.length === 1 ? "event" : "events"} scheduled
              </CardDescription>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="icon"
                className="h-7 w-7"
                onClick={() => {
                  const d = new Date(selectedDate)
                  d.setDate(d.getDate() - 1)
                  setSelectedDate(d)
                }}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="h-7 text-xs"
                onClick={() => setSelectedDate(new Date())}
              >
                Today
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-7 w-7"
                onClick={() => {
                  const d = new Date(selectedDate)
                  d.setDate(d.getDate() + 1)
                  setSelectedDate(d)
                }}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="flex-1 p-0">
            <ScrollArea className="h-[420px]">
              <div className="space-y-2 px-4 pb-4">
                {loading ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <Skeleton key={i} className="h-16 w-full rounded-lg" />
                  ))
                ) : agendaItems.length === 0 ? (
                  <EmptyState
                    icon={Inbox}
                    title="No events on this day"
                    description={`Nothing scheduled for ${formatDate(selectedDate, "MMM d, yyyy")}.`}
                  />
                ) : (
                  <AnimatePresence mode="popLayout">
                    {agendaItems.map((task, idx) => (
                      <AgendaItem
                        key={task.id}
                        task={task}
                        idx={idx}
                        onEdit={() => { setEditingEvent(task); setCreateOpen(true); }}
                        onDelete={async () => {
                          try {
                            const res = await fetch(`/api/tasks/${task.id}`, { method: "DELETE" })
                            if (!res.ok) throw new Error()
                            toast.success("Event deleted")
                            load()
                          } catch {
                            toast.error("Failed to delete event")
                          }
                        }}
                        onComplete={async () => {
                          try {
                            const res = await fetch(`/api/tasks/${task.id}`, {
                              method: "PATCH",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ status: task.status === "Completed" ? "Open" : "Completed" }),
                            })
                            if (!res.ok) throw new Error()
                            toast.success(task.status === "Completed" ? "Event reopened" : "Event marked complete")
                            load()
                          } catch {
                            toast.error("Failed to update event")
                          }
                        }}
                      />
                    ))}
                  </AnimatePresence>
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      {/* Mobile week strip */}
      <div className="lg:hidden">
        <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {weekDays.map((d) => {
            const key = d.toDateString()
            const has = eventDatesMap.get(key)
            const isSel = isSameDay(d, selectedDate)
            return (
              <button
                key={key}
                onClick={() => setSelectedDate(d)}
                className={cn(
                  "flex flex-col items-center justify-center min-w-[58px] rounded-lg border px-2 py-2 transition-colors",
                  isSel ? "bg-primary text-primary-foreground border-primary" : "bg-card hover:bg-muted/60 border-border/60"
                )}
              >
                <span className="text-[10px] uppercase tracking-wide opacity-70">{format(d, "EEE")}</span>
                <span className="text-sm font-semibold">{format(d, "d")}</span>
                {has ? (
                  <span className="mt-0.5 flex gap-0.5">
                    {Array.from({ length: Math.min(has.count, 3) }).map((_, i) => (
                      <span key={i} className={cn("h-1 w-1 rounded-full", isSel ? "bg-primary-foreground" : "bg-primary")} />
                    ))}
                  </span>
                ) : (
                  <span className="mt-0.5 h-1 w-1" />
                )}
              </button>
            )
          })}
        </div>
      </div>

      <CreateEventDialog
        open={createOpen}
        onOpenChange={(v) => {
          setCreateOpen(v)
          if (!v) setEditingEvent(null)
        }}
        defaultDate={selectedDate}
        onCreated={load}
        event={editingEvent}
      />
    </ModuleContainer>
  )
}

function AgendaItem({
  task, idx, onEdit, onDelete, onComplete,
}: {
  task: Task
  idx: number
  onEdit: () => void
  onDelete: () => void
  onComplete: () => void
}) {
  const Icon = TYPE_ICONS[task.type] || CheckSquare
  const due = task.dueDate ? new Date(task.dueDate) : null
  const overdue = task.status !== "Completed" && due && isOverdue(due) && !isToday(due)
  const completed = task.status === "Completed"
  const cancelled = task.status === "Cancelled"
  const assigneeName = teamMemberName(task.assigneeId)

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.2, delay: idx * 0.03 }}
      className={cn(
        "flex items-start gap-3 rounded-lg border border-border/60 bg-card p-3 transition-all hover:shadow-sm hover:border-primary/30",
        completed && "opacity-60",
        cancelled && "opacity-50",
        overdue && "border-rose-500/40 bg-rose-500/[0.03]"
      )}
    >
      {/* Time column */}
      <div className="flex flex-col items-center min-w-[52px] pt-0.5">
        <span className="text-xs font-semibold tabular-nums">
          {due ? format(due, "h:mm") : "—"}
        </span>
        <span className="text-[10px] text-muted-foreground">
          {due ? format(due, "a") : ""}
        </span>
      </div>
      {/* Icon */}
      <div className={cn(
        "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
        completed ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
          : cancelled ? "bg-rose-500/10 text-rose-600 dark:text-rose-400"
          : overdue ? "bg-rose-500/10 text-rose-600 dark:text-rose-400"
          : "bg-primary/10 text-primary"
      )}>
        <Icon className="h-4 w-4" />
      </div>
      {/* Content */}
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <p className={cn("text-sm font-medium leading-snug", (completed || cancelled) && "line-through text-muted-foreground")}>
            {task.title}
          </p>
          <div className="flex items-center gap-1.5 shrink-0">
            <StatusBadge tone={priorityTone(task.priority)} size="sm" dot>{task.priority}</StatusBadge>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-6 w-6 p-0 hover:bg-muted"><MoreHorizontal className="h-3.5 w-3.5 text-muted-foreground" /></Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40 text-xs">
                <DropdownMenuItem onClick={onComplete} className="text-xs">
                  {completed ? <RotateCw className="h-3.5 w-3.5 mr-2" /> : <CheckSquare className="h-3.5 w-3.5 mr-2" />}
                  {completed ? "Reopen" : "Mark complete"}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={onEdit} className="text-xs">
                  <Pencil className="h-3.5 w-3.5 mr-2" /> Edit Event
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-rose-600 text-xs" onClick={onDelete}>
                  <Trash2 className="h-3.5 w-3.5 mr-2" /> Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        {task.description && (
          <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">{task.description}</p>
        )}
        <div className="mt-1.5 flex items-center gap-2">
          <Badge variant="outline" className="text-[10px] py-0 px-1.5">{task.type}</Badge>
          {task.relatedType && (
            <Badge variant="outline" className="text-[10px] py-0 px-1.5">{task.relatedType}</Badge>
          )}
          {overdue && (
            <span className="text-[10px] font-medium text-rose-600 dark:text-rose-400 flex items-center gap-0.5">
              <AlertTriangle className="h-2.5 w-2.5" /> Overdue
            </span>
          )}
          {completed && (
            <span className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400">Completed</span>
          )}
          <div className="ml-auto flex items-center gap-1">
            <Avatar className="h-5 w-5" title={assigneeName}>
              <AvatarFallback className={cn("text-[8px] font-semibold", colorFromString(assigneeName))}>
                {initials(assigneeName)}
              </AvatarFallback>
            </Avatar>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

function CreateEventDialog({
  open, onOpenChange, defaultDate, onCreated, event = null,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  defaultDate: Date
  onCreated: () => void
  event?: Task | null
}) {
  const isEdit = !!event
  const [saving, setSaving] = React.useState(false)
  const [form, setForm] = React.useState({
    title: "",
    description: "",
    type: "Meeting" as string,
    priority: "Medium" as string,
    date: format(defaultDate, "yyyy-MM-dd"),
    time: "10:00",
    assigneeId: "u1",
  })

  React.useEffect(() => {
    if (!open) return
    if (event) {
      const evDate = event.dueDate ? new Date(event.dueDate) : null
      setForm({
        title: event.title || "",
        description: event.description || "",
        type: event.type || "Meeting",
        priority: event.priority || "Medium",
        date: evDate ? format(evDate, "yyyy-MM-dd") : format(defaultDate, "yyyy-MM-dd"),
        time: evDate ? format(evDate, "HH:mm") : "10:00",
        assigneeId: event.assigneeId || "u1",
      })
    } else {
      setForm({
        title: "",
        description: "",
        type: "Meeting",
        priority: "Medium",
        date: format(defaultDate, "yyyy-MM-dd"),
        time: "10:00",
        assigneeId: "u1",
      })
    }
  }, [open, event, defaultDate])

  const submit = async () => {
    if (!form.title.trim()) {
      toast.error("Event title is required")
      return
    }
    setSaving(true)
    try {
      const dueDate = new Date(`${form.date}T${form.time || "09:00"}:00`)
      const payload = {
        title: form.title.trim(),
        description: form.description || null,
        type: form.type,
        priority: form.priority,
        dueDate: dueDate.toISOString(),
        assigneeId: form.assigneeId || null,
      }
      const res = isEdit && event
        ? await fetch(`/api/tasks/${event.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          })
        : await fetch("/api/tasks", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              ...payload,
              status: "Open",
              relatedType: null,
            }),
          })
      if (!res.ok) throw new Error()
      toast.success(isEdit ? "Event updated" : "Event scheduled")
      setForm({ title: "", description: "", type: "Meeting", priority: "Medium", date: format(defaultDate, "yyyy-MM-dd"), time: "10:00", assigneeId: "u1" })
      onOpenChange(false)
      onCreated()
    } catch {
      toast.error(isEdit ? "Failed to update event" : "Failed to create event")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Calendar Event" : "New Calendar Event"}</DialogTitle>
          <DialogDescription>
            {isEdit ? "Update details of scheduled event" : "Schedule a meeting, call, or follow-up"}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 py-2">
          <div className="space-y-1.5">
            <Label className="text-xs">Title *</Label>
            <Input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Product demo with Acme"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Description</Label>
            <Textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Agenda, attendees, or notes…"
              rows={2}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Type</Label>
              <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Priority</Label>
              <Select value={form.priority} onValueChange={(v) => setForm({ ...form, priority: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {PRIORITIES.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Date</Label>
              <Input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Time</Label>
              <Input
                type="time"
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Assignee</Label>
            <Select value={form.assigneeId} onValueChange={(v) => setForm({ ...form, assigneeId: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {TEAM_MEMBERS.map((m) => <SelectItem key={m.id} value={m.id}>{m.name} · {m.role}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={submit} disabled={saving} className="gradient-brand text-white">
            {saving ? (isEdit ? "Saving…" : "Scheduling…") : (isEdit ? "Save Changes" : "Schedule Event")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
