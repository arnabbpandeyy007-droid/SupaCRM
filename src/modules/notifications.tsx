"use client"

import * as React from "react"
import {
  Bell, BellOff, CheckCheck, UserPlus, HandCoins, CheckSquare,
  AlertTriangle, Settings, AtSign, MailOpen, Inbox, ChevronRight,
} from "lucide-react"
import { motion } from "framer-motion"
import { toast } from "sonner"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ModuleContainer } from "@/components/crm/module-container"
import { PageHeader } from "@/components/ui/page-header"
import { StatCard } from "@/components/ui/stat-card"
import { StatusBadge } from "@/components/ui/status-badge"
import { EmptyState } from "@/components/ui/empty-state"
import { formatRelative } from "@/lib/format"
import { cn } from "@/lib/utils"

interface Notification {
  id: string
  userId: string | null
  title: string
  message: string
  type: string
  category: string
  read: boolean
  actionUrl: string | null
  createdAt: string
}

const FILTERS = [
  { value: "all", label: "All" },
  { value: "unread", label: "Unread" },
  { value: "Lead", label: "Lead" },
  { value: "Deal", label: "Deal" },
  { value: "Task", label: "Task" },
  { value: "Alert", label: "Alert" },
  { value: "System", label: "System" },
  { value: "Mention", label: "Mention" },
] as const

const CATEGORY_TONE: Record<string, "success" | "warning" | "danger" | "info" | "neutral" | "brand"> = {
  Lead: "info",
  Deal: "brand",
  Task: "warning",
  Alert: "danger",
  System: "neutral",
  Mention: "success",
}

const CATEGORY_ICON: Record<string, typeof Bell> = {
  Lead: UserPlus,
  Deal: HandCoins,
  Task: CheckSquare,
  Alert: AlertTriangle,
  System: Settings,
  Mention: AtSign,
}

export function NotificationsModule() {
  const [notifications, setNotifications] = React.useState<Notification[]>([])
  const [loading, setLoading] = React.useState(true)
  const [filter, setFilter] = React.useState<string>("all")

  const load = React.useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/notifications")
      if (res.ok) setNotifications(await res.json())
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => {
    load()
  }, [load])

  const markRead = async (id: string) => {
    const prev = notifications
    setNotifications((ns) => ns.map((n) => (n.id === id ? { ...n, read: true } : n)))
    try {
      await fetch(`/api/notifications/${id}/read`, { method: "POST" })
    } catch {
      setNotifications(prev)
      toast.error("Failed to mark as read")
    }
  }

  const markAllRead = async () => {
    const prev = notifications
    setNotifications((ns) => ns.map((n) => ({ ...n, read: true })))
    try {
      await fetch(`/api/notifications/read-all`, { method: "POST" })
      toast.success("All notifications marked as read")
    } catch {
      setNotifications(prev)
      toast.error("Failed to mark all as read")
    }
  }

  const filtered = React.useMemo(() => {
    if (filter === "all") return notifications
    if (filter === "unread") return notifications.filter((n) => !n.read)
    return notifications.filter((n) => n.category === filter)
  }, [notifications, filter])

  const stats = React.useMemo(() => {
    const now = new Date()
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const startOfWeek = new Date(startOfToday)
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay())
    return {
      total: notifications.length,
      unread: notifications.filter((n) => !n.read).length,
      today: notifications.filter((n) => new Date(n.createdAt) >= startOfToday).length,
      thisWeek: notifications.filter((n) => new Date(n.createdAt) >= startOfWeek).length,
    }
  }, [notifications])

  const unreadCount = notifications.filter((n) => !n.read).length

  return (
    <ModuleContainer>
      <PageHeader
        title="Notifications"
        description="Stay on top of every lead, deal, task, and alert"
        icon={Bell}
        actions={
          <Button
            size="sm"
            variant="outline"
            onClick={markAllRead}
            disabled={unreadCount === 0}
            className="gap-1.5"
          >
            <CheckCheck className="h-4 w-4" /> Mark all read
          </Button>
        }
      />

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="Total" value={stats.total} icon={Bell} gradient="brand" subtitle="All notifications" delay={0} />
        <StatCard title="Unread" value={stats.unread} icon={BellOff} gradient="rose" subtitle="Needs your attention" delay={0.05} />
        <StatCard title="Today" value={stats.today} icon={Inbox} gradient="amber" subtitle="Arrived today" delay={0.1} />
        <StatCard title="This Week" value={stats.thisWeek} icon={MailOpen} gradient="violet" subtitle="Last 7 days" delay={0.15} />
      </div>

      {/* Filter tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <Tabs value={filter} onValueChange={setFilter}>
          <TabsList className="h-9">
            {FILTERS.map((f) => (
              <TabsTrigger key={f.value} value={f.value} className="text-xs gap-1.5">
                {f.label}
                {f.value === "unread" && unreadCount > 0 && (
                  <Badge className="ml-0.5 h-4 px-1 text-[9px] bg-rose-500 text-white border-0">{unreadCount}</Badge>
                )}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      {/* Notifications list */}
      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="flex items-center gap-3 p-4">
                <Skeleton className="h-10 w-10 rounded-lg" />
                <div className="flex-1 space-y-1.5">
                  <Skeleton className="h-3.5 w-1/3" />
                  <Skeleton className="h-3 w-2/3" />
                </div>
                <Skeleton className="h-3 w-16" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="py-16">
            <EmptyState
              icon={BellOff}
              title="No notifications"
              description={filter === "unread" ? "You're all caught up! No unread notifications." : "No notifications match this filter."}
            />
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {filtered.map((n, i) => {
            const Icon = CATEGORY_ICON[n.category] || Bell
            const tone = CATEGORY_TONE[n.category] || "neutral"
            return (
              <motion.div
                key={n.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: Math.min(i * 0.03, 0.3) }}
              >
                <Card
                  className={cn(
                    "group cursor-pointer transition-all hover:shadow-md hover:-translate-y-0.5",
                    !n.read && "border-primary/40 bg-primary/[0.02]"
                  )}
                  onClick={() => !n.read && markRead(n.id)}
                >
                  <CardContent className="flex items-start gap-3 p-4">
                    <div
                      className={cn(
                        "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                        tone === "info" && "bg-sky-500/10 text-sky-600 dark:text-sky-400",
                        tone === "brand" && "bg-primary/10 text-primary",
                        tone === "warning" && "bg-amber-500/10 text-amber-600 dark:text-amber-400",
                        tone === "danger" && "bg-rose-500/10 text-rose-600 dark:text-rose-400",
                        tone === "neutral" && "bg-muted text-muted-foreground",
                        tone === "success" && "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                      )}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className={cn("text-sm leading-tight", !n.read ? "font-semibold" : "font-medium")}>{n.title}</p>
                        {!n.read && <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />}
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground line-clamp-2">{n.message}</p>
                      <div className="mt-2 flex items-center gap-2">
                        <StatusBadge tone={tone} size="sm">{n.category}</StatusBadge>
                        <span className="text-[10px] text-muted-foreground">{formatRelative(n.createdAt)}</span>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      {!n.read ? (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 text-xs text-primary hover:text-primary"
                          onClick={(e) => {
                            e.stopPropagation()
                            markRead(n.id)
                          }}
                        >
                          Mark read
                        </Button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground">
                          <CheckCheck className="h-3 w-3" /> Read
                        </span>
                      )}
                      {n.actionUrl && (
                        <ChevronRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )
          })}
        </div>
      )}
    </ModuleContainer>
  )
}
