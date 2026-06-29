"use client"

import * as React from "react"
import { Target, Plus, TrendingUp, DollarSign, Trophy, Calendar, MoreHorizontal, Trash2, Building2, User } from "lucide-react"
import { motion } from "framer-motion"
import { toast } from "sonner"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { ModuleContainer } from "@/components/crm/module-container"
import { PageHeader } from "@/components/ui/page-header"
import { KanbanBoard, type KanbanColumn } from "@/components/crm/kanban-board"
import { StatCard } from "@/components/ui/stat-card"
import { StatusBadge } from "@/components/ui/status-badge"
import { Skeleton } from "@/components/ui/skeleton"
import { dealStageTone, formatCurrency, formatDate, colorFromString, initials } from "@/lib/format"
import { cn } from "@/lib/utils"

interface Opportunity {
  id: string
  title: string
  value: number
  currency: string
  stage: string
  probability: number
  expectedClose: string | null
  source: string | null
  type: string
  ownerId: string | null
  competitors: string | null
  lostReason: string | null
  wonAt: string | null
  createdAt: string
  customer: { id: string; name: string } | null
}

const STAGES = ["Prospecting", "Qualification", "Proposal", "Negotiation", "Closed Won", "Closed Lost"]
const STAGE_COLORS: Record<string, string> = {
  Prospecting: "bg-muted-foreground",
  Qualification: "bg-violet-500",
  Proposal: "bg-sky-500",
  Negotiation: "bg-primary",
  "Closed Won": "bg-emerald-500",
  "Closed Lost": "bg-rose-500",
}

const owners = [
  { id: "u1", name: "Sarah Chen" },
  { id: "u2", name: "Marcus Reed" },
  { id: "u3", name: "Priya Patel" },
  { id: "u4", name: "Diego Torres" },
  { id: "u5", name: "Aiko Tanaka" },
]

export function OpportunitiesModule() {
  const [opps, setOpps] = React.useState<Opportunity[]>([])
  const [loading, setLoading] = React.useState(true)

  const load = React.useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/opportunities")
      if (res.ok) setOpps(await res.json())
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => { load() }, [load])

  const moveOpp = async (id: string, _from: string, to: string) => {
    const prev = opps
    setOpps((os) => os.map((o) => (o.id === id ? { ...o, stage: to } : o)))
    try {
      await fetch(`/api/opportunities/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ stage: to }) })
      toast.success(`Deal moved to ${to}`)
    } catch {
      setOpps(prev)
      toast.error("Failed to update deal")
    }
  }

  const deleteOpp = async (id: string) => {
    const prev = opps
    setOpps((os) => os.filter((o) => o.id !== id))
    try {
      await fetch(`/api/opportunities/${id}`, { method: "DELETE" })
      toast.success("Deal deleted")
    } catch {
      setOpps(prev)
    }
  }

  const activeOpps = opps.filter((o) => !o.stage.startsWith("Closed"))
  const wonOpps = opps.filter((o) => o.stage === "Closed Won")
  const totalPipeline = activeOpps.reduce((s, o) => s + o.value, 0)
  const totalWon = wonOpps.reduce((s, o) => s + o.value, 0)
  const weightedPipeline = activeOpps.reduce((s, o) => s + (o.value * o.probability) / 100, 0)
  const avgDeal = wonOpps.length > 0 ? totalWon / wonOpps.length : 0

  const columns: KanbanColumn<Opportunity>[] = STAGES.map((stage) => ({
    id: stage,
    title: stage,
    color: STAGE_COLORS[stage],
    items: opps.filter((o) => o.stage === stage),
  }))

  return (
    <ModuleContainer>
      <PageHeader
        title="Sales Pipeline"
        description="Drag deals across stages to update your pipeline"
        icon={Target}
        actions={
          <Button size="sm" className="gradient-brand text-white shadow-brand gap-1.5">
            <Plus className="h-4 w-4" /> New Deal
          </Button>
        }
      />

      {/* KPI cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="Open Pipeline" value={formatCurrency(totalPipeline, "INR", true)} icon={Target} gradient="brand" subtitle={`${activeOpps.length} active deals`} />
        <StatCard title="Weighted Forecast" value={formatCurrency(weightedPipeline, "INR", true)} icon={TrendingUp} gradient="amber" subtitle="Based on probability" />
        <StatCard title="Won This Period" value={formatCurrency(totalWon, "INR", true)} icon={Trophy} gradient="violet" subtitle={`${wonOpps.length} deals won`} />
        <StatCard title="Avg Deal Size" value={formatCurrency(avgDeal, "INR", true)} icon={DollarSign} gradient="teal" subtitle="Closed won average" />
      </div>

      {loading ? (
        <div className="flex gap-3 overflow-x-auto pb-2 -mx-3 px-3 sm:mx-0 sm:px-0 scrollbar-none">
          {STAGES.map((s) => <Skeleton key={s} className="w-[85vw] max-w-[300px] sm:w-[300px] h-96 rounded-xl shrink-0" />)}
        </div>
      ) : (
        <KanbanBoard
          columns={columns}
          onMove={moveOpp}
          renderItem={(opp) => <DealCard opp={opp} onDelete={deleteOpp} />}
          renderColumnHeader={(col) => (
            <div className="flex items-center justify-between px-3 py-2.5 border-b border-border/50 bg-muted/30">
              <div className="flex items-center gap-2">
                <span className={cn("h-2 w-2 rounded-full", col.color)} />
                <span className="text-sm font-semibold">{col.title}</span>
                <Badge variant="secondary" className="text-[10px] h-4 px-1.5">{col.items.length}</Badge>
              </div>
              <span className="text-xs text-muted-foreground tabular-nums">{formatCurrency(col.items.reduce((s, o) => s + o.value, 0), "INR", true)}</span>
            </div>
          )}
        />
      )}
    </ModuleContainer>
  )
}

function DealCard({ opp, onDelete }: { opp: Opportunity; onDelete: (id: string) => void }) {
  const owner = owners.find((o) => o.id === opp.ownerId)
  const isWon = opp.stage === "Closed Won"
  const isLost = opp.stage === "Closed Lost"
  return (
    <motion.div layout className="group cursor-grab active:cursor-grabbing rounded-lg border border-border/60 bg-card p-3 shadow-sm transition-all hover:shadow-md hover:border-primary/30">
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-semibold leading-snug line-clamp-2 flex-1">{opp.title}</p>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0"><MoreHorizontal className="h-3.5 w-3.5 text-muted-foreground" /></button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-36">
            <DropdownMenuItem className="text-rose-600 text-xs" onClick={() => onDelete(opp.id)}><Trash2 className="h-3 w-3 mr-2" /> Delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      {opp.customer && (
        <div className="mt-1.5 flex items-center gap-1 text-[10px] text-muted-foreground">
          <Building2 className="h-2.5 w-2.5" /> {opp.customer.name}
        </div>
      )}
      <div className="mt-2 flex items-center justify-between">
        <span className={cn("text-base font-bold tabular-nums", isWon ? "text-emerald-600 dark:text-emerald-400" : isLost ? "text-rose-500 line-through" : "")}>
          {formatCurrency(opp.value, "INR", true)}
        </span>
        <Badge variant="outline" className="text-[9px] py-0 px-1.5">{opp.type}</Badge>
      </div>
      {!isWon && !isLost && (
        <div className="mt-2 flex items-center gap-2">
          <Progress value={opp.probability} className="h-1" />
          <span className="text-[10px] font-medium tabular-nums w-7">{opp.probability}%</span>
        </div>
      )}
      {isLost && opp.lostReason && (
        <p className="mt-1 text-[10px] text-rose-500">Lost: {opp.lostReason}</p>
      )}
      <div className="mt-2 flex items-center justify-between border-t border-border/40 pt-2">
        {opp.expectedClose && (
          <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
            <Calendar className="h-2.5 w-2.5" /> {formatDate(opp.expectedClose, "MMM d")}
          </span>
        )}
        {owner && (
          <div className="flex items-center gap-1 ml-auto">
            <div className={cn("flex h-5 w-5 items-center justify-center rounded-full text-[8px] font-bold", colorFromString(owner.name))}>
              {initials(owner.name)}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  )
}
