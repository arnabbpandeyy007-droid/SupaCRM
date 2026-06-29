"use client"

import * as React from "react"
import {
  Megaphone, Plus, Search, MoreHorizontal, Trash2, Eye, Pause, Play, BarChart3,
  Mail, MessageSquare, Smartphone, Share2, Layers, DollarSign, TrendingUp,
  Target, MousePointerClick, Users as UsersIcon, CheckCircle2, Calendar,
} from "lucide-react"
import { motion } from "framer-motion"
import { toast } from "sonner"
import {
  Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ModuleContainer } from "@/components/crm/module-container"
import { PageHeader } from "@/components/ui/page-header"
import { StatCard } from "@/components/ui/stat-card"
import { StatusBadge } from "@/components/ui/status-badge"
import { EmptyState } from "@/components/ui/empty-state"
import { formatCurrency, formatNumber, formatPercent, formatDate, type StatusTone } from "@/lib/format"
import { cn } from "@/lib/utils"

interface Campaign {
  id: string
  name: string
  type: string // Email, SMS, WhatsApp, Social, Multi-channel
  status: string // Draft, Active, Paused, Completed, Scheduled
  channel: string
  objective: string | null
  budget: number
  spent: number
  impressions: number
  clicks: number
  leads: number
  conversions: number
  revenue: number
  startDate: string | null
  endDate: string | null
  ownerId: string | null
  createdAt: string
}

const TYPES = ["Email", "SMS", "WhatsApp", "Social", "Multi-channel"]
const STATUSES = ["All", "Active", "Draft", "Paused", "Completed", "Scheduled"]
const OBJECTIVES = ["Lead Generation", "Engagement", "Retention", "Promotion", "Brand Awareness"]

const CHART_COLORS = [
  "oklch(0.62 0.15 162)", "oklch(0.75 0.16 80)", "oklch(0.6 0.18 300)",
  "oklch(0.65 0.2 30)", "oklch(0.7 0.17 195)", "oklch(0.7 0.17 145)",
  "oklch(0.65 0.16 15)",
]

function campaignStatusTone(status: string): StatusTone {
  switch (status) {
    case "Active": return "success"
    case "Paused": return "warning"
    case "Completed": return "info"
    case "Scheduled": return "brand"
    case "Draft":
    default: return "neutral"
  }
}

const TYPE_ICONS: Record<string, typeof Megaphone> = {
  Email: Mail,
  SMS: Smartphone,
  WhatsApp: MessageSquare,
  Social: Share2,
  "Multi-channel": Layers,
}

function computeROI(c: Campaign): number {
  if (c.spent <= 0) return 0
  return Math.round(((c.revenue - c.spent) / c.spent) * 100)
}

export function MarketingModule() {
  const [campaigns, setCampaigns] = React.useState<Campaign[]>([])
  const [loading, setLoading] = React.useState(true)
  const [statusFilter, setStatusFilter] = React.useState("All")
  const [search, setSearch] = React.useState("")
  const [selectedId, setSelectedId] = React.useState<string | null>(null)
  const [createOpen, setCreateOpen] = React.useState(false)

  const load = React.useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/campaigns")
      if (res.ok) {
        const data = await res.json()
        setCampaigns(data)
        if (data.length > 0 && !selectedId) setSelectedId(data[0].id)
      }
    } finally {
      setLoading(false)
    }
  }, [selectedId])

  React.useEffect(() => { load() }, [load])

  const filtered = React.useMemo(() => {
    let list = campaigns
    if (statusFilter !== "All") list = list.filter((c) => c.status === statusFilter)
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter((c) => c.name.toLowerCase().includes(q) || c.type.toLowerCase().includes(q) || (c.objective || "").toLowerCase().includes(q))
    }
    return list
  }, [campaigns, statusFilter, search])

  const stats = React.useMemo(() => {
    const active = campaigns.filter((c) => c.status === "Active").length
    const totalSpent = campaigns.reduce((s, c) => s + c.spent, 0)
    const totalRevenue = campaigns.reduce((s, c) => s + c.revenue, 0)
    const rois = campaigns.filter((c) => c.spent > 0).map(computeROI)
    const avgROI = rois.length ? Math.round(rois.reduce((a, b) => a + b, 0) / rois.length) : 0
    return { active, totalSpent, totalRevenue, avgROI }
  }, [campaigns])

  const chartData = React.useMemo(() =>
    campaigns
      .filter((c) => c.revenue > 0 || c.spent > 0)
      .map((c) => ({ name: c.name.length > 22 ? c.name.slice(0, 20) + "…" : c.name, revenue: c.revenue, spent: c.spent, id: c.id }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 8),
  [campaigns])

  const selected = campaigns.find((c) => c.id === selectedId) || campaigns[0] || null

  const updateStatus = async (id: string, status: string) => {
    const prev = campaigns
    setCampaigns((cs) => cs.map((c) => (c.id === id ? { ...c, status } : c)))
    try {
      await fetch(`/api/campaigns/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) })
      toast.success(`Campaign ${status.toLowerCase()}`)
    } catch {
      setCampaigns(prev)
      toast.error("Failed to update campaign")
    }
  }

  const deleteCampaign = async (id: string) => {
    const prev = campaigns
    setCampaigns((cs) => cs.filter((c) => c.id !== id))
    try {
      await fetch(`/api/campaigns/${id}`, { method: "DELETE" })
      toast.success("Campaign deleted")
      if (selectedId === id) setSelectedId(campaigns[0]?.id ?? null)
    } catch {
      setCampaigns(prev)
      toast.error("Failed to delete")
    }
  }

  return (
    <ModuleContainer>
      <PageHeader
        title="Marketing Campaigns"
        description="Plan, launch, and measure multi-channel campaigns"
        icon={Megaphone}
        actions={
          <Button size="sm" className="gradient-brand text-white shadow-brand gap-1.5" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" /> New Campaign
          </Button>
        }
      />

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="Active Campaigns" value={stats.active} icon={Megaphone} subtitle="Live across channels" gradient="brand" delay={0} />
        <StatCard title="Total Spent" value={formatCurrency(stats.totalSpent, "INR", true)} icon={DollarSign} subtitle="Across all campaigns" gradient="amber" delay={0.05} />
        <StatCard title="Total Revenue" value={formatCurrency(stats.totalRevenue, "INR", true)} icon={TrendingUp} change={stats.totalRevenue > 0 ? 18.4 : 0} changeLabel="attributed" gradient="teal" delay={0.1} />
        <StatCard title="Avg ROI" value={formatPercent(stats.avgROI, 0)} icon={Target} subtitle="Return on spend" gradient="violet" delay={0.15} />
      </div>

      {/* Charts: revenue bar + funnel */}
      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Revenue by Campaign</CardTitle>
            <CardDescription className="text-xs">Top campaigns by attributed revenue</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-[260px] w-full rounded-lg" />
            ) : chartData.length === 0 ? (
              <EmptyState icon={BarChart3} title="No revenue data yet" description="Active and completed campaigns will appear here." />
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={chartData} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0 0 / 0.5)" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} tickFormatter={(v) => v >= 100000 ? `₹${(v/100000).toFixed(0)}L` : v >= 1000 ? `₹${(v/1000).toFixed(0)}K` : `₹${v}`} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} width={140} />
                  <Tooltip
                    cursor={{ fill: "oklch(0.9 0 0 / 0.3)" }}
                    contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.9 0 0)", fontSize: 12 }}
                    formatter={(v: number) => formatCurrency(v, "INR", true)}
                  />
                  <Bar dataKey="revenue" radius={[0, 6, 6, 0]} maxBarSize={26}>
                    {chartData.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Campaign Funnel</CardTitle>
            <CardDescription className="text-xs">
              {selected ? selected.name : "Select a campaign"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading || !selected ? (
              <Skeleton className="h-[260px] w-full rounded-lg" />
            ) : (
              <CampaignFunnel campaign={selected} />
            )}
            {campaigns.length > 0 && (
              <Select value={selected?.id} onValueChange={setSelectedId}>
                <SelectTrigger className="mt-3 h-8 text-xs"><SelectValue placeholder="Choose campaign" /></SelectTrigger>
                <SelectContent>
                  {campaigns.map((c) => (
                    <SelectItem key={c.id} value={c.id} className="text-xs">{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Filters + search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs value={statusFilter} onValueChange={setStatusFilter}>
          <TabsList className="h-9 flex-wrap">
            {STATUSES.map((s) => (
              <TabsTrigger key={s} value={s} className="text-xs">
                {s}
                {s !== "All" && (
                  <Badge variant="secondary" className="ml-1.5 h-4 px-1.5 text-[9px]">
                    {campaigns.filter((c) => c.status === s).length}
                  </Badge>
                )}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search campaigns…" className="pl-9 h-9" />
        </div>
      </div>

      {/* Campaign grid */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-64 rounded-xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Megaphone}
          title="No campaigns found"
          description="Try adjusting filters or create a new campaign."
          action={<Button size="sm" className="gradient-brand text-white" onClick={() => setCreateOpen(true)}><Plus className="h-4 w-4 mr-1.5" /> New Campaign</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((c, i) => (
            <CampaignCard
              key={c.id}
              campaign={c}
              index={i}
              onStatus={updateStatus}
              onDelete={deleteCampaign}
              onSelect={() => setSelectedId(c.id)}
              isSelected={selected?.id === c.id}
            />
          ))}
        </div>
      )}

      <CreateCampaignDialog open={createOpen} onOpenChange={setCreateOpen} onCreated={load} />
    </ModuleContainer>
  )
}

function CampaignFunnel({ campaign }: { campaign: Campaign }) {
  const ctr = campaign.impressions > 0 ? (campaign.clicks / campaign.impressions) * 100 : 0
  const cvr = campaign.clicks > 0 ? (campaign.conversions / campaign.clicks) * 100 : 0
  const steps = [
    { label: "Impressions", value: campaign.impressions, color: "bg-emerald-500/80", icon: Eye },
    { label: "Clicks", value: campaign.clicks, color: "bg-teal-500/80", icon: MousePointerClick },
    { label: "Leads", value: campaign.leads, color: "bg-amber-500/80", icon: UsersIcon },
    { label: "Conversions", value: campaign.conversions, color: "bg-violet-500/80", icon: CheckCircle2 },
  ]
  const max = Math.max(...steps.map((s) => s.value), 1)
  return (
    <div className="space-y-3">
      {steps.map((s, idx) => {
        const width = (s.value / max) * 100
        const Icon = s.icon
        return (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.06 }}
            className="space-y-1"
          >
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <Icon className="h-3 w-3" /> {s.label}
              </span>
              <span className="font-semibold tabular-nums">{formatNumber(s.value, true)}</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-muted overflow-hidden">
              <motion.div
                className={cn("h-full rounded-full", s.color)}
                initial={{ width: 0 }}
                animate={{ width: `${width}%` }}
                transition={{ duration: 0.5, delay: idx * 0.06 }}
              />
            </div>
          </motion.div>
        )
      })}
      <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border/60">
        <div className="rounded-lg bg-muted/40 p-2">
          <p className="text-[10px] uppercase tracking-wide text-muted-foreground">CTR</p>
          <p className="text-sm font-semibold tabular-nums">{formatPercent(ctr, 2)}</p>
        </div>
        <div className="rounded-lg bg-muted/40 p-2">
          <p className="text-[10px] uppercase tracking-wide text-muted-foreground">CVR</p>
          <p className="text-sm font-semibold tabular-nums">{formatPercent(cvr, 2)}</p>
        </div>
      </div>
    </div>
  )
}

function CampaignCard({
  campaign, index, onStatus, onDelete, onSelect, isSelected,
}: {
  campaign: Campaign
  index: number
  onStatus: (id: string, status: string) => void
  onDelete: (id: string) => void
  onSelect: () => void
  isSelected: boolean
}) {
  const TypeIcon = TYPE_ICONS[campaign.type] || Megaphone
  const roi = computeROI(campaign)
  const budgetPct = campaign.budget > 0 ? Math.min((campaign.spent / campaign.budget) * 100, 100) : 0
  const overBudget = campaign.spent > campaign.budget && campaign.budget > 0
  const isActive = campaign.status === "Active"

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.04, 0.4) }}
      onClick={onSelect}
      className={cn(
        "group relative cursor-pointer rounded-xl border border-border/60 bg-card p-4 shadow-sm transition-all hover:shadow-lg hover:-translate-y-0.5 hover:border-primary/30",
        isSelected && "ring-2 ring-primary/40 border-primary/40",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2.5 min-w-0">
          <div className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
            isActive ? "gradient-brand text-white shadow-brand" : "bg-primary/10 text-primary",
          )}>
            <TypeIcon className="h-4.5 w-4.5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="text-sm font-semibold truncate">{campaign.name}</p>
              {isActive && (
                <span className="relative flex h-2 w-2 shrink-0">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                </span>
              )}
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
              <Badge variant="outline" className="text-[9px] py-0 px-1.5 gap-0.5">
                <TypeIcon className="h-2.5 w-2.5" /> {campaign.type}
              </Badge>
              <StatusBadge tone={campaignStatusTone(campaign.status)} size="sm">{campaign.status}</StatusBadge>
            </div>
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              onClick={(e) => e.stopPropagation()}
              className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-foreground p-1"
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onSelect() }}>
              <Eye className="h-3.5 w-3.5 mr-2" /> View funnel
            </DropdownMenuItem>
            {campaign.status === "Active" ? (
              <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onStatus(campaign.id, "Paused") }}>
                <Pause className="h-3.5 w-3.5 mr-2" /> Pause
              </DropdownMenuItem>
            ) : (
              <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onStatus(campaign.id, "Active") }}>
                <Play className="h-3.5 w-3.5 mr-2" /> Activate
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onStatus(campaign.id, "Completed") }}>
              <CheckCircle2 className="h-3.5 w-3.5 mr-2" /> Mark completed
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-rose-600" onClick={(e) => { e.stopPropagation(); onDelete(campaign.id) }}>
              <Trash2 className="h-3.5 w-3.5 mr-2" /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {campaign.objective && (
        <p className="mt-2 text-[11px] text-muted-foreground line-clamp-1">
          <Target className="inline h-3 w-3 mr-1 -mt-0.5" />
          {campaign.objective}
        </p>
      )}

      {/* Budget progress */}
      <div className="mt-3 space-y-1">
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-muted-foreground">Budget</span>
          <span className={cn("font-medium tabular-nums", overBudget && "text-rose-600 dark:text-rose-400")}>
            {formatCurrency(campaign.spent, "INR", true)} / {formatCurrency(campaign.budget, "INR", true)}
          </span>
        </div>
        <Progress
          value={budgetPct}
          className={cn("h-1.5", overBudget && "[&>div]:bg-rose-500")}
        />
      </div>

      {/* Metrics grid */}
      <div className="mt-3 grid grid-cols-4 gap-1 text-center">
        <Metric label="Impr." value={formatNumber(campaign.impressions, true)} />
        <Metric label="Clicks" value={formatNumber(campaign.clicks, true)} />
        <Metric label="Leads" value={formatNumber(campaign.leads, true)} />
        <Metric label="Conv." value={formatNumber(campaign.conversions, true)} />
      </div>

      {/* Revenue & ROI */}
      <div className="mt-3 flex items-center justify-between rounded-lg bg-muted/40 px-2.5 py-2">
        <div>
          <p className="text-[9px] uppercase tracking-wide text-muted-foreground">Revenue</p>
          <p className="text-sm font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
            {formatCurrency(campaign.revenue, "INR", true)}
          </p>
        </div>
        <div className="text-right">
          <p className="text-[9px] uppercase tracking-wide text-muted-foreground">ROI</p>
          <p className={cn(
            "text-sm font-bold tabular-nums",
            roi >= 100 ? "text-emerald-600 dark:text-emerald-400" :
            roi >= 0 ? "text-amber-600 dark:text-amber-400" : "text-rose-600 dark:text-rose-400",
          )}>
            {roi >= 0 ? "+" : ""}{formatPercent(roi, 0)}
          </p>
        </div>
      </div>

      {/* Date range */}
      {(campaign.startDate || campaign.endDate) && (
        <div className="mt-2 flex items-center gap-1 text-[10px] text-muted-foreground">
          <Calendar className="h-3 w-3" />
          {campaign.startDate ? formatDate(campaign.startDate, "MMM d") : "—"}
          <span>→</span>
          {campaign.endDate ? formatDate(campaign.endDate, "MMM d, yyyy") : "Ongoing"}
        </div>
      )}
    </motion.div>
  )
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md bg-muted/30 py-1">
      <p className="text-[9px] uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="text-xs font-semibold tabular-nums">{value}</p>
    </div>
  )
}

function CreateCampaignDialog({ open, onOpenChange, onCreated }: { open: boolean; onOpenChange: (v: boolean) => void; onCreated: () => void }) {
  const [saving, setSaving] = React.useState(false)
  const [form, setForm] = React.useState({
    name: "", type: "Email", channel: "Email", objective: "Lead Generation",
    budget: 5000, startDate: "", endDate: "",
  })

  const submit = async () => {
    if (!form.name.trim()) {
      toast.error("Campaign name is required")
      return
    }
    setSaving(true)
    try {
      const res = await fetch("/api/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, status: "Draft" }),
      })
      if (!res.ok) throw new Error()
      toast.success("Campaign created successfully")
      setForm({ name: "", type: "Email", channel: "Email", objective: "Lead Generation", budget: 5000, startDate: "", endDate: "" })
      onOpenChange(false)
      onCreated()
    } catch {
      toast.error("Failed to create campaign")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Campaign</DialogTitle>
          <DialogDescription>Set up a new marketing campaign. You can edit details later.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 py-2">
          <div className="space-y-1.5">
            <Label className="text-xs">Campaign Name *</Label>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Q1 Enterprise Outreach" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Type</Label>
              <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v, channel: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Objective</Label>
              <Select value={form.objective} onValueChange={(v) => setForm({ ...form, objective: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{OBJECTIVES.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Channel</Label>
            <Input value={form.channel} onChange={(e) => setForm({ ...form, channel: e.target.value })} placeholder="Email, LinkedIn Ads, …" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Budget ($)</Label>
            <Input type="number" value={form.budget} onChange={(e) => setForm({ ...form, budget: Number(e.target.value) })} placeholder="5000" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Start Date</Label>
              <Input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">End Date</Label>
              <Input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={submit} disabled={saving} className="gradient-brand text-white">
            {saving ? "Creating…" : "Create Campaign"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
