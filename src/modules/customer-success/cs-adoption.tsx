"use client"

import * as React from "react"
import { motion } from "framer-motion"
import {
  Bar, BarChart, CartesianGrid, Cell, PolarAngleAxis, RadialBar,
  RadialBarChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts"
import {
  Activity, TrendingUp, AlertTriangle, Gauge, ChevronRight, Sparkles,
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
import { CUSTOMER_ACCOUNTS, getCSCharts } from "@/lib/cs-data"
import { formatDate, formatRelative } from "@/lib/format"
import { cn } from "@/lib/utils"
import {
  ScorePill, Avatar, healthProgressClass, CHART_TOOLTIP_STYLE,
  AXIS_STROKE, GRID_STROKE, ChartSkeleton,
} from "./cs-shared"

export function CSAdoption() {
  const [loading, setLoading] = React.useState(true)
  React.useEffect(() => {
    const t = setTimeout(() => setLoading(false), 300)
    return () => clearTimeout(t)
  }, [])

  const charts = getCSCharts()

  // ---- KPIs ----
  const avgAdoption = Math.round(CUSTOMER_ACCOUNTS.reduce((s, a) => s + a.adoptionScore, 0) / CUSTOMER_ACCOUNTS.length)
  const highAdoption = CUSTOMER_ACCOUNTS.filter(a => a.adoptionScore > 75).length
  const lowAdoption = CUSTOMER_ACCOUNTS.filter(a => a.adoptionScore < 40).length
  const avgFeatureAdoption = Math.round(charts.featureAdoption.reduce((s, f) => s + f.adoption, 0) / charts.featureAdoption.length)

  // ---- Sort adoption table desc ----
  const sortedAdoption = React.useMemo(() =>
    [...CUSTOMER_ACCOUNTS].sort((a, b) => b.adoptionScore - a.adoptionScore), [])

  // ---- Aggregate product usage across all accounts ----
  const usageAgg = React.useMemo(() => {
    const map = new Map<string, { feature: string; totalAdoption: number; count: number; activeUsers: number; lastUsed: string }>()
    for (const a of CUSTOMER_ACCOUNTS) {
      for (const m of a.usageMetrics) {
        const cur = map.get(m.feature) || { feature: m.feature, totalAdoption: 0, count: 0, activeUsers: 0, lastUsed: "" }
        cur.totalAdoption += m.adoption
        cur.count += 1
        cur.activeUsers += 1 // each account with this feature = 1 active user
        if (!cur.lastUsed || m.lastUsed > cur.lastUsed) cur.lastUsed = m.lastUsed
        map.set(m.feature, cur)
      }
    }
    return Array.from(map.values())
      .map(u => ({
        feature: u.feature,
        adoption: Math.round(u.totalAdoption / u.count),
        activeUsers: u.activeUsers,
        lastUsed: u.lastUsed,
      }))
      .sort((a, b) => b.adoption - a.adoption)
  }, [])

  // ---- Maturity gauge data (top 6 accounts) ----
  const maturityData = React.useMemo(() =>
    [...CUSTOMER_ACCOUNTS]
      .sort((a, b) => b.maturityScore - a.maturityScore)
      .slice(0, 6)
      .map(a => ({ name: a.name, score: a.maturityScore, fill: a.maturityScore >= 75 ? "oklch(0.62 0.15 162)" : a.maturityScore >= 50 ? "oklch(0.75 0.16 80)" : "oklch(0.72 0.21 350)" })), [])

  return (
    <div className="space-y-5">
      {/* StatCards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="Avg Adoption Score" value={`${avgAdoption}/100`} icon={Activity} change={4.6} changeLabel="vs last month" gradient="brand" delay={0} />
        <StatCard title="High Adoption (>75%)" value={highAdoption} icon={TrendingUp} gradient="teal" subtitle="Power users" delay={0.05} />
        <StatCard title="Low Adoption (<40%)" value={lowAdoption} icon={AlertTriangle} gradient="rose" subtitle="Need enablement" delay={0.1} />
        <StatCard title="Feature Adoption Rate" value={`${avgFeatureAdoption}%`} icon={Gauge} change={3.1} changeLabel="across 8 features" gradient="amber" delay={0.15} />
      </div>

      {/* Adoption table + Maturity gauge */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2 flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">Customer Adoption Score</CardTitle>
              <CardDescription className="text-xs">Adoption + maturity + active feature count</CardDescription>
            </div>
            <Badge className="bg-primary/10 text-primary border-0 text-[10px] gap-1">
              <Activity className="h-3 w-3" /> {CUSTOMER_ACCOUNTS.length} accounts
            </Badge>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="max-h-[400px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="min-w-[180px]">Customer</TableHead>
                    <TableHead className="min-w-[200px]">Adoption</TableHead>
                    <TableHead>Maturity</TableHead>
                    <TableHead className="text-right">Features Used</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedAdoption.map(a => (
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
                          <Progress value={a.adoptionScore} className={cn("h-1.5 w-32", healthProgressClass(a.adoptionScore))} />
                          <span className="text-[10px] font-semibold tabular-nums w-7">{a.adoptionScore}</span>
                        </div>
                      </TableCell>
                      <TableCell><ScorePill value={a.maturityScore} /></TableCell>
                      <TableCell className="text-right">
                        <span className="text-xs font-semibold tabular-nums">{a.usageMetrics.length}</span>
                        <span className="text-[10px] text-muted-foreground"> / 10</span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Maturity gauge */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Customer Maturity Score</CardTitle>
            <CardDescription className="text-xs">Top 6 accounts by maturity</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? <ChartSkeleton height={240} /> : (
              <ResponsiveContainer width="100%" height={240}>
                <RadialBarChart innerRadius="30%" outerRadius="100%" data={maturityData} startAngle={90} endAngle={-270}>
                  <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
                  <RadialBar background dataKey="score" cornerRadius={6} />
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                </RadialBarChart>
              </ResponsiveContainer>
            )}
            <div className="mt-2 space-y-1">
              {maturityData.map(m => (
                <div key={m.name} className="flex items-center gap-2 text-[11px]">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: m.fill }} />
                  <span className="text-muted-foreground truncate flex-1">{m.name}</span>
                  <span className="font-semibold tabular-nums">{m.score}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Feature adoption analytics */}
      <Card>
        <CardHeader className="pb-2 flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base">Feature Adoption Analytics</CardTitle>
            <CardDescription className="text-xs">Adoption % across the customer base</CardDescription>
          </div>
          <Button size="sm" variant="outline" className="h-7 text-xs gap-1.5">
            <Sparkles className="h-3.5 w-3.5" /> Boost Adoption
          </Button>
        </CardHeader>
        <CardContent>
          {loading ? <ChartSkeleton height={260} /> : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={charts.featureAdoption} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
                <XAxis dataKey="feature" tick={{ fontSize: 10 }} stroke={AXIS_STROKE} axisLine={false} tickLine={false} interval={0} angle={-15} textAnchor="end" height={50} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} stroke={AXIS_STROKE} axisLine={false} tickLine={false} unit="%" />
                <Tooltip contentStyle={CHART_TOOLTIP_STYLE} formatter={(v: number) => `${v}%`} />
                <Bar dataKey="adoption" radius={[4, 4, 0, 0]} barSize={36}>
                  {charts.featureAdoption.map((d, i) => {
                    const color = d.adoption >= 75 ? "oklch(0.62 0.15 162)" : d.adoption >= 50 ? "oklch(0.75 0.16 80)" : "oklch(0.72 0.21 350)"
                    return <Cell key={i} fill={color} />
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      {/* Product usage tracking */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Product Usage Tracking</CardTitle>
          <CardDescription className="text-xs">Aggregated across all accounts · last-used timestamps</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <ScrollArea className="max-h-[420px]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[180px]">Feature</TableHead>
                  <TableHead>Adoption</TableHead>
                  <TableHead className="text-right">Active Accounts</TableHead>
                  <TableHead>Last Used</TableHead>
                  <TableHead className="text-right">Engagement</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {usageAgg.map(u => (
                  <TableRow key={u.feature} className="hover:bg-muted/40">
                    <TableCell>
                      <p className="text-xs font-semibold">{u.feature}</p>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Progress value={u.adoption} className={cn("h-1.5 w-28", healthProgressClass(u.adoption))} />
                        <span className="text-[10px] font-semibold tabular-nums w-7">{u.adoption}%</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <span className="text-xs font-semibold tabular-nums">{u.activeUsers}</span>
                      <span className="text-[10px] text-muted-foreground"> / {CUSTOMER_ACCOUNTS.length}</span>
                    </TableCell>
                    <TableCell>
                      <p className="text-xs">{formatDate(u.lastUsed, "MMM d, yyyy")}</p>
                      <p className="text-[10px] text-muted-foreground">{formatRelative(u.lastUsed)}</p>
                    </TableCell>
                    <TableCell className="text-right">
                      <ScorePill value={u.adoption} />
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
