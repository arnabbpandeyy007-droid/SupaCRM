"use client"

import * as React from "react"
import { motion } from "framer-motion"
import {
  HeartHandshake, Users, AlertTriangle, Crown, ChevronRight,
  GitBranch, Building2, Trophy, Swords, Network,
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
import { CUSTOMER_ACCOUNTS, type Stakeholder } from "@/lib/cs-data"
import { cn } from "@/lib/utils"
import {
  segmentTone, relationshipTone, influenceTone, INFLUENCE_ICON_MAP,
  ScorePill, Avatar, healthProgressClass, ChartSkeleton,
} from "./cs-shared"

export function CSRelationships() {
  const [loading, setLoading] = React.useState(true)
  React.useEffect(() => {
    const t = setTimeout(() => setLoading(false), 300)
    return () => clearTimeout(t)
  }, [])

  // ---- KPIs ----
  const avgRel = Math.round(CUSTOMER_ACCOUNTS.reduce((s, a) => s + a.relationshipScore, 0) / CUSTOMER_ACCOUNTS.length)
  const strong = CUSTOMER_ACCOUNTS.filter(a => a.relationshipScore >= 75).length
  const weak = CUSTOMER_ACCOUNTS.filter(a => a.relationshipScore < 50).length
  const decisionMakersMapped = CUSTOMER_ACCOUNTS.reduce((s, a) => s + a.stakeholders.filter(st => st.influence === "Decision Maker").length, 0)

  // ---- Relationship strength table (sorted desc) ----
  const sortedRel = React.useMemo(() =>
    [...CUSTOMER_ACCOUNTS].sort((a, b) => b.relationshipScore - a.relationshipScore), [])

  // ---- Top accounts for stakeholder hierarchy (top 3 by relationshipScore) ----
  const topAccounts = React.useMemo(() => [...sortedRel].slice(0, 3), [sortedRel])

  // ---- Buying committee — accounts with >1 decision maker or champion ----
  const buyingCommitteeAccounts = React.useMemo(() => CUSTOMER_ACCOUNTS
    .map(a => ({ ...a, keyStakeholders: a.stakeholders.filter(st => st.influence === "Decision Maker" || st.influence === "Champion") }))
    .filter(a => a.keyStakeholders.length > 0), [])

  // ---- Accounts with parent/child hierarchy ----
  const hierarchyAccounts = React.useMemo(() => CUSTOMER_ACCOUNTS.filter(a => a.parentCompany || (a.childCompanies && a.childCompanies.length)), [])

  // ---- Accounts with competitors ----
  const competitorAccounts = React.useMemo(() => CUSTOMER_ACCOUNTS.filter(a => a.competitors.length > 0), [])

  return (
    <div className="space-y-5">
      {/* StatCards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="Avg Relationship Score" value={`${avgRel}/100`} icon={HeartHandshake} change={2.1} changeLabel="vs last quarter" gradient="brand" delay={0} />
        <StatCard title="Strong Relationships" value={strong} icon={Users} gradient="teal" subtitle="Score 75+" delay={0.05} />
        <StatCard title="Weak Relationships" value={weak} icon={AlertTriangle} gradient="rose" subtitle="Score <50" delay={0.1} />
        <StatCard title="Decision Makers Mapped" value={decisionMakersMapped} icon={Crown} gradient="amber" subtitle="Across all accounts" delay={0.15} />
      </div>

      {/* Relationship strength table + Decision Maker mapping */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Relationship Strength Score</CardTitle>
            <CardDescription className="text-xs">All accounts with stakeholder &amp; DM counts</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="max-h-[420px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="min-w-[160px]">Customer</TableHead>
                    <TableHead className="min-w-[160px]">Relationship</TableHead>
                    <TableHead className="text-right">Stakeholders</TableHead>
                    <TableHead className="text-right">DMs</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedRel.map(a => {
                    const dmCount = a.stakeholders.filter(s => s.influence === "Decision Maker").length
                    return (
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
                            <Progress value={a.relationshipScore} className={cn("h-1.5 w-24", healthProgressClass(a.relationshipScore))} />
                            <span className="text-[10px] font-semibold tabular-nums w-6">{a.relationshipScore}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right"><span className="text-xs font-semibold tabular-nums">{a.stakeholders.length}</span></TableCell>
                        <TableCell className="text-right"><span className="text-xs font-semibold tabular-nums">{dmCount}</span></TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Decision Maker Mapping — top accounts */}
        <Card>
          <CardHeader className="pb-2 flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">Decision Maker Mapping</CardTitle>
              <CardDescription className="text-xs">Top accounts by relationship strength</CardDescription>
            </div>
            <Crown className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[420px] px-3">
              <div className="space-y-3 py-3">
                {topAccounts.map(a => (
                  <div key={a.id} className="rounded-xl border border-border/50 bg-muted/20 p-3">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <Avatar name={a.name} className="h-6 w-6 text-[10px]" />
                        <p className="text-sm font-semibold truncate">{a.name}</p>
                      </div>
                      <StatusBadge tone={segmentTone(a.segment)} size="sm">{a.segment}</StatusBadge>
                    </div>
                    <div className="space-y-1.5">
                      {a.stakeholders.map(st => {
                        const Icon = INFLUENCE_ICON_MAP[st.influence]
                        return (
                          <div key={st.id} className="flex items-center gap-2 rounded-lg bg-background/60 px-2 py-1.5">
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
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      {/* Stakeholder Hierarchy (tree) + Buying Committee */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-2 flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">Stakeholder Hierarchy</CardTitle>
              <CardDescription className="text-xs">Org-chart view for top accounts</CardDescription>
            </div>
            <GitBranch className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            {loading ? <ChartSkeleton height={280} /> : (
              <div className="space-y-4">
                {topAccounts.map(a => {
                  const dm = a.stakeholders.find(s => s.influence === "Decision Maker") || a.stakeholders[0]
                  const others = a.stakeholders.filter(s => s.id !== dm.id)
                  return (
                    <div key={a.id} className="rounded-xl border border-border/50 p-3">
                      {/* Account root */}
                      <div className="flex items-center gap-2 mb-2">
                        <Avatar name={a.name} className="h-7 w-7 text-[10px]" />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold truncate">{a.name}</p>
                          <p className="text-[10px] text-muted-foreground">{a.stakeholders.length} stakeholders</p>
                        </div>
                      </div>
                      {/* DM (top of tree) */}
                      {dm && (
                        <div className="ml-3 border-l-2 border-primary/30 pl-3 pb-1">
                          <div className="flex items-center gap-2 rounded-lg bg-primary/5 px-2 py-1.5 mb-1">
                            <Avatar name={dm.name} className="h-6 w-6 text-[9px]" />
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-medium truncate">{dm.name}</p>
                              <p className="text-[10px] text-muted-foreground truncate">{dm.role}</p>
                            </div>
                            <StatusBadge tone={influenceTone(dm.influence)} size="sm">{dm.influence}</StatusBadge>
                          </div>
                          {/* Others */}
                          <div className="ml-3 border-l-2 border-border/40 pl-3 space-y-1">
                            {others.map(st => (
                              <div key={st.id} className="flex items-center gap-2 rounded-lg bg-muted/30 px-2 py-1">
                                <Avatar name={st.name} className="h-5 w-5 text-[8px]" />
                                <p className="text-[11px] font-medium truncate flex-1">{st.name}</p>
                                <span className="text-[9px] text-muted-foreground truncate">{st.role}</span>
                                <StatusBadge tone={influenceTone(st.influence)} size="sm">{st.influence}</StatusBadge>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Buying Committee Management */}
        <Card>
          <CardHeader className="pb-2 flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">Buying Committee</CardTitle>
              <CardDescription className="text-xs">Decision makers + champions per account</CardDescription>
            </div>
            <Users className="h-4 w-4 text-violet-500" />
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[280px] px-3">
              <div className="space-y-2 py-3">
                {buyingCommitteeAccounts.map(a => (
                  <div key={a.id} className="rounded-xl border border-border/50 bg-muted/20 p-2.5">
                    <div className="flex items-center justify-between mb-1.5">
                      <p className="text-xs font-semibold truncate">{a.name}</p>
                      <span className="text-[10px] text-muted-foreground tabular-nums">{a.keyStakeholders.length} key</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {a.keyStakeholders.map(st => {
                        const Icon = INFLUENCE_ICON_MAP[st.influence]
                        return (
                          <span key={st.id} className={cn(
                            "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-medium",
                            st.influence === "Decision Maker" ? "bg-primary/10 text-primary"
                            : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
                          )}>
                            <Icon className="h-2.5 w-2.5" /> {st.name}
                            <span className="opacity-60">·</span>
                            <span className="opacity-70 tabular-nums">{st.engagement}</span>
                          </span>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      {/* Competitor Tracking + Account Hierarchy */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Competitor Tracking */}
        <Card>
          <CardHeader className="pb-2 flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">Competitor Tracking</CardTitle>
              <CardDescription className="text-xs">Accounts with active competitive threats</CardDescription>
            </div>
            <Swords className="h-4 w-4 text-rose-500" />
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="max-h-[320px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="min-w-[160px]">Customer</TableHead>
                    <TableHead>Competitors</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {competitorAccounts.map(a => (
                    <TableRow key={a.id} className="hover:bg-muted/40">
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Avatar name={a.name} className="h-7 w-7 text-[10px]" />
                          <p className="text-xs font-semibold truncate">{a.name}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {a.competitors.map(c => (
                            <span key={c} className="inline-flex items-center gap-1 rounded-md bg-rose-500/10 px-1.5 py-0.5 text-[10px] font-medium text-rose-700 dark:text-rose-300">
                              <Trophy className="h-2.5 w-2.5" /> {c}
                            </span>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>
                        <StatusBadge tone={a.renewalRisk === "Critical" || a.renewalRisk === "High" ? "danger" : "warning"} size="sm" dot>
                          {a.renewalRisk === "Critical" || a.renewalRisk === "High" ? "At Risk" : "Monitoring"}
                        </StatusBadge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Account Hierarchy (parent/child) */}
        <Card>
          <CardHeader className="pb-2 flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">Account Hierarchy</CardTitle>
              <CardDescription className="text-xs">Parent / child company relationships</CardDescription>
            </div>
            <Network className="h-4 w-4 text-teal-500" />
          </CardHeader>
          <CardContent>
            {loading ? <ChartSkeleton height={260} /> : (
              <div className="space-y-3">
                {hierarchyAccounts.map(a => (
                  <div key={a.id} className="rounded-xl border border-border/50 bg-muted/20 p-3">
                    {/* Parent */}
                    {a.parentCompany ? (
                      <div className="flex items-center gap-2 mb-2">
                        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400">
                          <Building2 className="h-3.5 w-3.5" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[10px] text-muted-foreground">Parent</p>
                          <p className="text-xs font-semibold truncate">{a.parentCompany}</p>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 mb-2">
                        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/15 text-primary">
                          <Building2 className="h-3.5 w-3.5" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[10px] text-muted-foreground">Parent (this account)</p>
                          <p className="text-xs font-semibold truncate">{a.name}</p>
                        </div>
                        <StatusBadge tone="brand" size="sm">Parent</StatusBadge>
                      </div>
                    )}
                    {/* Children */}
                    {a.childCompanies && a.childCompanies.length > 0 && (
                      <div className="ml-3 border-l-2 border-primary/30 pl-3 space-y-1">
                        {a.childCompanies.map(c => (
                          <div key={c} className="flex items-center gap-2 rounded-lg bg-background/60 px-2 py-1.5">
                            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-teal-500/15 text-teal-600 dark:text-teal-400">
                              <Building2 className="h-3 w-3" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-[10px] text-muted-foreground">Subsidiary</p>
                              <p className="text-xs font-medium truncate">{c}</p>
                            </div>
                            <StatusBadge tone="info" size="sm">Child</StatusBadge>
                          </div>
                        ))}
                      </div>
                    )}
                    {/* Account footer */}
                    <div className="mt-2 flex items-center justify-between text-[10px] text-muted-foreground">
                      <span>MRR: <span className="font-semibold text-foreground">{a.mrr >= 100000 ? `₹${(a.mrr / 100000).toFixed(1)}L` : `₹${(a.mrr / 1000).toFixed(0)}K`}</span></span>
                      <span>Segment: <span className="font-medium">{a.segment}</span></span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
