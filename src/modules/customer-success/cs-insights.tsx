"use client"

import * as React from "react"
import { motion } from "framer-motion"
import {
  Brain, ChevronRight, ArrowUpRight, Sparkles, AlertTriangle, ShieldAlert,
  TrendingDown, Gift, Handshake, Building2, Award, Users, Activity,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { StatusBadge } from "@/components/ui/status-badge"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import {
  CUSTOMER_ACCOUNTS, getCSInsights, type CustomerAccount,
} from "@/lib/cs-data"
import { formatCurrency, formatDate } from "@/lib/format"
import { cn } from "@/lib/utils"
import {
  AI_ICON_MAP, AI_TONE_MAP, RiskBadge, riskTone, Avatar,
  healthProgressClass, inrCompact, daysToRenewal, renewalAction,
  segmentTone, ChartSkeleton,
} from "./cs-shared"

// Journey stages in canonical order
const JOURNEY_STAGES = ["Awareness", "Evaluation", "Onboarding", "Adoption", "Expansion", "Renewal"] as const

// Mock partner data for PRM
const PARTNERS = [
  { id: "p1", name: "TechFlow Partners", type: "Implementation", tier: "Platinum", referrals: 8, revenue: 1450000, status: "Active", deal: 6 },
  { id: "p2", name: "CloudEdge Consulting", type: "Reseller", tier: "Gold", referrals: 5, revenue: 820000, status: "Active", deal: 4 },
  { id: "p3", name: "Innovate Labs", type: "Technology", tier: "Gold", referrals: 3, revenue: 540000, status: "Active", deal: 3 },
  { id: "p4", name: "Sigma Solutions", type: "Implementation", tier: "Silver", referrals: 2, revenue: 280000, status: "Onboarding", deal: 2 },
  { id: "p5", name: "BrightPath Systems", type: "Reseller", tier: "Silver", referrals: 1, revenue: 120000, status: "Active", deal: 1 },
] as const

const tierTone = (tier: string): "brand" | "warning" | "neutral" =>
  tier === "Platinum" ? "brand" : tier === "Gold" ? "warning" : "neutral"

export function CSInsights({ onAskAI }: { onAskAI: () => void }) {
  const [loading, setLoading] = React.useState(true)
  React.useEffect(() => {
    const t = setTimeout(() => setLoading(false), 300)
    return () => clearTimeout(t)
  }, [])

  const insights = getCSInsights()

  // ---- Journey funnel ----
  const journeyData = React.useMemo(() => JOURNEY_STAGES.map(stage => ({
    stage,
    count: CUSTOMER_ACCOUNTS.filter(a => a.journeyStage === stage).length,
  })), [])
  const maxJourney = Math.max(...journeyData.map(d => d.count), 1)

  // ---- Renewal risk alerts (Critical + High only) ----
  const riskAlerts = React.useMemo(() => CUSTOMER_ACCOUNTS
    .filter(a => a.renewalRisk === "Critical" || a.renewalRisk === "High")
    .sort((a, b) => {
      const order: Record<string, number> = { Critical: 0, High: 1 }
      return order[a.renewalRisk] - order[b.renewalRisk] || daysToRenewal(a.contractEndDate) - daysToRenewal(b.contractEndDate)
    }), [])

  // ---- Churn prediction (composite: low health + low adoption + low NPS) ----
  const churnPrediction = React.useMemo(() => CUSTOMER_ACCOUNTS
    .map(a => {
      // Risk factors
      const factors: string[] = []
      if (a.healthScore < 60) factors.push(`Low health (${a.healthScore})`)
      if (a.adoptionScore < 40) factors.push(`Low adoption (${a.adoptionScore})`)
      if (a.npsScore <= 5) factors.push(`Detractor NPS (${a.npsScore})`)
      if (a.relationshipScore < 55) factors.push(`Weak relationship (${a.relationshipScore})`)
      if (daysToRenewal(a.contractEndDate) < 60) factors.push("Renewal approaching")
      // Probability score (mock formula)
      const probability = Math.min(95,
        Math.round(
          (100 - a.healthScore) * 0.35 +
          (a.adoptionScore < 40 ? 25 : 0) +
          (a.npsScore <= 5 ? 20 : 0) +
          (a.relationshipScore < 55 ? 15 : 0) +
          (daysToRenewal(a.contractEndDate) < 60 ? 10 : 0)
        ))
      return { ...a, factors, probability }
    })
    .filter(a => a.factors.length > 0)
    .sort((a, b) => b.probability - a.probability), [])

  // ---- Referral tracking ----
  const referralAccounts = React.useMemo(() => CUSTOMER_ACCOUNTS
    .filter(a => a.referrals > 0 || a.npsScore >= 9)
    .map(a => ({
      ...a,
      potentialReferrals: Math.max(a.referrals, a.npsScore >= 9 ? Math.max(2, Math.floor(a.npsScore / 3)) : 0),
    }))
    .sort((a, b) => b.potentialReferrals - a.potentialReferrals), [])

  // ---- PRM summary ----
  const totalPartnerRevenue = PARTNERS.reduce((s, p) => s + p.revenue, 0)
  const totalPartnerReferrals = PARTNERS.reduce((s, p) => s + p.referrals, 0)
  const activePartners = PARTNERS.filter(p => p.status === "Active").length

  return (
    <div className="space-y-5">
      {/* AI Insights (6 cards) */}
      <Card className="relative overflow-hidden border-primary/30">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-amber-500/5 to-transparent" />
        <CardHeader className="relative pb-2 flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg gradient-brand"><Brain className="h-4 w-4 text-white" /></span>
              AI-Powered Insights
              <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-300 border-0 text-[9px]">GPT-5.5</Badge>
            </CardTitle>
            <CardDescription className="text-xs">Predictive churn signals &amp; growth opportunities</CardDescription>
          </div>
          <Button size="sm" variant="outline" className="gap-1.5 h-7 text-xs" onClick={onAskAI}>
            <Brain className="h-3.5 w-3.5" /> Ask AI
          </Button>
        </CardHeader>
        <CardContent className="relative">
          {loading ? (
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <ChartSkeleton key={i} height={100} />)}</div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {insights.map((ins, i) => {
                const Icon = AI_ICON_MAP[ins.icon] || Brain
                return (
                  <motion.div
                    key={ins.title}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className={cn("rounded-xl border p-3", AI_TONE_MAP[ins.tone])}
                  >
                    <div className="flex items-center gap-2 mb-1.5">
                      <Icon className="h-4 w-4 shrink-0" />
                      <p className="text-xs font-semibold leading-tight">{ins.title}</p>
                    </div>
                    <p className="text-[11px] text-muted-foreground leading-relaxed mb-2">{ins.desc}</p>
                    <button className="text-[11px] font-medium text-primary hover:underline flex items-center gap-0.5">
                      {ins.action} <ArrowUpRight className="h-3 w-3" />
                    </button>
                  </motion.div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Customer Journey + Renewal Alerts */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Customer Journey Funnel */}
        <Card>
          <CardHeader className="pb-2 flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">Customer Journey Mapping</CardTitle>
              <CardDescription className="text-xs">Accounts at each lifecycle stage</CardDescription>
            </div>
            <Activity className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            {loading ? <ChartSkeleton height={260} /> : (
              <div className="space-y-2">
                {journeyData.map((j, i) => {
                  const widthPct = Math.max(8, (j.count / maxJourney) * 100)
                  const color = ["oklch(0.72 0.21 350)", "oklch(0.65 0.2 30)", "oklch(0.7 0.17 195)", "oklch(0.75 0.16 80)", "oklch(0.6 0.18 300)", "oklch(0.62 0.15 162)"][i]
                  return (
                    <div key={j.stage} className="flex items-center gap-3">
                      <div className="w-24 shrink-0">
                        <p className="text-xs font-medium">{j.stage}</p>
                      </div>
                      <div className="flex-1 flex items-center gap-2">
                        <div className="flex-1 h-7 bg-muted/30 rounded-md overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${widthPct}%` }}
                            transition={{ duration: 0.6, delay: i * 0.05 }}
                            className="h-full rounded-md flex items-center justify-end px-2"
                            style={{ backgroundColor: color }}
                          >
                            <span className="text-[10px] font-bold text-white tabular-nums">{j.count}</span>
                          </motion.div>
                        </div>
                        <span className="text-[10px] text-muted-foreground tabular-nums w-10 text-right">
                          {Math.round((j.count / CUSTOMER_ACCOUNTS.length) * 100)}%
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
            <div className="mt-3 pt-3 border-t border-border/40 flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Total accounts tracked</span>
              <span className="font-bold tabular-nums">{CUSTOMER_ACCOUNTS.length}</span>
            </div>
          </CardContent>
        </Card>

        {/* Renewal Risk Alerts */}
        <Card>
          <CardHeader className="pb-2 flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                Renewal Risk Alerts
                <Badge className="bg-rose-500/15 text-rose-700 dark:text-rose-300 border-0 text-[9px]">{riskAlerts.length}</Badge>
              </CardTitle>
              <CardDescription className="text-xs">High-priority accounts needing immediate action</CardDescription>
            </div>
            <ShieldAlert className="h-4 w-4 text-rose-500" />
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[260px] px-4">
              <div className="space-y-2 py-2">
                {riskAlerts.length === 0 ? (
                  <div className="py-8 text-center text-xs text-muted-foreground">No high-priority alerts.</div>
                ) : riskAlerts.map(a => (
                  <div key={a.id} className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-2.5">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold truncate">{a.name}</p>
                        <p className="text-[10px] text-muted-foreground">{a.csOwner} · {a.segment}</p>
                      </div>
                      <RiskBadge risk={a.renewalRisk} />
                    </div>
                    <div className="flex items-center gap-2 text-[10px] text-muted-foreground mb-1.5">
                      <span>Health <span className="font-semibold text-foreground">{a.healthScore}</span></span>
                      <span>·</span>
                      <span>MRR <span className="font-semibold text-foreground">{inrCompact(a.mrr)}</span></span>
                      <span>·</span>
                      <span>{daysToRenewal(a.contractEndDate) < 0 ? `${Math.abs(daysToRenewal(a.contractEndDate))}d overdue` : `${daysToRenewal(a.contractEndDate)}d left`}</span>
                    </div>
                    <div className="rounded-md bg-background/60 px-2 py-1 text-[11px] text-muted-foreground">
                      <span className="font-medium text-foreground">Action:</span> {renewalAction(a.renewalRisk, daysToRenewal(a.contractEndDate))}
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      {/* Churn Prediction */}
      <Card>
        <CardHeader className="pb-2 flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              Churn Prediction
              <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-300 border-0 text-[9px]">ML Model</Badge>
            </CardTitle>
            <CardDescription className="text-xs">Risk-scored accounts with contributing factors</CardDescription>
          </div>
          <TrendingDown className="h-4 w-4 text-amber-500" />
        </CardHeader>
        <CardContent className="p-0">
          <ScrollArea className="max-h-[400px]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[160px]">Customer</TableHead>
                  <TableHead className="min-w-[180px]">Churn Probability</TableHead>
                  <TableHead className="min-w-[280px]">Risk Factors</TableHead>
                  <TableHead className="text-right">ARR at Risk</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {churnPrediction.map(a => (
                  <TableRow key={a.id} className="hover:bg-muted/40">
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Avatar name={a.name} className="h-7 w-7 text-[10px]" />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold truncate">{a.name}</p>
                          <p className="text-[10px] text-muted-foreground truncate">{a.segment}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Progress value={a.probability} className={cn("h-1.5 w-24",
                          a.probability >= 70 ? "[&>div]:bg-rose-500"
                          : a.probability >= 40 ? "[&>div]:bg-amber-500"
                          : "[&>div]:bg-emerald-500",
                        )} />
                        <span className={cn(
                          "text-xs font-bold tabular-nums",
                          a.probability >= 70 ? "text-rose-600 dark:text-rose-400"
                          : a.probability >= 40 ? "text-amber-600 dark:text-amber-400"
                          : "text-emerald-600 dark:text-emerald-400",
                        )}>{a.probability}%</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {a.factors.map(f => (
                          <span key={f} className="inline-flex items-center gap-1 rounded-md bg-rose-500/10 px-1.5 py-0.5 text-[10px] font-medium text-rose-700 dark:text-rose-300">
                            <AlertTriangle className="h-2.5 w-2.5" /> {f}
                          </span>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <p className="text-xs font-bold tabular-nums">{inrCompact(a.arr)}</p>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Referral Tracking + PRM */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Referral Tracking */}
        <Card>
          <CardHeader className="pb-2 flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                Referral Tracking
                <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-0 text-[9px]">{referralAccounts.length}</Badge>
              </CardTitle>
              <CardDescription className="text-xs">Promoters &amp; referral potential</CardDescription>
            </div>
            <Gift className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="max-h-[360px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="min-w-[160px]">Customer</TableHead>
                    <TableHead>NPS</TableHead>
                    <TableHead className="text-right">Referrals</TableHead>
                    <TableHead className="text-right">Potential</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {referralAccounts.map(a => (
                    <TableRow key={a.id} className="hover:bg-muted/40">
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Avatar name={a.name} className="h-7 w-7 text-[10px]" />
                          <div className="min-w-0">
                            <p className="text-xs font-semibold truncate">{a.name}</p>
                            <p className="text-[10px] text-muted-foreground truncate">{a.segment}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className={cn(
                          "inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[10px] font-bold tabular-nums",
                          a.npsScore >= 9 ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                          : "bg-amber-500/15 text-amber-700 dark:text-amber-300",
                        )}>{a.npsScore}</span>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="text-xs font-semibold tabular-nums">{a.referrals}</span>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="inline-flex items-center gap-1 rounded-md bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary tabular-nums">
                          <Sparkles className="h-2.5 w-2.5" /> {a.potentialReferrals}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Partner Relationship Management (PRM) */}
        <Card>
          <CardHeader className="pb-2 flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                Partner Relationship Management
                <Badge className="bg-primary/10 text-primary border-0 text-[9px]">PRM</Badge>
              </CardTitle>
              <CardDescription className="text-xs">{activePartners} active partners · {formatCurrency(totalPartnerRevenue, "INR", true)} revenue</CardDescription>
            </div>
            <Handshake className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent className="space-y-3">
            {/* PRM summary tiles */}
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-lg bg-muted/30 p-2 text-center">
                <Building2 className="h-3.5 w-3.5 mx-auto text-muted-foreground mb-1" />
                <p className="text-[10px] uppercase text-muted-foreground">Partners</p>
                <p className="text-sm font-bold tabular-nums">{PARTNERS.length}</p>
              </div>
              <div className="rounded-lg bg-muted/30 p-2 text-center">
                <Users className="h-3.5 w-3.5 mx-auto text-muted-foreground mb-1" />
                <p className="text-[10px] uppercase text-muted-foreground">Referrals</p>
                <p className="text-sm font-bold tabular-nums">{totalPartnerReferrals}</p>
              </div>
              <div className="rounded-lg bg-muted/30 p-2 text-center">
                <Award className="h-3.5 w-3.5 mx-auto text-muted-foreground mb-1" />
                <p className="text-[10px] uppercase text-muted-foreground">Revenue</p>
                <p className="text-sm font-bold tabular-nums">{formatCurrency(totalPartnerRevenue, "INR", true)}</p>
              </div>
            </div>
            {/* Partner list */}
            <ScrollArea className="max-h-[260px]">
              <div className="space-y-2">
                {PARTNERS.map(p => (
                  <div key={p.id} className="rounded-xl border border-border/50 bg-muted/20 p-2.5">
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <Avatar name={p.name} className="h-7 w-7 text-[10px]" />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold truncate">{p.name}</p>
                          <p className="text-[10px] text-muted-foreground truncate">{p.type}</p>
                        </div>
                      </div>
                      <StatusBadge tone={tierTone(p.tier)} size="sm">{p.tier}</StatusBadge>
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                      <span><span className="font-semibold text-foreground">{p.referrals}</span> referrals · <span className="font-semibold text-foreground">{p.deal}</span> deals</span>
                      <span className="font-bold tabular-nums text-foreground">{formatCurrency(p.revenue, "INR", true)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
