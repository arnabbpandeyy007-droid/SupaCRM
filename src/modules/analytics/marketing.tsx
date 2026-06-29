"use client"

import * as React from "react"
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Line,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts"
import {
  MailOpen, MousePointerClick, Target, DollarSign, Globe,
  TrendingUp, ChevronRight, Megaphone, Activity,
} from "lucide-react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { StatCard } from "@/components/ui/stat-card"
import { StatusBadge } from "@/components/ui/status-badge"
import { Progress } from "@/components/ui/progress"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { getMarketingAnalytics } from "@/lib/bi-data"
import { formatCurrency, formatNumber } from "@/lib/format"
import { cn } from "@/lib/utils"
import {
  PIE_COLORS, CHART_COLORS, GRID_STROKE, AXIS_STROKE, TOOLTIP_STYLE,
  inrTickFormatter, compactTickFormatter, ChartCard,
} from "./shared"

export function MarketingAnalytics() {
  const m = getMarketingAnalytics()

  return (
    <div className="space-y-5">
      {/* 4 KPI cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="Email Open Rate" value={`${m.campaignPerformance[0].value}%`} icon={MailOpen} change={7.8} changeLabel="vs target 35%" gradient="brand" delay={0} />
        <StatCard title="Click Rate" value={`${m.campaignPerformance[1].value}%`} icon={MousePointerClick} change={2.4} changeLabel="vs target 10%" gradient="teal" delay={0.05} />
        <StatCard title="Conversion Rate" value={`${m.campaignPerformance[2].value}%`} icon={Target} change={1.2} changeLabel="vs target 3%" gradient="violet" delay={0.1} />
        <StatCard title="Cost Per Lead" value={formatCurrency(m.campaignPerformance[3].value, "INR", true)} icon={DollarSign} change={-16.7} changeLabel="vs target ₹1,500" gradient="amber" delay={0.15} />
      </div>

      {/* Campaign Performance gauge cards */}
      <ChartCard
        title="Campaign Performance"
        description="Live KPIs vs target"
        action={<Megaphone className="h-4 w-4 text-muted-foreground" />}
      >
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {m.campaignPerformance.map((c, i) => {
            const isCurrency = c.unit === "₹"
            const achieved = isCurrency ? c.value <= c.target : c.value >= c.target
            const pct = isCurrency ? Math.min(100, (c.target / c.value) * 100) : Math.min(100, (c.value / c.target) * 100)
            return (
              <motion.div
                key={c.name}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="rounded-xl border border-border/50 bg-muted/20 p-3"
              >
                <p className="text-[10px] uppercase tracking-wide text-muted-foreground truncate">{c.name}</p>
                <p className="text-lg font-bold tabular-nums leading-tight mt-0.5">
                  {isCurrency ? formatCurrency(c.value, "INR", true) : `${c.value}${c.unit}`}
                </p>
                <div className="mt-2 mb-1">
                  <Progress value={pct} className="h-1.5" />
                </div>
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-muted-foreground">Target: {isCurrency ? formatCurrency(c.target, "INR", true) : `${c.target}${c.unit}`}</span>
                  <StatusBadge tone={achieved ? "success" : "warning"} size="sm">
                    {achieved ? "On track" : "Below"}
                  </StatusBadge>
                </div>
              </motion.div>
            )
          })}
        </div>
      </ChartCard>

      {/* Channel Performance + Website Traffic */}
      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard
          title="Channel Performance"
          description="Impressions / clicks / leads / conversions"
          action={
            <div className="flex items-center gap-2 text-[10px] flex-wrap justify-end">
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: CHART_COLORS.emerald }} />Imp</span>
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: CHART_COLORS.amber }} />Clicks</span>
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: CHART_COLORS.violet }} />Leads</span>
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: CHART_COLORS.coral }} />Conv</span>
            </div>
          }
        >
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={m.channelPerformance} margin={{ top: 5, right: 5, left: -5, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
              <XAxis dataKey="channel" tick={{ fontSize: 10 }} stroke={AXIS_STROKE} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11 }} stroke={AXIS_STROKE} axisLine={false} tickLine={false} tickFormatter={compactTickFormatter} />
              <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v: number) => formatNumber(v)} />
              <Legend layout="horizontal" align="center" verticalAlign="bottom" iconType="circle" wrapperStyle={{ fontSize: 10 }} />
              <Bar dataKey="impressions" fill={CHART_COLORS.emerald} name="Impressions" radius={[3, 3, 0, 0]} maxBarSize={28} />
              <Bar dataKey="clicks" fill={CHART_COLORS.amber} name="Clicks" radius={[3, 3, 0, 0]} maxBarSize={28} />
              <Bar dataKey="leads" fill={CHART_COLORS.violet} name="Leads" radius={[3, 3, 0, 0]} maxBarSize={28} />
              <Bar dataKey="conversions" fill={CHART_COLORS.coral} name="Conversions" radius={[3, 3, 0, 0]} maxBarSize={28} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Website Traffic"
          description="Visitors vs pageviews (7 days)"
          action={
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: CHART_COLORS.emerald }} />Visitors</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: CHART_COLORS.violet }} />Pageviews</span>
            </div>
          }
        >
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={m.websiteTraffic} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
              <defs>
                <linearGradient id="visGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={CHART_COLORS.emerald} stopOpacity={0.4} />
                  <stop offset="95%" stopColor={CHART_COLORS.emerald} stopOpacity={0} />
                </linearGradient>
                <linearGradient id="pvGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={CHART_COLORS.violet} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={CHART_COLORS.violet} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 11 }} stroke={AXIS_STROKE} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11 }} stroke={AXIS_STROKE} axisLine={false} tickLine={false} tickFormatter={compactTickFormatter} />
              <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v: number) => formatNumber(v)} />
              <Area type="monotone" dataKey="pageviews" stroke={CHART_COLORS.violet} strokeWidth={2} fill="url(#pvGrad)" name="Pageviews" />
              <Area type="monotone" dataKey="visitors" stroke={CHART_COLORS.emerald} strokeWidth={2.5} fill="url(#visGrad)" name="Visitors" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Landing Page Performance table */}
      <Card>
        <CardHeader className="pb-2 flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base flex items-center gap-2"><Globe className="h-4 w-4 text-primary" /> Landing Page Performance</CardTitle>
            <CardDescription className="text-xs">Conversion rate by page</CardDescription>
          </div>
          <button className="text-xs text-primary hover:underline flex items-center gap-0.5">
            View all <ChevronRight className="h-3 w-3" />
          </button>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-4">Page</TableHead>
                <TableHead className="text-right">Visits</TableHead>
                <TableHead className="text-right">Conversions</TableHead>
                <TableHead className="text-right">Rate</TableHead>
                <TableHead className="pr-4 w-32">Funnel</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {m.landingPages.map((p) => (
                <TableRow key={p.page}>
                  <TableCell className="pl-4 font-medium">{p.page}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatNumber(p.visits)}</TableCell>
                  <TableCell className="text-right tabular-nums font-semibold">{p.conversions}</TableCell>
                  <TableCell className="text-right">
                    <StatusBadge tone={p.rate >= 4 ? "success" : p.rate >= 2.5 ? "brand" : "warning"} size="sm">
                      {p.rate}%
                    </StatusBadge>
                  </TableCell>
                  <TableCell className="pr-4">
                    <div className="flex items-center gap-2">
                      <Progress value={p.rate * 20} className="h-1.5" />
                      <span className="text-[10px] text-muted-foreground tabular-nums w-8 text-right">{(p.conversions / p.visits * 100).toFixed(1)}%</span>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
