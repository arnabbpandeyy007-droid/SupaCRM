"use client"

import * as React from "react"
import {
  Sparkles, Send, TrendingUp, Lightbulb, Mail, FileText, ArrowUpRight,
  Loader2, Users, Target, Zap, Brain, LineChart, Compass, PieChart,
  AlertTriangle, Clock, CheckCircle2, X, RotateCcw,
} from "lucide-react"
import { motion } from "framer-motion"
import { toast } from "sonner"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ModuleContainer } from "@/components/crm/module-container"
import { PageHeader } from "@/components/ui/page-header"
import { cn } from "@/lib/utils"

interface Msg {
  id: string
  role: "user" | "assistant"
  content: string
  at: number
}

interface Capability {
  icon: typeof Sparkles
  title: string
  description: string
  prompt: string
  accent: string
}

const CAPABILITIES: Capability[] = [
  {
    icon: Users,
    title: "Lead Summary",
    description: "Get a quick snapshot of recent leads and their scores.",
    prompt: "Summarize my recent leads, highlighting the top 5 by score and any needing follow-up.",
    accent: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  },
  {
    icon: Mail,
    title: "Email Drafting",
    description: "Generate a polished follow-up email in seconds.",
    prompt: "Draft a follow-up email to a lead who hasn't responded in 5 days. Keep it friendly and concise.",
    accent: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  },
  {
    icon: FileText,
    title: "Meeting Summary",
    description: "Turn raw notes into a structured meeting recap.",
    prompt: "Help me summarize a sales discovery call: budget discussed, decision makers, next steps, and timeline.",
    accent: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
  },
  {
    icon: Lightbulb,
    title: "Sales Recommendations",
    description: "Surface the best next actions to move deals forward.",
    prompt: "What are my next best actions this week to move deals forward? Prioritize by impact.",
    accent: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
  },
  {
    icon: Brain,
    title: "Customer Insights",
    description: "Understand customer health, churn risk, and upsell potential.",
    prompt: "Give me insights into customer health. Which accounts are at risk of churning and why?",
    accent: "bg-teal-500/10 text-teal-600 dark:text-teal-400",
  },
  {
    icon: PieChart,
    title: "Predictive Analytics",
    description: "Forecast close probabilities and quarterly outcomes.",
    prompt: "Predict my Q4 revenue based on the current pipeline. Include best, expected, and worst case.",
    accent: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400",
  },
  {
    icon: Compass,
    title: "Next Best Action",
    description: "Get a prioritized playbook for today's outreach.",
    prompt: "What is my single next best action right now? Consider pipeline, leads, and tasks.",
    accent: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
  },
  {
    icon: LineChart,
    title: "Pipeline Forecast",
    description: "Visualize where revenue is likely to land this quarter.",
    prompt: "Forecast my pipeline for the next 30 days. Which deals are most likely to close?",
    accent: "bg-fuchsia-500/10 text-fuchsia-600 dark:text-fuchsia-400",
  },
]

const QUICK_PROMPTS = [
  "Summarize my pipeline and flag deals at risk",
  "Draft a win-back email for a churned customer",
  "Score my top 5 leads and suggest next steps",
  "Which customers should I upsell to this week?",
]

const AI_INSIGHTS = [
  {
    icon: AlertTriangle,
    tone: "rose",
    title: "3 deals at risk",
    desc: "Negotiation stage stalled 7+ days",
  },
  {
    icon: Clock,
    tone: "amber",
    title: "5 leads need follow-up",
    desc: "No contact in 5+ days",
  },
  {
    icon: TrendingUp,
    tone: "emerald",
    title: "Q4 trending above target",
    desc: "23% ahead of forecast",
  },
  {
    icon: Users,
    tone: "violet",
    title: "2 customers churning",
    desc: "Health score dropped below 50",
  },
] as const

const insightToneMap: Record<string, string> = {
  rose: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
  amber: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
  emerald: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  violet: "bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20",
}

export function AIAssistantModule() {
  const [messages, setMessages] = React.useState<Msg[]>([])
  const [input, setInput] = React.useState("")
  const [loading, setLoading] = React.useState(false)
  const [thinking, setThinking] = React.useState(false)
  const scrollRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, loading])

  const send = async (text: string) => {
    if (!text.trim() || loading) return
    const userMsg: Msg = { id: crypto.randomUUID(), role: "user", content: text, at: Date.now() }
    setMessages((m) => [...m, userMsg])
    setInput("")
    setLoading(true)
    setThinking(true)
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      })
      if (!res.ok) throw new Error("AI request failed")
      const data = await res.json()
      setMessages((m) => [
        ...m,
        { id: crypto.randomUUID(), role: "assistant", content: data.reply || "I couldn't generate a response. Please try again.", at: Date.now() },
      ])
    } catch {
      setMessages((m) => [
        ...m,
        { id: crypto.randomUUID(), role: "assistant", content: "I'm having trouble connecting right now. Please try again in a moment.", at: Date.now() },
      ])
    } finally {
      setLoading(false)
      setThinking(false)
    }
  }

  const resetChat = () => {
    setMessages([])
    toast.success("Chat cleared")
  }

  return (
    <ModuleContainer>
      <PageHeader
        title="AI Assistant"
        description="Your AI-powered sales copilot for insights, drafting, and forecasting"
        icon={Sparkles}
        actions={
          <>
            <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-300 border-0 gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" /> BETA
            </Badge>
            {messages.length > 0 && (
              <Button variant="outline" size="sm" onClick={resetChat} className="gap-1.5">
                <RotateCcw className="h-3.5 w-3.5" /> Clear chat
              </Button>
            )}
          </>
        }
      />

      {/* Hero banner */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="relative overflow-hidden rounded-2xl gradient-brand p-6 sm:p-8 text-white shadow-brand"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.25),transparent_55%)]" />
        <div className="absolute -right-10 -top-10 h-44 w-44 rounded-full bg-amber-400/20 blur-3xl" />
        <div className="absolute -bottom-12 -left-8 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider backdrop-blur-sm">
              <Sparkles className="h-3 w-3" /> Powered by SupaBuyer AI
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold leading-tight">Your AI-powered sales copilot</h2>
            <p className="text-sm text-white/85 max-w-xl">
              Draft emails, summarize deals, forecast revenue, and discover your next best action — all grounded in live CRM data.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-sm border border-white/20">
              <Brain className="h-8 w-8 text-white" />
            </div>
          </div>
        </div>
      </motion.div>

      {/* AI Insights */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {AI_INSIGHTS.map((ins, i) => (
          <motion.div
            key={ins.title}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: i * 0.05 }}
          >
            <Card className={cn("border", insightToneMap[ins.tone])}>
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg", insightToneMap[ins.tone])}>
                    <ins.icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold leading-tight">{ins.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{ins.desc}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Capabilities */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold">AI Capabilities</h3>
            <p className="text-xs text-muted-foreground">Click any capability to send a preset prompt</p>
          </div>
          <Badge variant="secondary" className="text-[10px]">{CAPABILITIES.length} skills</Badge>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {CAPABILITIES.map((cap, i) => (
            <motion.div
              key={cap.title}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.04 }}
            >
              <Card className="group h-full hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 hover:border-primary/30">
                <CardContent className="flex h-full flex-col p-4">
                  <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl", cap.accent)}>
                    <cap.icon className="h-5 w-5" />
                  </div>
                  <h4 className="mt-3 text-sm font-semibold">{cap.title}</h4>
                  <p className="mt-1 text-xs text-muted-foreground line-clamp-2 flex-1">{cap.description}</p>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="mt-3 h-7 w-fit px-2 text-xs text-primary hover:text-primary"
                    onClick={() => send(cap.prompt)}
                  >
                    Try it <ArrowUpRight className="h-3 w-3 ml-1" />
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Chat interface */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Chat column */}
        <Card className="lg:col-span-2 flex flex-col h-[600px] overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between border-b pb-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl gradient-brand shadow-brand">
                <Sparkles className="h-5 w-5 text-white" />
              </div>
              <div>
                <CardTitle className="text-sm">Chat with SupaBuyer AI</CardTitle>
                <CardDescription className="text-xs">
                  {thinking ? (
                    <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" /> Thinking…
                    </span>
                  ) : (
                    "Grounded in your live CRM data"
                  )}
                </CardDescription>
              </div>
            </div>
            {messages.length > 0 && (
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={resetChat} title="Clear chat">
                <X className="h-4 w-4" />
              </Button>
            )}
          </CardHeader>

          <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4">
            {messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl gradient-brand shadow-brand mb-4">
                  <Sparkles className="h-7 w-7 text-white" />
                </div>
                <h3 className="text-base font-semibold">Ask me anything about your CRM</h3>
                <p className="mt-1 text-sm text-muted-foreground max-w-sm">
                  Try a quick prompt below or explore AI capabilities above.
                </p>
                <div className="mt-5 grid w-full max-w-md gap-2">
                  {QUICK_PROMPTS.map((q) => (
                    <button
                      key={q}
                      onClick={() => send(q)}
                      className="group flex w-full items-center gap-2 rounded-xl border border-border bg-card p-2.5 text-left text-xs transition-all hover:border-primary/40 hover:bg-primary/[0.03] hover:shadow-sm"
                    >
                      <Zap className="h-3.5 w-3.5 text-primary shrink-0" />
                      <span className="flex-1">{q}</span>
                      <ArrowUpRight className="h-3 w-3 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map((m) => (
                  <div key={m.id} className={cn("flex gap-2.5", m.role === "user" && "flex-row-reverse")}>
                    {m.role === "assistant" ? (
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg gradient-brand">
                        <Sparkles className="h-4 w-4 text-white" />
                      </div>
                    ) : (
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted">
                        <span className="text-[10px] font-bold">SC</span>
                      </div>
                    )}
                    <div
                      className={cn(
                        "max-w-[80%] rounded-2xl px-3.5 py-2.5 text-sm whitespace-pre-wrap leading-relaxed",
                        m.role === "user"
                          ? "gradient-brand text-white rounded-tr-sm shadow-brand"
                          : "bg-muted rounded-tl-sm"
                      )}
                    >
                      {m.content}
                    </div>
                  </div>
                ))}
                {loading && (
                  <div className="flex gap-2.5">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg gradient-brand">
                      <Sparkles className="h-4 w-4 text-white" />
                    </div>
                    <div className="rounded-2xl bg-muted px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: "0ms" }} />
                        <span className="h-2 w-2 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: "150ms" }} />
                        <span className="h-2 w-2 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: "300ms" }} />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="border-t p-3">
            <form
              onSubmit={(e) => {
                e.preventDefault()
                send(input)
              }}
              className="flex items-end gap-2"
            >
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault()
                    send(input)
                  }
                }}
                placeholder="Ask anything about your CRM…"
                rows={1}
                className="flex-1 resize-none rounded-xl border border-border bg-background px-3 py-2.5 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 max-h-32"
              />
              <Button
                type="submit"
                size="icon"
                disabled={!input.trim() || loading}
                className="h-10 w-10 shrink-0 gradient-brand text-white shadow-brand"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </Button>
            </form>
            <p className="mt-1.5 px-1 text-[10px] text-muted-foreground">
              AI can make mistakes. Verify important info.
            </p>
          </div>
        </Card>

        {/* Right column: suggested prompts + recent insights */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Zap className="h-4 w-4 text-primary" /> Quick Prompts
              </CardTitle>
              <CardDescription className="text-xs">One-click conversation starters</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  onClick={() => send(q)}
                  className="group flex w-full items-start gap-2 rounded-lg border border-border bg-card p-2.5 text-left text-xs transition-all hover:border-primary/40 hover:bg-primary/[0.03]"
                >
                  <ArrowUpRight className="h-3.5 w-3.5 mt-0.5 text-primary shrink-0" />
                  <span className="flex-1 leading-snug">{q}</span>
                </button>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Lightbulb className="h-4 w-4 text-amber-500" /> Recent Insights
              </CardTitle>
              <CardDescription className="text-xs">Auto-detected by AI</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5">
              <div className="flex items-start gap-2.5 rounded-lg bg-rose-500/5 p-2.5 border border-rose-500/10">
                <AlertTriangle className="h-3.5 w-3.5 mt-0.5 text-rose-500 shrink-0" />
                <div>
                  <p className="text-xs font-medium">3 stalled deals</p>
                  <p className="text-[10px] text-muted-foreground">Negotiation &gt; 7 days</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5 rounded-lg bg-amber-500/5 p-2.5 border border-amber-500/10">
                <Clock className="h-3.5 w-3.5 mt-0.5 text-amber-500 shrink-0" />
                <div>
                  <p className="text-xs font-medium">5 leads need follow-up</p>
                  <p className="text-[10px] text-muted-foreground">No contact in 5+ days</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5 rounded-lg bg-emerald-500/5 p-2.5 border border-emerald-500/10">
                <TrendingUp className="h-3.5 w-3.5 mt-0.5 text-emerald-500 shrink-0" />
                <div>
                  <p className="text-xs font-medium">Q4 trending above target</p>
                  <p className="text-[10px] text-muted-foreground">+23% vs forecast</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5 rounded-lg bg-violet-500/5 p-2.5 border border-violet-500/10">
                <Target className="h-3.5 w-3.5 mt-0.5 text-violet-500 shrink-0" />
                <div>
                  <p className="text-xs font-medium">2 upsell opportunities</p>
                  <p className="text-[10px] text-muted-foreground">Enterprise tier ready</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-primary/5 to-amber-500/5 border-primary/20">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                <p className="text-xs font-semibold">Pro tip</p>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Ask AI to <span className="font-medium text-foreground">draft, summarize, or predict</span> — it works best with specific questions grounded in your CRM data.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </ModuleContainer>
  )
}
