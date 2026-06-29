"use client"

import * as React from "react"
import {
  ScrollText, Download, FileText, LogIn, Pencil, Trash2, Plus, Activity,
  ShieldAlert, Calendar, User as UserIcon,
} from "lucide-react"
import { motion } from "framer-motion"
import { toast } from "sonner"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ModuleContainer } from "@/components/crm/module-container"
import { PageHeader } from "@/components/ui/page-header"
import { StatCard } from "@/components/ui/stat-card"
import { DataTable, type Column } from "@/components/crm/data-table"
import { Skeleton } from "@/components/ui/skeleton"
import { initials, colorFromString, formatRelative, formatDateTime } from "@/lib/format"
import { cn } from "@/lib/utils"

interface AuditLog {
  id: string
  userId: string | null
  userName: string | null
  action: string
  entity: string
  entityId: string | null
  details: string | null
  ipAddress: string | null
  userAgent: string | null
  createdAt: string
}

const ACTION_TONE: Record<string, "success" | "warning" | "danger" | "info" | "neutral" | "brand"> = {
  CREATE: "success",
  UPDATE: "warning",
  DELETE: "danger",
  LOGIN: "info",
  LOGOUT: "neutral",
}

const ACTION_STYLE: Record<string, string> = {
  CREATE: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20",
  UPDATE: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20",
  DELETE: "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/20",
  LOGIN: "bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/20",
  LOGOUT: "bg-muted text-muted-foreground border-border",
}

const ACTION_ICON: Record<string, typeof Plus> = {
  CREATE: Plus,
  UPDATE: Pencil,
  DELETE: Trash2,
  LOGIN: LogIn,
  LOGOUT: LogIn,
}

const ACTIONS = ["All", "CREATE", "UPDATE", "DELETE", "LOGIN"]
const ENTITIES = ["All", "Lead", "Customer", "Opportunity", "Task", "Quotation", "Campaign", "Auth"]

export function AuditModule() {
  const [logs, setLogs] = React.useState<AuditLog[]>([])
  const [loading, setLoading] = React.useState(true)
  const [actionFilter, setActionFilter] = React.useState("All")
  const [entityFilter, setEntityFilter] = React.useState("All")

  const load = React.useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/audit")
      if (res.ok) setLogs(await res.json())
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => {
    load()
  }, [load])

  const filtered = React.useMemo(() => {
    return logs.filter((l) => {
      if (actionFilter !== "All" && l.action !== actionFilter) return false
      if (entityFilter !== "All" && l.entity !== entityFilter) return false
      return true
    })
  }, [logs, actionFilter, entityFilter])

  const stats = React.useMemo(() => {
    const now = new Date()
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    return {
      total: logs.length,
      today: logs.filter((l) => new Date(l.createdAt) >= startOfToday).length,
      logins: logs.filter((l) => l.action === "LOGIN").length,
      critical: logs.filter((l) => l.action === "CREATE" || l.action === "DELETE").length,
    }
  }, [logs])

  const exportCsv = () => {
    const headers = ["User", "Action", "Entity", "Details", "IP Address", "Time"]
    const rows = filtered.map((l) => [
      l.userName || "—",
      l.action,
      l.entity,
      (l.details || "").replace(/,/g, ";"),
      l.ipAddress || "—",
      formatDateTime(l.createdAt),
    ])
    const csv = [headers, ...rows].map((r) => r.map((c) => `"${c}"`).join(",")).join("\n")
    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `audit-logs-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast.success(`Exported ${rows.length} audit logs`)
  }

  const tableColumns: Column<AuditLog>[] = [
    {
      key: "user",
      header: "User",
      sortable: true,
      sortValue: (r) => r.userName || "",
      cell: (r) => (
        <div className="flex items-center gap-2.5 min-w-0">
          <Avatar className="h-8 w-8 shrink-0">
            <AvatarFallback className={cn("text-[10px] font-semibold", colorFromString(r.userName || "System"))}>
              {initials(r.userName || "SY")}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="text-sm font-medium truncate">{r.userName || "System"}</p>
            <p className="text-[10px] text-muted-foreground truncate">{r.userId || "system"}</p>
          </div>
        </div>
      ),
    },
    {
      key: "action",
      header: "Action",
      sortable: true,
      sortValue: (r) => r.action,
      cell: (r) => {
        const Icon = ACTION_ICON[r.action] || Activity
        return (
          <span className={cn("inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold", ACTION_STYLE[r.action] || ACTION_STYLE.LOGOUT)}>
            <Icon className="h-2.5 w-2.5" />
            {r.action}
          </span>
        )
      },
    },
    {
      key: "entity",
      header: "Entity",
      sortable: true,
      sortValue: (r) => r.entity,
      cell: (r) => (
        <Badge variant="outline" className="text-[10px] py-0 px-1.5">{r.entity}</Badge>
      ),
    },
    {
      key: "details",
      header: "Details",
      cell: (r) => <span className="text-xs text-muted-foreground line-clamp-1 max-w-xs">{r.details || "—"}</span>,
    },
    {
      key: "ip",
      header: "IP Address",
      cell: (r) => (
        <span className="text-xs font-mono text-muted-foreground">{r.ipAddress || "—"}</span>
      ),
    },
    {
      key: "time",
      header: "Time",
      sortable: true,
      sortValue: (r) => r.createdAt,
      cell: (r) => (
        <span className="text-xs text-muted-foreground whitespace-nowrap" title={formatDateTime(r.createdAt)}>
          {formatRelative(r.createdAt)}
        </span>
      ),
    },
  ]

  return (
    <ModuleContainer>
      <PageHeader
        title="Audit Logs"
        description="Track every action across your CRM workspace"
        icon={ScrollText}
        actions={
          <Button size="sm" variant="outline" className="gap-1.5" onClick={exportCsv}>
            <Download className="h-4 w-4" /> Export
          </Button>
        }
      />

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="Total Events" value={stats.total} icon={Activity} gradient="brand" subtitle="All logged events" delay={0} />
        <StatCard title="Today" value={stats.today} icon={Calendar} gradient="amber" subtitle="Events today" delay={0.05} />
        <StatCard title="Logins" value={stats.logins} icon={LogIn} gradient="teal" subtitle="Authentication events" delay={0.1} />
        <StatCard title="Critical Actions" value={stats.critical} icon={ShieldAlert} gradient="rose" subtitle="Create + Delete" delay={0.15} />
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">Filters:</span>
          </div>
          <div className="flex flex-1 flex-wrap items-center gap-2">
            <Select value={actionFilter} onValueChange={setActionFilter}>
              <SelectTrigger className="w-[140px] h-8 text-xs">
                <div className="flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5 text-muted-foreground" />
                  <SelectValue placeholder="Action" />
                </div>
              </SelectTrigger>
              <SelectContent>
                {ACTIONS.map((a) => <SelectItem key={a} value={a}>{a === "All" ? "All Actions" : a}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={entityFilter} onValueChange={setEntityFilter}>
              <SelectTrigger className="w-[140px] h-8 text-xs">
                <div className="flex items-center gap-1.5">
                  <UserIcon className="h-3.5 w-3.5 text-muted-foreground" />
                  <SelectValue placeholder="Entity" />
                </div>
              </SelectTrigger>
              <SelectContent>
                {ENTITIES.map((e) => <SelectItem key={e} value={e}>{e === "All" ? "All Entities" : e}</SelectItem>)}
              </SelectContent>
            </Select>
            {(actionFilter !== "All" || entityFilter !== "All") && (
              <Button
                size="sm"
                variant="ghost"
                className="h-8 text-xs"
                onClick={() => {
                  setActionFilter("All")
                  setEntityFilter("All")
                }}
              >
                Clear filters
              </Button>
            )}
          </div>
          <Badge variant="secondary" className="text-[10px]">
            {filtered.length} of {logs.length}
          </Badge>
        </CardContent>
      </Card>

      {/* Audit table */}
      {loading ? (
        <Card>
          <CardContent className="p-0">
            <div className="space-y-0">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 border-b border-border/60 px-4 py-3">
                  <Skeleton className="h-8 w-8 rounded-full" />
                  <Skeleton className="h-3.5 w-24" />
                  <Skeleton className="h-3.5 w-20" />
                  <Skeleton className="h-3.5 flex-1 max-w-xs" />
                  <Skeleton className="h-3.5 w-24" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
          <DataTable
            columns={tableColumns}
            data={filtered}
            searchKeys={["userName", "details", "entity", "action", "ipAddress"]}
            searchPlaceholder="Search by user, action, details…"
            pageSize={12}
            emptyTitle="No audit logs found"
            emptyDescription="Try adjusting your filters or search query."
          />
        </motion.div>
      )}
    </ModuleContainer>
  )
}
