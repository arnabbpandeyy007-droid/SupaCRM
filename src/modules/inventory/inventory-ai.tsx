"use client"

import * as React from "react"
import {
  Brain, TrendingUp, XCircle, Clock, Users, DollarSign, ShieldAlert, Sparkles,
  Send, Bot, Zap, BarChart3, Target, AlertTriangle, Building2, ArrowRight,
  MessageSquare, ChevronRight, Cpu, Activity, Lightbulb,
} from "lucide-react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { StatCard } from "@/components/ui/stat-card"
import { StatusBadge } from "@/components/ui/status-badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { getInventoryAIInsights, getInventoryKPIs } from "@/lib/inventory-data"
import { formatCurrency } from "@/lib/format"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

const aiToneMap: Record<string, string> = {
  danger: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
  success: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  warning: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
  info: "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20",
  brand: "bg-primary/10 text-primary border-primary/20",
}

const aiIconMap: Record<string, typeof AlertTriangle> = {
  AlertTriangle, XCircle, Clock, TrendingUp, Users, DollarSign, Building2, ShieldAlert, Brain,
}

interface Capability {
  id: string
  icon: typeof Brain
  title: string
  description: string
  tag: string
  tone: string
}

const CAPABILITIES: Capability[] = [
  { id: "forecast", icon: TrendingUp, title: "AI Stock Forecast", description: "Predict demand for next 30/60/90 days using historical patterns, seasonality & market signals.", tag: "Demand", tone: "brand" },
  { id: "reorder", icon: AlertTriangle, title: "AI Reorder Suggestions", description: "Auto-generate purchase orders when stock falls below AI-calculated safety thresholds.", tag: "Procurement", tone: "warning" },
  { id: "dead", icon: XCircle, title: "AI Dead Stock Detection", description: "Identify inventory with zero movement in 90+ days and recommend clearance or write-off.", tag: "Cleanup", tone: "danger" },
  { id: "slow", icon: Clock, title: "AI Slow Moving Detection", description: "Flag products with declining velocity and surface inventory that needs pricing intervention.", tag: "Optimize", tone: "warning" },
  { id: "purchase", icon: DollarSign, title: "AI Purchase Recommendation", description: "Suggest bulk-buy opportunities with quantity-discount savings across approved suppliers.", tag: "Savings", tone: "success" },
  { id: "supplier", icon: Users, title: "AI Supplier Recommendation", description: "Benchmark suppliers by on-time, quality, price & risk to recommend the best partner per SKU.", tag: "Vendor", tone: "info" },
  { id: "price", icon: Target, title: "AI Price Optimization", description: "Find price-elasticity sweet spots to maximize revenue without sacrificing demand.", tag: "Revenue", tone: "brand" },
  { id: "fraud", icon: ShieldAlert, title: "AI Fraud Detection", description: "Detect unusual stock adjustments, suspicious write-offs, and anomalous warehouse patterns.", tag: "Security", tone: "danger" },
]

const CANNED_REPLIES: { q: string[]; a: string }[] = [
  { q: ["reorder", "low stock", "purchase"], a: "Based on current velocity and 7-day lead times, 8 products need immediate reorder (Steel Rod, Aluminum Sheet + 6 others). Total recommended PO value: ₹4.2L. Want me to generate draft POs for TechCorp & IndusSupply?" },
  { q: ["dead", "non-moving", "write off"], a: "₹12.5L of dead stock detected across 14 SKUs (90+ days no movement). Top contributors: 4 packaging SKUs at Mumbai warehouse. I recommend a 30% clearance sale — projected recovery ₹8.7L." },
  { q: ["forecast", "demand", "predict"], a: "Q1 2025 forecast indicates 23% demand growth in Electronics and 12% in Tools. Pre-ordering components now (before Chinese New Year disruption) could save ₹6.8L in rush freight." },
]

function findCannedReply(input: string): string {
  const q = input.toLowerCase()
  for (const r of CANNED_REPLIES) {
    if (r.q.some(kw => q.includes(kw))) return r.a
  }
  return "I've analyzed your inventory state. With ₹6.28Cr in stock, 4.2x turnover and 96.8% accuracy, things look healthy. The main opportunities are: (1) clearing ₹12.5L dead stock, (2) reordering 8 low-stock SKUs, and (3) the bulk-buy discount from TechCorp worth ₹3.2L. Want me to action any of these?"
}

export function InventoryAI() {
  const insights = getInventoryAIInsights()
  const kpis = getInventoryKPIs()
  const [loading, setLoading] = React.useState(true)
  const [chat, setChat] = React.useState<{ role: "user" | "ai"; text: string; ts: number }[]>([
    { role: "ai", text: "Hi! I'm your Inventory AI Assistant. Ask me about stock levels, reorder suggestions, dead stock, supplier performance or forecasting.", ts: Date.now() },
  ])
  const [input, setInput] = React.useState("")
  const chatRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const t = setTimeout(() => setLoading(false), 600)
    return () => clearTimeout(t)
  }, [])

  React.useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight
  }, [chat])

  const sendChat = () => {
    if (!input.trim()) return
    const userMsg = { role: "user" as const, text: input.trim(), ts: Date.now() }
    setChat(c => [...c, userMsg])
    setInput("")
    toast.loading("AI is thinking…", { id: "ai-think" })
    setTimeout(() => {
      toast.dismiss("ai-think")
      const reply = findCannedReply(userMsg.text)
      setChat(c => [...c, { role: "ai", text: reply, ts: Date.now() }])
    }, 900)
  }

  if (loading) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-40 rounded-2xl" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-44 rounded-xl" />)}
        </div>
        <Skeleton className="h-80 rounded-xl" />
        <Skeleton className="h-60 rounded-xl" />
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {/* Hero banner */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4 }}
        className="relative overflow-hidden rounded-2xl gradient-brand p-6 text-white shadow-brand"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.3),transparent_55%)]" />
        <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-amber-400/25 blur-3xl" />
        <div className="absolute -bottom-12 left-1/3 h-40 w-40 rounded-full bg-teal-300/20 blur-3xl" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2 max-w-xl">
            <div className="flex items-center gap-2">
              <Badge className="bg-white/20 text-white border-0 backdrop-blur-sm">
                <Sparkles className="h-3 w-3 mr-1" /> GPT-5.5 · Realtime
              </Badge>
              <Badge className="bg-amber-400/30 text-amber-100 border-0 backdrop-blur-sm">
                <Cpu className="h-3 w-3 mr-1" /> 9 models active
              </Badge>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">AI-Powered Inventory Intelligence</h2>
            <p className="text-sm text-white/85 leading-relaxed">
              Predictive analytics, automated decisions, anomaly detection and natural-language insights across your
              entire supply chain. Powered by SupaBuyer Neural Engine.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <Button size="sm" variant="secondary" className="bg-white text-primary hover:bg-white/90" onClick={() => toast.success("Full AI scan started", { description: "Analysing 25 products · 6 warehouses · 7 suppliers" })}>
                <Zap className="h-3.5 w-3.5 mr-1" /> Run full AI scan
              </Button>
              <Button size="sm" variant="outline" className="bg-white/10 text-white border-white/30 hover:bg-white/20 hover:text-white" onClick={() => toast.info("Opening AI settings…")}>
                <Cpu className="h-3.5 w-3.5 mr-1" /> Configure models
              </Button>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 lg:gap-3 shrink-0">
            <div className="rounded-xl bg-white/15 px-4 py-3 backdrop-blur-sm text-center">
              <p className="text-[10px] uppercase tracking-wide text-white/70">Insights</p>
              <p className="text-2xl font-bold">{insights.length}</p>
            </div>
            <div className="rounded-xl bg-white/15 px-4 py-3 backdrop-blur-sm text-center">
              <p className="text-[10px] uppercase tracking-wide text-white/70">Forecast Acc.</p>
              <p className="text-2xl font-bold">{kpis.forecastAccuracy}%</p>
            </div>
            <div className="rounded-xl bg-white/15 px-4 py-3 backdrop-blur-sm text-center">
              <p className="text-[10px] uppercase tracking-wide text-white/70">Savings</p>
              <p className="text-2xl font-bold">₹9.2L</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* AI Capability Cards */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-base font-semibold flex items-center gap-2">
              <Brain className="h-4 w-4 text-primary" /> AI Capabilities
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">Specialised models you can trigger on demand</p>
          </div>
          <StatusBadge tone="brand" size="sm">{CAPABILITIES.length} models available</StatusBadge>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {CAPABILITIES.map((c, i) => (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
            >
              <Card className="group h-full hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 overflow-hidden">
                <CardContent className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between">
                    <div className={cn("flex h-9 w-9 items-center justify-center rounded-lg", aiToneMap[c.tone])}>
                      <c.icon className="h-4.5 w-4.5" />
                    </div>
                    <Badge variant="outline" className="text-[9px] py-0">{c.tag}</Badge>
                  </div>
                  <div>
                    <p className="text-sm font-semibold leading-tight">{c.title}</p>
                    <p className="text-[11px] text-muted-foreground mt-1 leading-relaxed line-clamp-3">{c.description}</p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full h-7 text-[11px] group-hover:bg-primary group-hover:text-primary-foreground group-hover:border-primary transition-colors"
                    onClick={() => toast.success(`${c.title} started`, {
                      description: "Analysis in progress — results will appear below when ready.",
                    })}
                  >
                    <Zap className="h-3 w-3 mr-1" /> Run Analysis
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>

      {/* AI Insights grid */}
      <Card className="relative overflow-hidden border-primary/30">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-amber-500/5 to-transparent" />
        <CardHeader className="relative pb-2 flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg gradient-brand"><Brain className="h-4 w-4 text-white" /></div>
              Active AI Insights
              <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-300 border-0 text-[9px]">{insights.length} findings</Badge>
            </CardTitle>
            <CardDescription className="text-xs">Live predictions & recommendations from neural engine</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="relative">
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {insights.map((ins, i) => {
              const Icon = aiIconMap[ins.icon] || Brain
              return (
                <motion.div
                  key={ins.type}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className={cn("rounded-xl border p-3.5 flex flex-col gap-2", aiToneMap[ins.tone])}
                >
                  <div className="flex items-center gap-2">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-background/60">
                      <Icon className="h-3.5 w-3.5" />
                    </div>
                    <p className="text-xs font-semibold flex-1 leading-tight">{ins.title}</p>
                    <StatusBadge tone={ins.tone as any} size="sm">{ins.type}</StatusBadge>
                  </div>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">{ins.desc}</p>
                  <div className="flex items-center gap-1.5 pt-1 mt-auto">
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 text-[11px] flex-1"
                      onClick={() => toast.success(ins.action, { description: ins.title })}
                    >
                      {ins.action} <ArrowRight className="h-3 w-3 ml-1" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-7 w-7 p-0"
                      onClick={() => toast.success("Insight dismissed", { description: "Won't show again for 7 days." })}
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* AI Business Summary + Chat */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* AI Business Summary */}
        <Card className="lg:col-span-1 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/8 via-amber-500/5 to-transparent" />
          <CardHeader className="relative pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Lightbulb className="h-4 w-4 text-amber-500" /> AI Business Summary
            </CardTitle>
            <CardDescription className="text-xs">Auto-generated from live KPIs</CardDescription>
          </CardHeader>
          <CardContent className="relative space-y-3">
            <div className="rounded-lg bg-muted/50 p-3 text-xs leading-relaxed text-muted-foreground">
              <p className="font-medium text-foreground mb-1.5">Inventory Health: <span className="text-emerald-600 dark:text-emerald-400">GOOD</span></p>
              Your inventory is valued at <span className="font-semibold text-foreground">{formatCurrency(kpis.inventoryValue, "INR", true)}</span> across <span className="font-semibold text-foreground">{kpis.totalWarehouses} warehouses</span> with a healthy turnover of <span className="font-semibold text-foreground">{kpis.inventoryTurnover}x</span> and DIO of <span className="font-semibold text-foreground">{kpis.dio} days</span>.
            </div>
            <div className="rounded-lg bg-muted/50 p-3 text-xs leading-relaxed text-muted-foreground">
              <p className="font-medium text-foreground mb-1.5">Action Items</p>
              <ul className="space-y-1.5">
                <li className="flex items-start gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0" />Clear <span className="font-semibold text-foreground">{kpis.deadStock} dead-stock items</span> worth ₹12.5L</li>
                <li className="flex items-start gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />Reorder <span className="font-semibold text-foreground">{kpis.lowStock} low-stock SKUs</span> immediately</li>
                <li className="flex items-start gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />Bulk-buy Laptop Pro to save <span className="font-semibold text-foreground">₹3.2L</span></li>
                <li className="flex items-start gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-sky-500 mt-1.5 shrink-0" />Replace Global Imports Co (75% on-time)</li>
              </ul>
            </div>
            <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/20 p-3 text-xs">
              <p className="font-medium text-emerald-700 dark:text-emerald-300 mb-0.5 flex items-center gap-1"><TrendingUp className="h-3 w-3" /> Forecast</p>
              <p className="text-muted-foreground">Q1 2025 demand for Electronics expected +23%. Pre-ordering components now could save ₹6.8L in rush freight.</p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-lg bg-muted/40 p-2">
                <p className="text-[10px] uppercase text-muted-foreground">Accuracy</p>
                <p className="text-base font-bold text-emerald-600 dark:text-emerald-400">{kpis.inventoryAccuracy}%</p>
              </div>
              <div className="rounded-lg bg-muted/40 p-2">
                <p className="text-[10px] uppercase text-muted-foreground">Forecast Acc.</p>
                <p className="text-base font-bold text-emerald-600 dark:text-emerald-400">{kpis.forecastAccuracy}%</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* AI Chat */}
        <Card className="lg:col-span-2 flex flex-col">
          <CardHeader className="pb-2 flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg gradient-brand"><Bot className="h-4 w-4 text-white" /></div>
                Inventory AI Assistant
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              </CardTitle>
              <CardDescription className="text-xs">Ask anything about your inventory</CardDescription>
            </div>
            <Badge variant="outline" className="text-[10px]">v3.2</Badge>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col gap-3">
            <div
              ref={chatRef}
              className="h-[280px] overflow-y-auto rounded-lg border bg-muted/20 p-3 custom-scrollbar"
            >
              <div className="space-y-3">
                {chat.map((m, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={cn("flex gap-2", m.role === "user" && "flex-row-reverse")}
                  >
                    <div className={cn(
                      "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg",
                      m.role === "ai" ? "gradient-brand text-white" : "bg-muted text-muted-foreground"
                    )}>
                      {m.role === "ai" ? <Bot className="h-3.5 w-3.5" /> : <MessageSquare className="h-3.5 w-3.5" />}
                    </div>
                    <div className={cn(
                      "rounded-xl px-3 py-2 text-xs max-w-[80%] leading-relaxed",
                      m.role === "ai"
                        ? "bg-background border rounded-tl-none"
                        : "bg-primary text-primary-foreground rounded-tr-none"
                    )}>
                      {m.text}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
            {/* Suggestion chips */}
            <div className="flex flex-wrap gap-1.5">
              {["Show low stock", "Find dead stock", "Demand forecast", "Top suppliers"].map(s => (
                <button
                  key={s}
                  onClick={() => setInput(s)}
                  className="rounded-full border bg-background px-2.5 py-1 text-[10px] hover:bg-accent transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter") sendChat() }}
                placeholder="Ask about stock, reorders, dead stock, suppliers…"
                className="flex-1"
              />
              <Button onClick={sendChat} disabled={!input.trim()} className="gradient-brand text-white border-0">
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
