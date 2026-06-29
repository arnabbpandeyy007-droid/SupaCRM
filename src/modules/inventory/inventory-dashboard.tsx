"use client"

import * as React from "react"
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, ComposedChart } from "recharts"
import {
  Package, DollarSign, TrendingUp, AlertTriangle, Boxes, Warehouse as WHIcon,
  Truck, XCircle, Clock, Activity, ShieldCheck, Brain, ChevronRight, ArrowUpRight,
} from "lucide-react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { StatCard } from "@/components/ui/stat-card"
import { StatusBadge } from "@/components/ui/status-badge"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { ScrollArea } from "@/components/ui/scroll-area"
import { getInventoryKPIs, getInventoryCharts, getInventoryAIInsights, PRODUCTS, WAREHOUSES, STOCK_MOVEMENTS } from "@/lib/inventory-data"
import { formatCurrency, formatNumber, formatRelative } from "@/lib/format"
import { cn } from "@/lib/utils"

const PIE_COLORS = ["oklch(0.62 0.15 162)", "oklch(0.75 0.16 80)", "oklch(0.6 0.18 300)", "oklch(0.65 0.2 30)", "oklch(0.6 0.13 230)", "oklch(0.7 0.17 195)", "oklch(0.72 0.21 350)", "oklch(0.68 0.14 145)"]

const aiIconMap: Record<string, typeof AlertTriangle> = { AlertTriangle, XCircle, Clock, TrendingUp, Users: TrendingUp, DollarSign, Building2: WHIcon, ShieldAlert: AlertTriangle, Brain }
const aiToneMap: Record<string, string> = {
  danger: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
  success: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  warning: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
  info: "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20",
  brand: "bg-primary/10 text-primary border-primary/20",
}

export function InventoryDashboard() {
  const kpis = getInventoryKPIs()
  const charts = getInventoryCharts()
  const insights = getInventoryAIInsights()

  return (
    <div className="space-y-5">
      {/* Hero banner */}
      <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4 }}
        className="relative overflow-hidden rounded-2xl gradient-brand p-5 text-white shadow-brand">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.25),transparent_55%)]" />
        <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-amber-400/20 blur-2xl" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-white/80">Supply Chain Command Center</span>
            <h2 className="text-xl sm:text-2xl font-bold">Inventory Overview</h2>
            <p className="text-sm text-white/80 max-w-lg">
              <span className="font-semibold text-white">{formatCurrency(kpis.inventoryValue, "INR", true)}</span> inventory value ·
              <span className="font-semibold text-white"> {kpis.totalProducts} products</span> ·
              <span className="font-semibold text-white"> {kpis.totalWarehouses} warehouses</span> ·
              <span className="font-semibold text-white"> {kpis.inventoryAccuracy}% accuracy</span>
            </p>
          </div>
          <div className="flex gap-2">
            <div className="rounded-xl bg-white/15 px-4 py-2 backdrop-blur-sm">
              <p className="text-[10px] uppercase tracking-wide text-white/70">Turnover</p>
              <p className="text-2xl font-bold">{kpis.inventoryTurnover}x</p>
            </div>
            <div className="rounded-xl bg-white/15 px-4 py-2 backdrop-blur-sm">
              <p className="text-[10px] uppercase tracking-wide text-white/70">DIO</p>
              <p className="text-2xl font-bold">{kpis.dio}<span className="text-sm text-white/70">d</span></p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* KPI Row 1 — Value & Stock */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="Inventory Value" value={formatCurrency(kpis.inventoryValue, "INR", true)} icon={DollarSign} change={12.5} changeLabel="vs last month" gradient="brand" delay={0} />
        <StatCard title="Inventory Cost" value={formatCurrency(kpis.inventoryCost, "INR", true)} icon={Package} gradient="amber" subtitle="At purchase cost" delay={0.05} />
        <StatCard title="Inventory Profit" value={formatCurrency(kpis.inventoryProfit, "INR", true)} icon={TrendingUp} change={8.2} changeLabel="potential margin" gradient="violet" delay={0.1} />
        <StatCard title="Available Stock" value={formatNumber(kpis.totalStock)} icon={Boxes} gradient="teal" subtitle={`${kpis.reservedStock} reserved`} delay={0.15} />
      </div>

      {/* KPI Row 2 — Alerts */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="In Transit" value={formatNumber(kpis.inTransit)} icon={Truck} gradient="info" subtitle="Incoming stock" delay={0.2} />
        <StatCard title="Low Stock" value={kpis.lowStock} icon={AlertTriangle} gradient="amber" subtitle="Below reorder level" delay={0.25} />
        <StatCard title="Out of Stock" value={kpis.outOfStock} icon={XCircle} gradient="rose" subtitle="Zero stock" delay={0.3} />
        <StatCard title="Damaged Stock" value={kpis.damaged} icon={AlertTriangle} gradient="rose" subtitle="Needs disposal" delay={0.35} />
      </div>

      {/* KPI Row 3 — Operations */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="Today's Orders" value={kpis.todaysOrders} icon={Package} gradient="brand" subtitle="Sales orders" delay={0.4} />
        <StatCard title="Today's Deliveries" value={kpis.todaysDeliveries} icon={Truck} gradient="teal" subtitle="Shipments out" delay={0.45} />
        <StatCard title="Pending POs" value={kpis.pendingPOs} icon={Clock} gradient="amber" subtitle="Awaiting approval" delay={0.5} />
        <StatCard title="Warehouse Cap." value={`${kpis.warehouseUtilization}%`} icon={WHIcon} gradient="violet" subtitle={`${kpis.totalWarehouses} warehouses`} delay={0.55} />
      </div>

      {/* Charts row 1 */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Inventory value trend */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2 flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">Inventory Value Trend</CardTitle>
              <CardDescription className="text-xs">12-month value vs cost</CardDescription>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-primary" />Value</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-amber-400" />Cost</span>
            </div>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <ComposedChart data={charts.valueTrend} margin={{ top: 5, right: 5, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="invValGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="oklch(0.62 0.15 162)" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="oklch(0.62 0.15 162)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0 0 / 0.5)" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} tickFormatter={(v) => v >= 10000000 ? `₹${(v / 10000000).toFixed(0)}Cr` : `₹${(v / 100000).toFixed(0)}L`} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.9 0 0)", fontSize: 12 }} formatter={(v: number) => formatCurrency(v, "INR", true)} />
                <Area type="monotone" dataKey="value" stroke="oklch(0.62 0.15 162)" strokeWidth={2.5} fill="url(#invValGrad)" name="Inventory Value" />
                <Line type="monotone" dataKey="cost" stroke="oklch(0.75 0.16 80)" strokeWidth={2} dot={false} name="Cost" />
              </ComposedChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* ABC Analysis */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">ABC Analysis</CardTitle>
            <CardDescription className="text-xs">Value-based classification</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={charts.abcAnalysis} dataKey="value" nameKey="class" cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} stroke="none">
                  {charts.abcAnalysis.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.9 0 0)", fontSize: 12 }} formatter={(v: number) => formatCurrency(v, "INR", true)} />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-2 space-y-1">
              {charts.abcAnalysis.map((a, i) => (
                <div key={a.class} className="flex items-center gap-2 text-xs">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: PIE_COLORS[i] }} />
                  <span className="text-muted-foreground">Class {a.class}</span>
                  <span className="ml-auto font-medium">{a.count} items</span>
                  <span className="text-muted-foreground tabular-nums w-16 text-right">{formatCurrency(a.value, "INR", true)}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts row 2 */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Stock movement trend */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Stock Movement</CardTitle>
            <CardDescription className="text-xs">Inbound vs outbound (7 days)</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={charts.movementTrend} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0 0 / 0.5)" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 10 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10 }} stroke="oklch(0.5 0 0)" axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.9 0 0)", fontSize: 12 }} />
                <Bar dataKey="inbound" stackId="a" fill="oklch(0.62 0.15 162)" name="Inbound" radius={[0, 0, 0, 0]} />
                <Bar dataKey="outbound" stackId="a" fill="oklch(0.75 0.16 80)" name="Outbound" />
                <Bar dataKey="transfer" stackId="a" fill="oklch(0.6 0.18 300)" name="Transfer" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Warehouse utilization */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Warehouse Utilization</CardTitle>
            <CardDescription className="text-xs">Capacity by location</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2.5">
              {WAREHOUSES.map(w => (
                <div key={w.id}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className={cn("h-2 w-2 rounded-full", w.status === "Active" ? "bg-emerald-500" : "bg-amber-500")} />
                      <span className="text-xs font-medium truncate">{w.code}</span>
                      <span className="text-[10px] text-muted-foreground truncate">{w.city}</span>
                    </div>
                    <span className="text-xs font-semibold tabular-nums">{Math.round((w.utilized / w.capacity) * 100)}%</span>
                  </div>
                  <Progress value={(w.utilized / w.capacity) * 100} className={cn("h-1.5", Math.round((w.utilized / w.capacity) * 100) > 80 && "[&>div]:bg-amber-500", Math.round((w.utilized / w.capacity) * 100) > 90 && "[&>div]:bg-rose-500")} />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Category distribution */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Category Distribution</CardTitle>
            <CardDescription className="text-xs">Products by category</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={charts.categoryDist} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={2} stroke="none">
                  {charts.categoryDist.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid oklch(0.9 0 0)", fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-1 grid grid-cols-2 gap-1">
              {charts.categoryDist.slice(0, 6).map((c, i) => (
                <div key={c.name} className="flex items-center gap-1 text-[10px]">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                  <span className="text-muted-foreground truncate">{c.name}</span>
                  <span className="ml-auto font-medium">{c.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent movements + AI insights */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Recent stock movements */}
        <Card className="lg:col-span-1">
          <CardHeader className="pb-2 flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">Recent Movements</CardTitle>
              <CardDescription className="text-xs">Latest stock activity</CardDescription>
            </div>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[300px] px-4">
              <div className="space-y-1 py-1">
                {STOCK_MOVEMENTS.slice(0, 12).map(m => {
                  const tone = m.type === "Purchase" ? "success" : m.type === "Sale" ? "info" : m.type === "Damage" || m.type === "Loss" ? "danger" : m.type === "Transfer" ? "brand" : "neutral"
                  return (
                    <div key={m.id} className="flex items-start gap-2 py-2 border-b border-border/40 last:border-0">
                      <div className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-lg",
                        tone === "success" ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" :
                        tone === "info" ? "bg-sky-500/10 text-sky-600 dark:text-sky-400" :
                        tone === "danger" ? "bg-rose-500/10 text-rose-600 dark:text-rose-400" :
                        tone === "brand" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground")}>
                        {m.type === "Purchase" ? <Truck className="h-3.5 w-3.5" /> : m.type === "Sale" ? <Package className="h-3.5 w-3.5" /> : <ArrowUpRight className="h-3.5 w-3.5" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium truncate">{m.productName}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <StatusBadge tone={tone} size="sm">{m.type}</StatusBadge>
                          <span className="text-[10px] text-muted-foreground">{m.qty} units · {formatRelative(m.timestamp)}</span>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* FSN Analysis */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">FSN Analysis</CardTitle>
            <CardDescription className="text-xs">Fast / Slow / Non-moving</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {charts.fsnAnalysis.map(f => (
                <div key={f.class} className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg" style={{ backgroundColor: f.color + "20" }}>
                    <Package className="h-5 w-5" style={{ color: f.color }} />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-semibold">{f.class}</p>
                    <p className="text-[10px] text-muted-foreground">{f.count} products</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold tabular-nums">{f.count}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-3 pt-3 border-t">
              <p className="text-[10px] text-muted-foreground">Dead stock value</p>
              <p className="text-lg font-bold text-rose-600 dark:text-rose-400">{formatCurrency(1250000, "INR", true)}</p>
            </div>
          </CardContent>
        </Card>

        {/* Quick stats */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Key Metrics</CardTitle>
            <CardDescription className="text-xs">Performance indicators</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-muted/40 p-2.5">
                <p className="text-[10px] uppercase text-muted-foreground">Accuracy</p>
                <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">{kpis.inventoryAccuracy}%</p>
              </div>
              <div className="rounded-lg bg-muted/40 p-2.5">
                <p className="text-[10px] uppercase text-muted-foreground">Turnover</p>
                <p className="text-lg font-bold">{kpis.inventoryTurnover}x</p>
              </div>
              <div className="rounded-lg bg-muted/40 p-2.5">
                <p className="text-[10px] uppercase text-muted-foreground">DIO</p>
                <p className="text-lg font-bold">{kpis.dio} days</p>
              </div>
              <div className="rounded-lg bg-muted/40 p-2.5">
                <p className="text-[10px] uppercase text-muted-foreground">Forecast Acc.</p>
                <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">{kpis.forecastAccuracy}%</p>
              </div>
              <div className="rounded-lg bg-muted/40 p-2.5">
                <p className="text-[10px] uppercase text-muted-foreground">Fast Moving</p>
                <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">{kpis.fastMoving}</p>
              </div>
              <div className="rounded-lg bg-muted/40 p-2.5">
                <p className="text-[10px] uppercase text-muted-foreground">Dead Stock</p>
                <p className="text-lg font-bold text-rose-600 dark:text-rose-400">{kpis.deadStock}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* AI Insights */}
      <Card className="relative overflow-hidden border-primary/30">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-amber-500/5 to-transparent" />
        <CardHeader className="relative pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg gradient-brand"><Brain className="h-4 w-4 text-white" /></div>
            AI Inventory Intelligence
            <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-300 border-0 text-[9px]">GPT-5.5</Badge>
          </CardTitle>
          <CardDescription className="text-xs">Predictive analytics & recommendations</CardDescription>
        </CardHeader>
        <CardContent className="relative">
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {insights.map((ins, i) => {
              const Icon = aiIconMap[ins.icon] || Brain
              return (
                <motion.div key={ins.type} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                  className={cn("rounded-xl border p-3", aiToneMap[ins.tone])}>
                  <div className="flex items-center gap-2 mb-1.5">
                    <Icon className="h-4 w-4 shrink-0" />
                    <p className="text-xs font-semibold">{ins.title}</p>
                  </div>
                  <p className="text-[11px] text-muted-foreground leading-relaxed mb-2">{ins.desc}</p>
                  <button className="text-[11px] font-medium text-primary hover:underline flex items-center gap-0.5">
                    {ins.action} <ChevronRight className="h-3 w-3" />
                  </button>
                </motion.div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
