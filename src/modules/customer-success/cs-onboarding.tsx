"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { toast } from "sonner"
import {
  Activity, TrendingUp, CheckCircle2, Clock, Calendar, ChevronRight,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { StatCard } from "@/components/ui/stat-card"
import { StatusBadge } from "@/components/ui/status-badge"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import { ScrollArea } from "@/components/ui/scroll-area"
import { KanbanBoard, type KanbanColumn } from "@/components/crm/kanban-board"
import {
  CUSTOMER_ACCOUNTS, ONBOARDING_STAGES, type CustomerAccount,
} from "@/lib/cs-data"
import { formatDate, formatRelative } from "@/lib/format"
import { cn } from "@/lib/utils"
import {
  segmentTone, Avatar, healthProgressClass, inrCompact,
  ChartSkeleton,
} from "./cs-shared"

// Stage color tokens for column headers
const STAGE_COLORS: Record<string, string> = {
  Kickoff: "bg-rose-500",
  Setup: "bg-amber-500",
  Training: "bg-violet-500",
  "Go-Live": "bg-sky-500",
  Adoption: "bg-teal-500",
  Complete: "bg-emerald-500",
}

type OnboardingItem = CustomerAccount

export function CSOnboarding() {
  const [loading, setLoading] = React.useState(true)
  // Local mutable copy so drag-drop can move items between stages
  const [items, setItems] = React.useState<OnboardingItem[]>(() =>
    CUSTOMER_ACCOUNTS.map(a => ({ ...a })),
  )

  React.useEffect(() => {
    const t = setTimeout(() => setLoading(false), 300)
    return () => clearTimeout(t)
  }, [])

  // ---- KPIs ----
  const inOnboarding = items.filter(a => a.status === "Onboarding" || a.onboardingStage !== "Complete").length
  const avgProgress = Math.round(items.reduce((s, a) => s + a.onboardingProgress, 0) / items.length)
  const completedThisMonth = items.filter(a => a.onboardingStage === "Complete").length
  // Mock avg time-to-onboard (days)
  const avgTimeToOnboard = 47

  // ---- Build Kanban columns from local state ----
  const columns: KanbanColumn<OnboardingItem>[] = React.useMemo(() =>
    ONBOARDING_STAGES.map(stage => ({
      id: stage,
      title: stage,
      color: STAGE_COLORS[stage],
      items: items.filter(a => a.onboardingStage === stage),
    })), [items])

  function handleMove(itemId: string, fromColumn: string, toColumn: string) {
    const account = items.find(a => a.id === itemId)
    if (!account) return
    setItems(prev => prev.map(a =>
      a.id === itemId
        ? {
            ...a,
            onboardingStage: toColumn as CustomerAccount["onboardingStage"],
            // Auto-adjust progress when moved
            onboardingProgress:
              toColumn === "Complete" ? 100
              : toColumn === "Adoption" ? Math.max(a.onboardingProgress, 75)
              : toColumn === "Go-Live" ? Math.max(a.onboardingProgress, 60)
              : toColumn === "Training" ? Math.max(a.onboardingProgress, 40)
              : toColumn === "Setup" ? Math.max(a.onboardingProgress, 20)
              : Math.max(a.onboardingProgress, 5),
          }
        : a,
    ))
    toast.success(`${account.name} moved to ${toColumn}`, {
      description: `From ${fromColumn} → ${toColumn} · CS owner: ${account.csOwner}`,
    })
  }

  // ---- Card renderer ----
  function renderCard(a: OnboardingItem) {
    return (
      <div className="rounded-lg border border-border/60 bg-card p-2.5 shadow-sm hover:shadow-md hover:border-primary/40 transition-all cursor-grab active:cursor-grabbing">
        <div className="flex items-start justify-between gap-2">
          <p className="text-xs font-semibold truncate flex-1">{a.name}</p>
          <StatusBadge tone={segmentTone(a.segment)} size="sm">{a.segment}</StatusBadge>
        </div>
        <div className="mt-2">
          <div className="flex items-center justify-between mb-0.5">
            <span className="text-[10px] text-muted-foreground">Progress</span>
            <span className="text-[10px] font-semibold tabular-nums">{a.onboardingProgress}%</span>
          </div>
          <Progress value={a.onboardingProgress} className={cn("h-1.5", healthProgressClass(a.onboardingProgress))} />
        </div>
        <div className="mt-2 flex items-center justify-between">
          <div className="flex items-center gap-1.5 min-w-0">
            <Avatar name={a.csOwner} className="h-5 w-5 text-[9px]" />
            <span className="text-[10px] text-muted-foreground truncate">{a.csOwner}</span>
          </div>
          <span className="text-[10px] text-muted-foreground tabular-nums">{inrCompact(a.mrr)}</span>
        </div>
      </div>
    )
  }

  function renderColumnHeader(col: KanbanColumn<OnboardingItem>) {
    return (
      <div className="flex items-center justify-between px-3 py-2.5 border-b border-border/50 bg-muted/30">
        <div className="flex items-center gap-2 min-w-0">
          {col.color && <span className={cn("h-2 w-2 rounded-full shrink-0", col.color)} />}
          <span className="text-sm font-semibold truncate">{col.title}</span>
        </div>
        <span className="text-xs text-muted-foreground tabular-nums shrink-0">{col.items.length}</span>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {/* StatCards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="In Onboarding" value={inOnboarding} icon={Activity} gradient="info" subtitle="Active journeys" delay={0} />
        <StatCard title="Avg Progress" value={`${avgProgress}%`} icon={TrendingUp} change={6.8} changeLabel="vs last month" gradient="brand" delay={0.05} />
        <StatCard title="Completed (Month)" value={completedThisMonth} icon={CheckCircle2} gradient="teal" subtitle="Reached Adoption+" delay={0.1} />
        <StatCard title="Avg Time to Onboard" value={`${avgTimeToOnboard}d`} icon={Clock} gradient="amber" subtitle="Goal: 30 days" delay={0.15} />
      </div>

      {/* Kanban */}
      <Card>
        <CardHeader className="pb-2 flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base">Onboarding Pipeline</CardTitle>
            <CardDescription className="text-xs">Drag accounts across stages · updates progress automatically</CardDescription>
          </div>
          <Badge className="bg-primary/10 text-primary border-0 text-[10px] gap-1">
            <Activity className="h-3 w-3" /> Live · {items.length} accounts
          </Badge>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {ONBOARDING_STAGES.map(s => (
                <div key={s} className="w-[280px] shrink-0">
                  <ChartSkeleton height={300} />
                </div>
              ))}
            </div>
          ) : (
            <KanbanBoard
              columns={columns}
              renderItem={renderCard}
              renderDragOverlay={renderCard}
              onMove={handleMove}
              renderColumnHeader={renderColumnHeader}
            />
          )}
        </CardContent>
      </Card>

      {/* Progress table */}
      <Card>
        <CardHeader className="pb-2 flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base">Onboarding Progress Tracker</CardTitle>
            <CardDescription className="text-xs">All accounts with current stage &amp; contract end date</CardDescription>
          </div>
          <Button size="sm" variant="outline" className="h-7 text-xs gap-1.5">
            <Calendar className="h-3.5 w-3.5" /> Schedule Review
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          <ScrollArea className="max-h-[480px]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[180px]">Customer</TableHead>
                  <TableHead>Stage</TableHead>
                  <TableHead className="min-w-[180px]">Progress</TableHead>
                  <TableHead>CS Owner</TableHead>
                  <TableHead>Contract End</TableHead>
                  <TableHead className="text-right">MRR</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map(a => (
                  <TableRow key={a.id} className="hover:bg-muted/40">
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Avatar name={a.name} className="h-7 w-7 text-[10px]" />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold truncate">{a.name}</p>
                          <p className="text-[10px] text-muted-foreground truncate">{a.industry}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <span className={cn("h-1.5 w-1.5 rounded-full", STAGE_COLORS[a.onboardingStage])} />
                        <span className="text-xs">{a.onboardingStage}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Progress value={a.onboardingProgress} className={cn("h-1.5 w-28", healthProgressClass(a.onboardingProgress))} />
                        <span className="text-[10px] font-semibold tabular-nums w-8">{a.onboardingProgress}%</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <Avatar name={a.csOwner} className="h-5 w-5 text-[9px]" />
                        <span className="text-xs text-muted-foreground">{a.csOwner}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-xs">
                        <p className="font-medium">{formatDate(a.contractEndDate)}</p>
                        <p className="text-[10px] text-muted-foreground">{formatRelative(a.contractEndDate)}</p>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <p className="text-xs font-bold tabular-nums">{inrCompact(a.mrr)}</p>
                    </TableCell>
                    <TableCell>
                      <Button size="sm" variant="ghost" className="h-7 w-7 p-0">
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  )
}
