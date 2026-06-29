"use client"

import * as React from "react"
import {
  Bar, BarChart, CartesianGrid, Cell, ComposedChart, Line, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis, Legend,
} from "recharts"
import {
  DollarSign, Receipt, TrendingUp, Clock, Wallet,
  ArrowUpRight, ArrowDownRight, ChevronRight,
} from "lucide-react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { StatCard } from "@/components/ui/stat-card"
import { StatusBadge } from "@/components/ui/status-badge"
import { Progress } from "@/components/ui/progress"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { getFinancialAnalytics, getExecutiveKPIs, getRevenueTrends } from "@/lib/bi-data"
import { formatCurrency } from "@/lib/format"
import { cn } from "@/lib/utils"
import {
  PIE_COLORS, CHART_COLORS, GRID_STROKE, AXIS_STROKE, TOOLTIP_STYLE,
  inrTickFormatter, inrTooltipFormatter, ChartCard,
} from "./shared"

export function FinancialDashboard() {
  const f = getFinancialAnalytics()
  const k = getExecutiveKPIs()
  const rev = getRevenueTrends()
  const totalExpenses = rev.monthly.reduce((s, x) => s + x.expense, 0)
  const netProfit = k.netProfit

  return (
    <div className="space-y-5">
      {/* 4 KPI cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="Total Revenue" value={formatCurrency(k.totalRevenue, "INR", true)} icon={DollarSign} change={k.salesGrowth} changeLabel="YoY growth" gradient="brand" delay={0} />
        <StatCard title="Total Expenses" value={formatCurrency(totalExpenses, "INR", true)} icon={Receipt} change={8.2} changeLabel="vs last year" gradient="amber" delay={0.05} />
        <StatCard title="Net Profit" value={formatCurrency(netProfit, "INR", true)} icon={TrendingUp} change={14.5} changeLabel="34.7% margin" gradient="teal" delay={0.1} />
        <StatCard title="Outstanding" value={formatCurrency(k.outstandingPayments, "INR", true)} icon={Clock} change={-6.8} changeLabel="23 invoices" gradient="rose" delay={0.15} />
      </div>

      {/* Cash Flow ComposedChart */}
      <ChartCard
        title="Cash Flow"
        description="Inflow / outflow / net (12 months)"
        action={
          <div className="flex items-center gap-3 text-xs">
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: CHART_COLORS.emerald }} />Inflow</span>
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: CHART_COLORS.coral }} />Outflow</span>
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: CHART_COLORS.violet }} />Net</span>
          </div>
        }
      >
        <ResponsiveContainer width="100%" height={300}>
          <ComposedChart data={f.cashFlow} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="netGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={CHART_COLORS.violet} stopOpacity={0.3} />
                <stop offset="95%" stopColor={CHART_COLORS.violet} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
            <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke={AXIS_STROKE} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11 }} stroke={AXIS_STROKE} axisLine={false} tickLine={false} tickFormatter={inrTickFormatter} />
            <Tooltip contentStyle={TOOLTIP_STYLE} formatter={inrTooltipFormatter} />
            <Legend layout="horizontal" align="center" verticalAlign="top" iconType="circle" wrapperStyle={{ fontSize: 10, marginBottom: 4 }} />
            <Bar dataKey="inflow" fill={CHART_COLORS.emerald} name="Inflow" radius={[4, 4, 0, 0]} maxBarSize={28} />
            <Bar dataKey="outflow" fill={CHART_COLORS.coral} name="Outflow" radius={[4, 4, 0, 0]} maxBarSize={28} />
            <Line type="monotone" dataKey="net" stroke={CHART_COLORS.violet} strokeWidth={3} dot={{ r: 3, fill: CHART_COLORS.violet }} name="Net" />
          </ComposedChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* Payment Methods + Outstanding by Aging */}
      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="Payment Methods" description="Revenue split by method">
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={f.paymentMethods} dataKey="value" nameKey="method" cx="50%" cy="50%" innerRadius={50} outerRadius={78} paddingAngle={3} stroke="none">
                {f.paymentMethods.map((d, i) => <Cell key={i} fill={d.color || PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v: number, _n, p) => [`${v}% · ${formatCurrency(p.payload.amount, "INR", true)}`, p.payload.method]} />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-2 grid grid-cols-2 gap-x-2 gap-y-1">
            {f.paymentMethods.map((m, i) => (
              <div key={m.method} className="flex items-center gap-1.5 text-[10px]">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: m.color || PIE_COLORS[i % PIE_COLORS.length] }} />
                <span className="text-muted-foreground truncate">{m.method}</span>
                <span className="ml-auto font-medium tabular-nums">{m.value}%</span>
              </div>
            ))}
          </div>
        </ChartCard>

        <Card>
          <CardHeader className="pb-2 flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base flex items-center gap-2"><Wallet className="h-4 w-4 text-primary" /> Outstanding by Aging</CardTitle>
              <CardDescription className="text-xs">Receivables by bucket</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={f.outstanding} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
                <XAxis dataKey="range" tick={{ fontSize: 10 }} stroke={AXIS_STROKE} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11 }} stroke={AXIS_STROKE} axisLine={false} tickLine={false} tickFormatter={inrTickFormatter} />
                <Tooltip contentStyle={TOOLTIP_STYLE} formatter={inrTooltipFormatter} />
                <Bar dataKey="amount" radius={[6, 6, 0, 0]} maxBarSize={56}>
                  {f.outstanding.map((o, i) => (
                    <Cell key={i} fill={i === 0 ? CHART_COLORS.emerald : i === 1 ? CHART_COLORS.amber : i === 2 ? CHART_COLORS.violet : CHART_COLORS.coral} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <div className="mt-3 pt-3 border-t space-y-1.5">
              {f.outstanding.map((o, i) => (
                <div key={o.range} className="flex items-center gap-2 text-xs">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: i === 0 ? CHART_COLORS.emerald : i === 1 ? CHART_COLORS.amber : i === 2 ? CHART_COLORS.violet : CHART_COLORS.coral }} />
                  <span className="text-muted-foreground">{o.range}</span>
                  <span className="ml-auto text-muted-foreground tabular-nums">{o.count} invoices</span>
                  <span className="font-semibold tabular-nums w-20 text-right">{formatCurrency(o.amount, "INR", true)}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Financial health summary tiles */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <SummaryTile label="Gross Margin" value="61.1%" tone="success" sub="profit / revenue" icon={ArrowUpRight} />
        <SummaryTile label="Net Margin" value="34.7%" tone="success" sub="after all costs" icon={ArrowUpRight} />
        <SummaryTile label="Operating Exp." value={formatCurrency(totalExpenses, "INR", true)} tone="warning" sub="annualized" icon={ArrowDownRight} />
        <SummaryTile label="Cash on Hand" value={formatCurrency(18500000, "INR", true)} tone="brand" sub="liquid reserves" icon={Wallet} />
      </div>
    </div>
  )
}

function SummaryTile({ label, value, tone, sub, icon: Icon }: { label: string; value: string; tone: "success" | "warning" | "danger" | "brand"; sub: string; icon: typeof ArrowUpRight }) {
  const toneMap: Record<string, string> = {
    success: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    warning: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    danger: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
    brand: "bg-primary/10 text-primary",
  }
  return (
    <div className={cn("rounded-xl border border-border/40 p-3 flex items-start justify-between", toneMap[tone])}>
      <div>
        <p className="text-[10px] uppercase tracking-wide opacity-80">{label}</p>
        <p className="text-lg font-bold tabular-nums leading-tight mt-0.5">{value}</p>
        <p className="text-[10px] opacity-70 mt-0.5">{sub}</p>
      </div>
      <Icon className="h-4 w-4 opacity-60 mt-1" />
    </div>
  )
}
