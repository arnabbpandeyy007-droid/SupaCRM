"use client"

import * as React from "react"
import { motion } from "framer-motion"
import {
  Search, Filter, Users, ChevronRight, Building2, Calendar, Crown,
  Activity, Trophy, HeartHandshake, X,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { StatCard } from "@/components/ui/stat-card"
import { StatusBadge } from "@/components/ui/status-badge"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Input } from "@/components/ui/input"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog"
import { CUSTOMER_ACCOUNTS, type CustomerAccount } from "@/lib/cs-data"
import { formatCurrency, formatDate, formatRelative } from "@/lib/format"
import { cn } from "@/lib/utils"
import {
  csStatusTone, segmentTone, riskTone, RiskBadge, Avatar,
  healthProgressClass, inrCompact, INFLUENCE_ICON_MAP, influenceTone,
  relationshipTone, daysToRenewal, renewalAction, ScorePill,
} from "./cs-shared"

const SEGMENTS = ["All", "Enterprise", "VIP", "SMB", "Startup"] as const
const STATUSES = ["All", "Active", "Onboarding", "At Risk", "Churned", "Renewed"] as const
const RISKS = ["All", "Low", "Medium", "High", "Critical"] as const

export function CSAccounts() {
  const [loading, setLoading] = React.useState(true)
  const [search, setSearch] = React.useState("")
  const [seg, setSeg] = React.useState<string>("All")
  const [status, setStatus] = React.useState<string>("All")
  const [risk, setRisk] = React.useState<string>("All")
  const [detail, setDetail] = React.useState<CustomerAccount | null>(null)

  React.useEffect(() => {
    const t = setTimeout(() => setLoading(false), 300)
    return () => clearTimeout(t)
  }, [])

  // ---- KPIs ----
  const total = CUSTOMER_ACCOUNTS.length
  const totalMRR = CUSTOMER_ACCOUNTS.reduce((s, a) => s + a.mrr, 0)
  const active = CUSTOMER_ACCOUNTS.filter(a => a.status === "Active").length
  const avgNPS = (CUSTOMER_ACCOUNTS.reduce((s, a) => s + a.npsScore, 0) / total).toFixed(1)

  // ---- Filtered rows ----
  const filtered = CUSTOMER_ACCOUNTS.filter(a => {
    if (seg !== "All" && a.segment !== seg) return false
    if (status !== "All" && a.status !== status) return false
    if (risk !== "All" && a.renewalRisk !== risk) return false
    if (search.trim()) {
      const q = search.toLowerCase()
      const hay = `${a.name} ${a.industry} ${a.csOwner} ${a.segment}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })

  const hasFilters = seg !== "All" || status !== "All" || risk !== "All" || search.trim() !== ""

  function clearFilters() {
    setSeg("All"); setStatus("All"); setRisk("All"); setSearch("")
  }

  return (
    <div className="space-y-5">
      {/* StatCards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="Total Accounts" value={total} icon={Users} gradient="brand" delay={0} />
        <StatCard title="Active" value={active} icon={Activity} gradient="teal" delay={0.05} />
        <StatCard title="Total MRR" value={formatCurrency(totalMRR, "INR", true)} icon={Building2} gradient="amber" delay={0.1} />
        <StatCard title="Avg NPS" value={avgNPS} icon={Trophy} change={5.9} changeLabel="vs last qtr" gradient="violet" delay={0.15} />
      </div>

      {/* Filters + Table */}
      <Card>
        <CardHeader className="pb-2 flex-row items-center justify-between gap-2">
          <div>
            <CardTitle className="text-base">Customer Accounts</CardTitle>
            <CardDescription className="text-xs">{filtered.length} of {total} accounts · click row for details</CardDescription>
          </div>
          {hasFilters && (
            <Button size="sm" variant="ghost" className="h-7 text-xs gap-1.5" onClick={clearFilters}>
              <X className="h-3 w-3" /> Clear filters
            </Button>
          )}
        </CardHeader>
        <CardContent className="space-y-3">
          {/* Filter bar */}
          <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                placeholder="Search by name, industry, CS owner…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8 h-9 text-sm"
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              <Select value={seg} onValueChange={setSeg}>
                <SelectTrigger className="h-9 w-[130px] text-xs"><Filter className="h-3 w-3 mr-1" /><SelectValue /></SelectTrigger>
                <SelectContent>
                  {SEGMENTS.map(s => <SelectItem key={s} value={s} className="text-xs">{s === "All" ? "All Segments" : s}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger className="h-9 w-[130px] text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {STATUSES.map(s => <SelectItem key={s} value={s} className="text-xs">{s === "All" ? "All Statuses" : s}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={risk} onValueChange={setRisk}>
                <SelectTrigger className="h-9 w-[130px] text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {RISKS.map(r => <SelectItem key={r} value={r} className="text-xs">{r === "All" ? "All Risks" : r}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Table */}
          <ScrollArea className="max-h-[600px]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[180px]">Customer</TableHead>
                  <TableHead>Segment</TableHead>
                  <TableHead>Health</TableHead>
                  <TableHead>Adoption</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">MRR</TableHead>
                  <TableHead>CS Owner</TableHead>
                  <TableHead>Contract End</TableHead>
                  <TableHead>NPS</TableHead>
                  <TableHead>Risk</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell colSpan={11}>
                      <div className="h-8 w-full animate-pulse rounded bg-muted/40" />
                    </TableCell>
                  </TableRow>
                )) : filtered.map(a => (
                  <TableRow
                    key={a.id}
                    className="hover:bg-muted/40 cursor-pointer"
                    onClick={() => setDetail(a)}
                  >
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Avatar name={a.name} className="h-7 w-7 text-[10px]" />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold truncate">{a.name}</p>
                          <p className="text-[10px] text-muted-foreground truncate">{a.industry}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell><StatusBadge tone={segmentTone(a.segment)} size="sm">{a.segment}</StatusBadge></TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Progress value={a.healthScore} className={cn("h-1.5 w-14", healthProgressClass(a.healthScore))} />
                        <span className="text-[10px] font-semibold tabular-nums">{a.healthScore}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Progress value={a.adoptionScore} className={cn("h-1.5 w-14", healthProgressClass(a.adoptionScore))} />
                        <span className="text-[10px] font-semibold tabular-nums">{a.adoptionScore}</span>
                      </div>
                    </TableCell>
                    <TableCell><StatusBadge tone={csStatusTone(a.status)} size="sm" dot>{a.status}</StatusBadge></TableCell>
                    <TableCell className="text-right"><p className="text-xs font-bold tabular-nums">{inrCompact(a.mrr)}</p></TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <Avatar name={a.csOwner} className="h-5 w-5 text-[9px]" />
                        <span className="text-[11px] text-muted-foreground truncate">{a.csOwner}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <p className="text-[11px] font-medium">{formatDate(a.contractEndDate, "MMM d, yy")}</p>
                      <p className="text-[10px] text-muted-foreground">{daysToRenewal(a.contractEndDate) < 0 ? "overdue" : `${daysToRenewal(a.contractEndDate)}d`}</p>
                    </TableCell>
                    <TableCell>
                      <span className={cn(
                        "inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[10px] font-bold tabular-nums",
                        a.npsScore >= 9 ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                        : a.npsScore >= 7 ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                        : "bg-rose-500/15 text-rose-700 dark:text-rose-300",
                      )}>{a.npsScore}</span>
                    </TableCell>
                    <TableCell><RiskBadge risk={a.renewalRisk} /></TableCell>
                    <TableCell>
                      <Button size="sm" variant="ghost" className="h-7 w-7 p-0">
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {!loading && filtered.length === 0 && (
              <div className="py-12 text-center text-sm text-muted-foreground">
                No accounts match these filters.
                <Button size="sm" variant="link" className="ml-2 h-auto p-0" onClick={clearFilters}>Clear filters</Button>
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Detail Dialog */}
      <Dialog open={!!detail} onOpenChange={(v) => !v && setDetail(null)}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          {detail && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-3">
                  <Avatar name={detail.name} className="h-12 w-12 text-base" />
                  <div className="min-w-0">
                    <DialogTitle className="text-lg truncate">{detail.name}</DialogTitle>
                    <DialogDescription className="truncate">
                      {detail.industry} · {detail.segment} · CS: {detail.csOwner}
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>

              {/* Score cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { label: "Health", value: detail.healthScore, icon: HeartHandshake },
                  { label: "Adoption", value: detail.adoptionScore, icon: Activity },
                  { label: "Maturity", value: detail.maturityScore, icon: Trophy },
                  { label: "Relationship", value: detail.relationshipScore, icon: Users },
                ].map(s => (
                  <div key={s.label} className="rounded-xl border border-border/50 bg-muted/20 p-2.5">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] uppercase text-muted-foreground">{s.label}</span>
                      <s.icon className="h-3 w-3 text-muted-foreground" />
                    </div>
                    <div className="flex items-center gap-2">
                      <Progress value={s.value} className={cn("h-1.5 flex-1", healthProgressClass(s.value))} />
                      <span className="text-sm font-bold tabular-nums">{s.value}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Revenue + status grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                <div className="rounded-lg bg-muted/30 p-2">
                  <p className="text-[10px] uppercase text-muted-foreground">MRR</p>
                  <p className="font-bold tabular-nums">{formatCurrency(detail.mrr, "INR", true)}</p>
                </div>
                <div className="rounded-lg bg-muted/30 p-2">
                  <p className="text-[10px] uppercase text-muted-foreground">ARR</p>
                  <p className="font-bold tabular-nums">{formatCurrency(detail.arr, "INR", true)}</p>
                </div>
                <div className="rounded-lg bg-muted/30 p-2">
                  <p className="text-[10px] uppercase text-muted-foreground">NPS</p>
                  <p className="font-bold tabular-nums">{detail.npsScore} / 10</p>
                </div>
                <div className="rounded-lg bg-muted/30 p-2">
                  <p className="text-[10px] uppercase text-muted-foreground">Referrals</p>
                  <p className="font-bold tabular-nums">{detail.referrals}</p>
                </div>
              </div>

              {/* Status + journey + risk + onboarding */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div className="space-y-1">
                  <p className="text-[10px] uppercase text-muted-foreground">Status</p>
                  <StatusBadge tone={csStatusTone(detail.status)} size="sm" dot>{detail.status}</StatusBadge>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] uppercase text-muted-foreground">Journey Stage</p>
                  <StatusBadge tone="brand" size="sm">{detail.journeyStage}</StatusBadge>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] uppercase text-muted-foreground">Onboarding</p>
                  <p className="text-xs font-semibold">{detail.onboardingStage} ({detail.onboardingProgress}%)</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] uppercase text-muted-foreground">Renewal Risk</p>
                  <RiskBadge risk={detail.renewalRisk} />
                </div>
              </div>

              {/* Contract + competitors + hierarchy */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="rounded-lg border border-border/50 p-2.5">
                  <p className="text-[10px] uppercase text-muted-foreground mb-1">Contract</p>
                  <div className="flex items-center gap-2 text-xs">
                    <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="font-medium">{formatDate(detail.contractEndDate)}</span>
                    <span className="text-muted-foreground">· {formatRelative(detail.contractEndDate)}</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-1">{renewalAction(detail.renewalRisk, daysToRenewal(detail.contractEndDate))}</p>
                </div>
                <div className="rounded-lg border border-border/50 p-2.5">
                  <p className="text-[10px] uppercase text-muted-foreground mb-1">Competitors</p>
                  {detail.competitors.length ? (
                    <div className="flex flex-wrap gap-1">
                      {detail.competitors.map(c => (
                        <span key={c} className="inline-flex items-center gap-1 rounded-md bg-rose-500/10 px-1.5 py-0.5 text-[10px] font-medium text-rose-700 dark:text-rose-300">
                          <Trophy className="h-2.5 w-2.5" /> {c}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">None tracked</p>
                  )}
                </div>
              </div>

              {/* Stakeholders */}
              <div className="rounded-lg border border-border/50 p-3">
                <p className="text-[10px] uppercase text-muted-foreground mb-2 flex items-center gap-1.5">
                  <Crown className="h-3 w-3" /> Stakeholders ({detail.stakeholders.length})
                </p>
                <div className="space-y-1.5">
                  {detail.stakeholders.map(st => {
                    const Icon = INFLUENCE_ICON_MAP[st.influence]
                    return (
                      <div key={st.id} className="flex items-center gap-2 rounded-lg bg-muted/20 px-2 py-1.5">
                        <Avatar name={st.name} className="h-6 w-6 text-[9px]" />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-medium truncate">{st.name}</p>
                          <p className="text-[10px] text-muted-foreground truncate">{st.role}</p>
                        </div>
                        <StatusBadge tone={influenceTone(st.influence)} size="sm">
                          <Icon className="h-3 w-3" /> {st.influence}
                        </StatusBadge>
                        <StatusBadge tone={relationshipTone(st.relationship)} size="sm">{st.relationship}</StatusBadge>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Usage metrics */}
              <div className="rounded-lg border border-border/50 p-3">
                <p className="text-[10px] uppercase text-muted-foreground mb-2 flex items-center gap-1.5">
                  <Activity className="h-3 w-3" /> Usage Metrics ({detail.usageMetrics.length} features)
                </p>
                <div className="space-y-1.5">
                  {detail.usageMetrics.map(m => (
                    <div key={m.feature} className="flex items-center gap-2">
                      <span className="text-xs font-medium w-24 truncate">{m.feature}</span>
                      <Progress value={m.adoption} className={cn("h-1.5 flex-1", healthProgressClass(m.adoption))} />
                      <span className="text-[10px] font-semibold tabular-nums w-7 text-right">{m.adoption}%</span>
                      <span className="text-[10px] text-muted-foreground w-20 text-right truncate">{formatRelative(m.lastUsed)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Hierarchy footer */}
              {(detail.parentCompany || (detail.childCompanies && detail.childCompanies.length)) && (
                <div className="rounded-lg bg-primary/5 border border-primary/20 p-2.5">
                  <p className="text-[10px] uppercase text-muted-foreground mb-1">Account Hierarchy</p>
                  <div className="text-xs space-y-0.5">
                    {detail.parentCompany && <p>↳ Parent: <span className="font-semibold">{detail.parentCompany}</span></p>}
                    {detail.childCompanies && detail.childCompanies.length > 0 && (
                      <p>↳ Subsidiaries: <span className="font-semibold">{detail.childCompanies.join(", ")}</span></p>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
