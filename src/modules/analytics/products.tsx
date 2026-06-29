"use client"

import * as React from "react"
import {
  Bar, BarChart, CartesianGrid, Cell, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts"
import {
  Package, DollarSign, Percent, Layers, Crown, TrendingUp,
  ChevronRight, Sparkles,
} from "lucide-react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { StatCard } from "@/components/ui/stat-card"
import { StatusBadge } from "@/components/ui/status-badge"
import { Progress } from "@/components/ui/progress"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { getProductAnalytics } from "@/lib/bi-data"
import { formatCurrency, formatNumber } from "@/lib/format"
import { cn } from "@/lib/utils"
import {
  PIE_COLORS, CHART_COLORS, GRID_STROKE, AXIS_STROKE, TOOLTIP_STYLE,
  inrTickFormatter, inrTooltipFormatter, ChartCard,
} from "./shared"

export function ProductAnalytics() {
  const p = getProductAnalytics()
  const totalRevenue = p.bestSellers.reduce((s, x) => s + x.revenue, 0)
  const avgMargin = Math.round(p.bestSellers.reduce((s, x) => s + x.margin, 0) / p.bestSellers.length)
  const topProduct = p.bestSellers[0]

  return (
    <div className="space-y-5">
      {/* 4 KPI cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="Top Product" value={topProduct.name.split(" ")[0]} icon={Crown} subtitle="Enterprise CRM" gradient="amber" delay={0} />
        <StatCard title="Total Revenue" value={formatCurrency(totalRevenue, "INR", true)} icon={DollarSign} change={14.2} changeLabel="vs last quarter" gradient="brand" delay={0.05} />
        <StatCard title="Avg Margin" value={`${avgMargin}%`} icon={Percent} change={3.5} changeLabel="across products" gradient="violet" delay={0.1} />
        <StatCard title="Cross-sell Opps" value="8" icon={Layers} subtitle="₹45L potential" gradient="teal" delay={0.15} />
      </div>

      {/* Best Selling Products table + Revenue by Category */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2 flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base flex items-center gap-2"><Package className="h-4 w-4 text-primary" /> Best Selling Products</CardTitle>
              <CardDescription className="text-xs">Units, revenue & margin</CardDescription>
            </div>
            <button className="text-xs text-primary hover:underline flex items-center gap-0.5">
              View all <ChevronRight className="h-3 w-3" />
            </button>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-4">Product</TableHead>
                  <TableHead className="text-right">Units</TableHead>
                  <TableHead className="text-right">Revenue</TableHead>
                  <TableHead className="pr-4">Margin</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {p.bestSellers.map((b, i) => (
                  <TableRow key={b.name}>
                    <TableCell className="pl-4">
                      <div className="flex items-center gap-2.5">
                        <span className={cn(
                          "flex h-6 w-6 items-center justify-center rounded-md text-[10px] font-bold shrink-0",
                          i === 0 ? "bg-amber-500/20 text-amber-600 dark:text-amber-400" : "bg-muted text-muted-foreground"
                        )}>
                          {i + 1}
                        </span>
                        <span className="font-medium">{b.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{formatNumber(b.units)}</TableCell>
                    <TableCell className="text-right font-semibold tabular-nums">{formatCurrency(b.revenue, "INR", true)}</TableCell>
                    <TableCell className="pr-4">
                      <div className="flex items-center gap-2">
                        <div className="w-16">
                          <Progress value={b.margin} className="h-1.5" />
                        </div>
                        <StatusBadge tone={b.margin >= 75 ? "success" : b.margin >= 65 ? "brand" : "info"} size="sm">
                          {b.margin}%
                        </StatusBadge>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <ChartCard title="Revenue by Category" description="Product category split">
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={p.categoryRevenue} dataKey="revenue" nameKey="category" cx="50%" cy="50%" innerRadius={48} outerRadius={72} paddingAngle={3} stroke="none">
                {p.categoryRevenue.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={TOOLTIP_STYLE} formatter={inrTooltipFormatter} />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-2 space-y-1">
            {p.categoryRevenue.map((c, i) => (
              <div key={c.category} className="flex items-center gap-2 text-xs">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                <span className="text-muted-foreground">{c.category}</span>
                <span className="ml-auto font-medium tabular-nums">{formatCurrency(c.revenue, "INR", true)}</span>
              </div>
            ))}
          </div>
        </ChartCard>
      </div>

      {/* Product Profitability */}
      <ChartCard
        title="Product Profitability"
        description="Margin % by product"
        action={
          <div className="flex items-center gap-2 text-xs">
            <TrendingUp className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">Avg {avgMargin}%</span>
          </div>
        }
      >
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={p.bestSellers} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
            <XAxis dataKey="name" tick={{ fontSize: 9 }} stroke={AXIS_STROKE} axisLine={false} tickLine={false} interval={0} angle={-15} textAnchor="end" height={60} />
            <YAxis tick={{ fontSize: 11 }} stroke={AXIS_STROKE} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
            <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v: number) => [`${v}%`, "Margin"]} />
            <Bar dataKey="margin" radius={[6, 6, 0, 0]} maxBarSize={56}>
              {p.bestSellers.map((b, i) => (
                <Cell key={i} fill={b.margin >= 75 ? CHART_COLORS.emerald : b.margin >= 65 ? CHART_COLORS.teal : CHART_COLORS.amber} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* Cross-sell Opportunity card */}
      <Card className="relative overflow-hidden border-primary/30">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-amber-500/5 to-transparent" />
        <CardHeader className="relative pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg gradient-brand"><Sparkles className="h-4 w-4 text-white" /></div>
            Cross-sell Opportunities
            <StatusBadge tone="brand" size="sm">AI Recommended</StatusBadge>
          </CardTitle>
          <CardDescription className="text-xs">Accounts ready for add-on purchase</CardDescription>
        </CardHeader>
        <CardContent className="relative">
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
            {[
              { account: "Nexus Technologies", product: "AI Insights Add-on", potential: 850000, confidence: 88 },
              { account: "Apex Industries", product: "Premium Support", potential: 620000, confidence: 82 },
              { account: "Vertex Solutions", product: "Marketplace Premium", potential: 540000, confidence: 79 },
              { account: "Quantum Labs", product: "AI Insights Add-on", potential: 480000, confidence: 76 },
            ].map((o, i) => (
              <motion.div
                key={o.account}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="rounded-xl border border-border/60 bg-background/60 backdrop-blur-sm p-3 hover:border-primary/40 transition-colors"
              >
                <p className="text-xs font-semibold truncate">{o.account}</p>
                <p className="text-[11px] text-muted-foreground mb-2">→ {o.product}</p>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">{formatCurrency(o.potential, "INR", true)}</span>
                  <StatusBadge tone="success" size="sm">{o.confidence}%</StatusBadge>
                </div>
                <Progress value={o.confidence} className="h-1" />
              </motion.div>
            ))}
          </div>
          <div className="mt-3 pt-3 border-t flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Total potential: <span className="font-semibold text-emerald-600 dark:text-emerald-400">{formatCurrency(2490000, "INR", true)}</span></span>
            <button className="text-primary font-medium hover:underline flex items-center gap-1">
              Generate outreach plan <ChevronRight className="h-3 w-3" />
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
