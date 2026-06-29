"use client"

import * as React from "react"
import {
  ListTodo, Plus, LayoutGrid, List, Phone, Mail, CalendarClock,
  CheckSquare, RotateCw, MoreHorizontal, Trash2, Clock, AlertTriangle,
  CheckCircle2, Calendar as CalIcon, ArrowRight, Pencil,
} from "lucide-react"
import { motion } from "framer-motion"
import { toast } from "sonner"
import { isToday, isThisWeek } from "date-fns"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ModuleContainer } from "@/components/crm/module-container"
import { PageHeader } from "@/components/ui/page-header"
import { DataTable, type Column } from "@/components/crm/data-table"
import { KanbanBoard, type KanbanColumn } from "@/components/crm/kanban-board"
import { StatusBadge } from "@/components/ui/status-badge"
import { StatCard } from "@/components/ui/stat-card"
import { EmptyState } from "@/components/ui/empty-state"
import {
  priorityTone, formatDate, formatRelative, isOverdue, initials, colorFromString,
} from "@/lib/format"
import { TEAM_MEMBERS, teamMemberName } from "@/lib/team"
import { cn } from "@/lib/utils"

// ---- Types ----
interface Task {
  id: string
  title: string
  description: string | null
  priority: string // Low | Medium | High | Urgent
  status: string // Open | In Progress | Completed | Cancelled
  type: string // Task | Call | Meeting | Email | Follow-up
  dueDate: string | null
  assigneeId: string | null
  ownerId: string | null
  relatedType: string | null
  completedAt: string | null
  createdAt: string
  updatedAt: string
}

const STATUSES = ["Open", "In Progress", "Completed", "Cancelled"] as const
const PRIORITIES = ["Low", "Medium", "High", "Urgent"] as const
const TYPES = ["Task", "Call", "Meeting", "Email", "Follow-up"] as const
const RELATED_TYPES = ["Lead", "Customer", "Opportunity", "Ticket", "—"] as const

const TYPE_ICONS: Record<string, typeof Phone> = {
  Task: CheckSquare,
  Call: Phone,
  Meeting: CalendarClock,
  Email: Mail,
  "Follow-up": RotateCw,
}

const STATUS_COLOR: Record<string, string> = {
  Open: "bg-sky-500",
  "In Progress": "bg-amber-500",
  Completed: "bg-emerald-500",
  Cancelled: "bg-rose-500",
}

const STATUS_TONE: Record<string, "info" | "warning" | "success" | "danger"> = {
  Open: "info",
  "In Progress": "warning",
  Completed: "success",
  Cancelled: "danger",
}

export function TasksModule() {
  const [tasks, setTasks] = React.useState<Task[]>([])
  const [loading, setLoading] = React.useState(true)
  const [view, setView] = React.useState<"kanban" | "table">("kanban")
  const [createOpen, setCreateOpen] = React.useState(false)
  const [editingTask, setEditingTask] = React.useState<Task | null>(null)

  const load = React.useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/tasks")
      if (res.ok) {
        setTasks(await res.json())
      } else {
        throw new Error()
      }
    } catch {
      toast.error("Failed to load tasks")
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => { load() }, [load])

  const moveTask = async (id: string, _from: string, to: string) => {
    const prev = tasks
    const wasComplete = prev.find((t) => t.id === id)?.status === "Completed"
    setTasks((ts) => ts.map((t) => (t.id === id ? { ...t, status: to } : t)))
    try {
      const res = await fetch(`/api/tasks/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: to }),
      })
      if (!res.ok) throw new Error()
      if (to === "Completed" && !wasComplete) {
        toast.success("Task marked as completed", { description: "Nice work! 🎉" })
      } else if (to === "Cancelled") {
        toast.message("Task cancelled")
      } else {
        toast.success(`Task moved to ${to}`)
      }
    } catch {
      setTasks(prev)
      toast.error("Failed to update task")
    }
  }

  const deleteTask = async (id: string) => {
    const prev = tasks
    setTasks((ts) => ts.filter((t) => t.id !== id))
    try {
      const res = await fetch(`/api/tasks/${id}`, { method: "DELETE" })
      if (!res.ok) throw new Error()
      toast.success("Task deleted")
    } catch {
      setTasks(prev)
      toast.error("Failed to delete task")
    }
  }

  const completeTask = async (id: string) => {
    await moveTask(id, "", "Completed")
  }

  // ---- Stats ----
  const openCount = tasks.filter((t) => t.status === "Open" || t.status === "In Progress").length
  const overdueCount = tasks.filter(
    (t) => t.status !== "Completed" && t.status !== "Cancelled" && isOverdue(t.dueDate)
  ).length
  const dueTodayCount = tasks.filter(
    (t) => t.status !== "Completed" && t.status !== "Cancelled" && t.dueDate && isToday(new Date(t.dueDate))
  ).length
  const completedThisWeek = tasks.filter(
    (t) => t.status === "Completed" && t.completedAt && isThisWeek(new Date(t.completedAt), { weekStartsOn: 1 })
  ).length

  // ---- Kanban columns ----
  const columns: KanbanColumn<Task>[] = STATUSES.map((status) => ({
    id: status,
    title: status,
    color: STATUS_COLOR[status],
    items: tasks.filter((t) => t.status === status),
  }))

  // ---- Table columns ----
  const tableColumns: Column<Task>[] = [
    {
      key: "title", header: "Task", sortable: true, sortValue: (r) => r.title,
      cell: (r) => {
        const Icon = TYPE_ICONS[r.type] || CheckSquare
        return (
          <div className="flex items-start gap-2.5 min-w-0">
            <div className={cn(
              "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg",
              r.status === "Completed" ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                : r.status === "Cancelled" ? "bg-rose-500/10 text-rose-600 dark:text-rose-400"
                : "bg-primary/10 text-primary"
            )}>
              <Icon className="h-3.5 w-3.5" />
            </div>
            <div className="min-w-0">
              <p className={cn("text-sm font-medium truncate", r.status === "Completed" && "line-through text-muted-foreground")}>{r.title}</p>
              {r.description && <p className="text-xs text-muted-foreground line-clamp-1">{r.description}</p>}
            </div>
          </div>
        )
      },
    },
    {
      key: "priority", header: "Priority", sortable: true, sortValue: (r) => r.priority,
      cell: (r) => <StatusBadge tone={priorityTone(r.priority)} size="sm" dot>{r.priority}</StatusBadge>,
    },
    {
      key: "type", header: "Type", sortable: true, sortValue: (r) => r.type,
      cell: (r) => {
        const Icon = TYPE_ICONS[r.type] || CheckSquare
        return <Badge variant="outline" className="text-[10px] gap-1"><Icon className="h-3 w-3" />{r.type}</Badge>
      },
    },
    {
      key: "dueDate", header: "Due Date", sortable: true, sortValue: (r) => r.dueDate || "",
      cell: (r) => {
        if (!r.dueDate) return <span className="text-xs text-muted-foreground">No date</span>
        const overdue = r.status !== "Completed" && r.status !== "Cancelled" && isOverdue(r.dueDate)
        const today = r.status !== "Completed" && r.status !== "Cancelled" && isToday(new Date(r.dueDate))
        return (
          <div className={cn("flex items-center gap-1 text-xs", overdue ? "text-rose-600 dark:text-rose-400 font-semibold" : today ? "text-amber-600 dark:text-amber-400 font-semibold" : "text-muted-foreground")}>
            <Clock className="h-3 w-3" />
            {today ? "Today" : formatDate(r.dueDate, "MMM d")}
            {overdue && <AlertTriangle className="h-3 w-3" />}
          </div>
        )
      },
    },
    {
      key: "assignee", header: "Assignee", sortable: true, sortValue: (r) => teamMemberName(r.assigneeId),
      cell: (r) => {
        const name = teamMemberName(r.assigneeId)
        if (r.assigneeId === null) return <span className="text-xs text-muted-foreground">Unassigned</span>
        return (
          <div className="flex items-center gap-2">
            <Avatar className="h-6 w-6">
              <AvatarFallback className={cn("text-[9px] font-semibold", colorFromString(name))}>{initials(name)}</AvatarFallback>
            </Avatar>
            <span className="text-xs truncate">{name}</span>
          </div>
        )
      },
    },
    {
      key: "status", header: "Status", sortable: true, sortValue: (r) => r.status,
      cell: (r) => <StatusBadge tone={STATUS_TONE[r.status] || "neutral"} size="sm" dot>{r.status}</StatusBadge>,
    },
  ]

  return (
    <ModuleContainer>
      <PageHeader
        title="Tasks"
        description="Plan, assign, and complete your team's to-dos"
        icon={ListTodo}
        actions={
          <>
            <Tabs value={view} onValueChange={(v) => setView(v as "kanban" | "table")}>
              <TabsList className="h-9">
                <TabsTrigger value="kanban" className="text-xs gap-1.5"><LayoutGrid className="h-3.5 w-3.5" /> Board</TabsTrigger>
                <TabsTrigger value="table" className="text-xs gap-1.5"><List className="h-3.5 w-3.5" /> Table</TabsTrigger>
              </TabsList>
            </Tabs>
            <Button size="sm" className="gradient-brand text-white shadow-brand gap-1.5" onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" /> New Task
            </Button>
          </>
        }
      />

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard title="Open Tasks" value={openCount} icon={ListTodo} subtitle="In progress" gradient="brand" delay={0} />
        <StatCard title="Overdue" value={overdueCount} icon={AlertTriangle} subtitle="Needs attention" gradient="rose" delay={0.05} />
        <StatCard title="Due Today" value={dueTodayCount} icon={Clock} subtitle="Due today" gradient="amber" delay={0.1} />
        <StatCard title="Completed This Week" value={completedThisWeek} icon={CheckCircle2} subtitle="This week" gradient="teal" delay={0.15} />
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)}
        </div>
      ) : tasks.length === 0 ? (
        <Card className="py-16">
          <EmptyState
            icon={ListTodo}
            title="No tasks yet"
            description="Create your first task to start tracking work."
            action={
              <Button size="sm" className="gradient-brand text-white shadow-brand gap-1.5" onClick={() => setCreateOpen(true)}>
                <Plus className="h-4 w-4" /> New Task
              </Button>
            }
          />
        </Card>
      ) : view === "kanban" ? (
        <KanbanBoard
          columns={columns}
          onMove={moveTask}
          renderItem={(task, _col) => (
            <TaskCard
              task={task}
              onComplete={() => completeTask(task.id)}
              onDelete={() => deleteTask(task.id)}
              onEdit={() => { setEditingTask(task); setCreateOpen(true); }}
            />
          )}
          renderColumnHeader={(col) => {
            const openItems = col.items.filter((t) => t.status !== "Completed" && t.status !== "Cancelled")
            const overdueInCol = openItems.filter((t) => isOverdue(t.dueDate)).length
            return (
              <div className="flex items-center justify-between px-3 py-2.5 border-b border-border/50 bg-muted/30">
                <div className="flex items-center gap-2">
                  <span className={cn("h-2 w-2 rounded-full", col.color)} />
                  <span className="text-sm font-semibold">{col.title}</span>
                  <Badge variant="secondary" className="text-[10px] h-4 px-1.5">{col.items.length}</Badge>
                </div>
                {overdueInCol > 0 && (
                  <span className="text-[10px] font-medium text-rose-600 dark:text-rose-400 flex items-center gap-0.5">
                    <AlertTriangle className="h-2.5 w-2.5" /> {overdueInCol}
                  </span>
                )}
              </div>
            )
          }}
        />
      ) : (
        <DataTable
          columns={tableColumns}
          data={tasks}
          searchKeys={["title", "description"]}
          searchPlaceholder="Search tasks…"
          pageSize={12}
          loading={loading}
          emptyTitle="No tasks found"
          rowActions={(task) => (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-7 w-7"><MoreHorizontal className="h-4 w-4" /></Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {task.status !== "Completed" && (
                  <DropdownMenuItem onClick={() => completeTask(task.id)}>
                    <CheckCircle2 className="h-3.5 w-3.5 mr-2" /> Mark complete
                  </DropdownMenuItem>
                )}
                {task.status === "Completed" && (
                  <DropdownMenuItem onClick={() => moveTask(task.id, "", "Open")}>
                    <RotateCw className="h-3.5 w-3.5 mr-2" /> Reopen
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={() => { setEditingTask(task); setCreateOpen(true) }}>
                  <Pencil className="h-3.5 w-3.5 mr-2" /> Edit Task
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => { setEditingTask(task); setCreateOpen(true) }}><CalIcon className="h-3.5 w-3.5 mr-2" /> Reschedule</DropdownMenuItem>
                <DropdownMenuItem onClick={() => toast.info(`Notification sent to assignee for task: "${task.title}"`)}><Mail className="h-3.5 w-3.5 mr-2" /> Notify assignee</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-rose-600" onClick={() => deleteTask(task.id)}>
                  <Trash2 className="h-3.5 w-3.5 mr-2" /> Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        />
      )}

      <CreateTaskDialog
        open={createOpen}
        onOpenChange={(v) => {
          setCreateOpen(v)
          if (!v) setEditingTask(null)
        }}
        onCreated={load}
        task={editingTask}
      />
    </ModuleContainer>
  )
}

function TaskCard({
  task, onComplete, onDelete, onEdit,
}: {
  task: Task
  onComplete: () => void
  onDelete: () => void
  onEdit: () => void
}) {
  const Icon = TYPE_ICONS[task.type] || CheckSquare
  const overdue = task.status !== "Completed" && task.status !== "Cancelled" && isOverdue(task.dueDate)
  const dueToday = task.status !== "Completed" && task.status !== "Cancelled" && task.dueDate && isToday(new Date(task.dueDate))
  const assigneeName = teamMemberName(task.assigneeId)

  return (
    <motion.div
      layout
      className={cn(
        "group cursor-grab active:cursor-grabbing rounded-lg border border-border/60 bg-card p-3 shadow-sm transition-all hover:shadow-md hover:border-primary/30",
        task.status === "Completed" && "opacity-70",
        overdue && "border-rose-500/40 bg-rose-500/[0.03]"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2 min-w-0">
          <div className={cn(
            "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg",
            task.status === "Completed" ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
              : task.status === "Cancelled" ? "bg-rose-500/10 text-rose-600 dark:text-rose-400"
              : "bg-primary/10 text-primary"
          )}>
            <Icon className="h-3.5 w-3.5" />
          </div>
          <div className="min-w-0">
            <p className={cn("text-xs font-semibold leading-snug", task.status === "Completed" && "line-through text-muted-foreground")}>
              {task.title}
            </p>
            {task.description && (
              <p className="text-[10px] text-muted-foreground line-clamp-2 mt-0.5">{task.description}</p>
            )}
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
              <MoreHorizontal className="h-3.5 w-3.5 text-muted-foreground" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            {task.status !== "Completed" && (
              <DropdownMenuItem onClick={onComplete} className="text-xs">
                <CheckCircle2 className="h-3 w-3 mr-2" /> Mark complete
              </DropdownMenuItem>
            )}
            {task.status === "Completed" && (
              <DropdownMenuItem onClick={onComplete} className="text-xs">
                <RotateCw className="h-3 w-3 mr-2" /> Reopen
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onClick={onEdit} className="text-xs">
              <Pencil className="h-3 w-3 mr-2" /> Edit Task
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onEdit} className="text-xs"><ArrowRight className="h-3 w-3 mr-2" /> Reassign</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-rose-600 text-xs" onClick={onDelete}>
              <Trash2 className="h-3 w-3 mr-2" /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-2">
        <StatusBadge tone={priorityTone(task.priority)} size="sm" dot>{task.priority}</StatusBadge>
        {task.relatedType && task.relatedType !== "—" && (
          <Badge variant="outline" className="text-[9px] py-0 px-1.5">{task.relatedType}</Badge>
        )}
      </div>

      <div className="mt-2 flex items-center justify-between">
        <div className={cn(
          "flex items-center gap-1 text-[10px]",
          overdue ? "text-rose-600 dark:text-rose-400 font-semibold"
            : dueToday ? "text-amber-600 dark:text-amber-400 font-semibold"
            : "text-muted-foreground"
        )}>
          <Clock className="h-2.5 w-2.5" />
          {task.dueDate ? (dueToday ? "Today" : formatDate(task.dueDate, "MMM d")) : "No date"}
          {overdue && <AlertTriangle className="h-2.5 w-2.5" />}
        </div>
        {task.assigneeId ? (
          <Avatar className="h-5 w-5" title={assigneeName}>
            <AvatarFallback className={cn("text-[8px] font-semibold", colorFromString(assigneeName))}>
              {initials(assigneeName)}
            </AvatarFallback>
          </Avatar>
        ) : (
          <span className="text-[10px] text-muted-foreground">Unassigned</span>
        )}
      </div>
    </motion.div>
  )
}

function CreateTaskDialog({
  open, onOpenChange, onCreated, task = null,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  onCreated: () => void
  task?: Task | null
}) {
  const isEdit = !!task
  const [saving, setSaving] = React.useState(false)
  const today = new Date().toISOString().slice(0, 10)
  const [form, setForm] = React.useState({
    title: "",
    description: "",
    priority: "Medium" as string,
    type: "Task" as string,
    dueDate: today,
    assigneeId: "u1",
    relatedType: "—",
  })

  React.useEffect(() => {
    if (!open) return
    if (task) {
      setForm({
        title: task.title || "",
        description: task.description || "",
        priority: task.priority || "Medium",
        type: task.type || "Task",
        dueDate: task.dueDate ? task.dueDate.slice(0, 10) : "",
        assigneeId: task.assigneeId || "u1",
        relatedType: task.relatedType || "—",
      })
    } else {
      setForm({
        title: "",
        description: "",
        priority: "Medium",
        type: "Task",
        dueDate: today,
        assigneeId: "u1",
        relatedType: "—",
      })
    }
  }, [open, task, today])

  const submit = async () => {
    if (!form.title.trim()) {
      toast.error("Task title is required")
      return
    }
    setSaving(true)
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description || null,
        priority: form.priority,
        type: form.type,
        dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : null,
        assigneeId: form.assigneeId || null,
        relatedType: form.relatedType === "—" ? null : form.relatedType,
      }
      const res = isEdit && task
        ? await fetch(`/api/tasks/${task.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          })
        : await fetch("/api/tasks", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          })
      if (!res.ok) throw new Error()
      toast.success(isEdit ? "Task updated successfully" : "Task created successfully")
      setForm({ title: "", description: "", priority: "Medium", type: "Task", dueDate: today, assigneeId: "u1", relatedType: "—" })
      onOpenChange(false)
      onCreated()
    } catch {
      toast.error(isEdit ? "Failed to update task" : "Failed to create task")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Task" : "Create New Task"}</DialogTitle>
          <DialogDescription>
            {isEdit ? "Update task details, due date, and assignee" : "Assign work to your team and set a due date"}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 py-2">
          <div className="space-y-1.5">
            <Label className="text-xs">Title *</Label>
            <Input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Send pricing sheet to Acme"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Description</Label>
            <Textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Add details, links, or context…"
              rows={2}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Priority</Label>
              <Select value={form.priority} onValueChange={(v) => setForm({ ...form, priority: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {PRIORITIES.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Type</Label>
              <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Due Date</Label>
              <Input
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Assignee</Label>
              <Select value={form.assigneeId} onValueChange={(v) => setForm({ ...form, assigneeId: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {TEAM_MEMBERS.map((m) => <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Related To</Label>
            <Select value={form.relatedType} onValueChange={(v) => setForm({ ...form, relatedType: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {RELATED_TYPES.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={submit} disabled={saving} className="gradient-brand text-white">
            {saving ? (isEdit ? "Saving…" : "Creating…") : (isEdit ? "Save Changes" : "Create Task")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
