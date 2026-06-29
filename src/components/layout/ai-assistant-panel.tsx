"use client"

import * as React from "react"
import { Sparkles, Send, TrendingUp, Lightbulb, Mail, FileText, ArrowUpRight, Loader2 } from "lucide-react"
import { useUIStore } from "@/lib/store"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface Msg {
  role: "user" | "assistant"
  content: string
}

const suggestions = [
  { icon: TrendingUp, label: "Summarize my sales pipeline", prompt: "Summarize my current sales pipeline and highlight deals at risk." },
  { icon: Lightbulb, label: "Next best actions for today", prompt: "What are my next best actions today to move deals forward?" },
  { icon: Mail, label: "Draft follow-up email", prompt: "Draft a follow-up email to a lead who hasn't responded in 5 days." },
  { icon: FileText, label: "Lead conversion insights", prompt: "Give me insights on my lead conversion this quarter." },
]

export function AIAssistantPanel() {
  const { aiOpen, setAiOpen } = useUIStore()
  const [messages, setMessages] = React.useState<Msg[]>([])
  const [input, setInput] = React.useState("")
  const [loading, setLoading] = React.useState(false)
  const scrollRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, loading])

  const send = async (text: string) => {
    if (!text.trim() || loading) return
    const userMsg: Msg = { role: "user", content: text }
    setMessages((m) => [...m, userMsg])
    setInput("")
    setLoading(true)
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      })
      if (!res.ok) throw new Error("AI request failed")
      const data = await res.json()
      setMessages((m) => [...m, { role: "assistant", content: data.reply || "I couldn't generate a response. Please try again." }])
    } catch {
      setMessages((m) => [...m, { role: "assistant", content: "I'm having trouble connecting right now. Please try again in a moment." }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <Sheet open={aiOpen} onOpenChange={setAiOpen}>
      <SheetContent className="w-full sm:max-w-lg p-0 flex flex-col">
        <SheetHeader className="px-5 py-4 border-b bg-gradient-to-br from-primary/5 to-amber-500/5">
          <SheetTitle className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-brand shadow-brand">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
            <div>
              <span className="text-base">SupaBuyer AI</span>
              <span className="ml-2 text-[10px] font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">Beta</span>
            </div>
          </SheetTitle>
          <SheetDescription className="sr-only">AI assistant for sales insights and actions</SheetDescription>
        </SheetHeader>

        {messages.length === 0 ? (
          <div className="flex-1 flex flex-col">
            <div className="px-5 py-6 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl gradient-brand shadow-brand mb-3">
                <Sparkles className="h-7 w-7 text-white" />
              </div>
              <h3 className="text-base font-semibold">Your AI sales copilot</h3>
              <p className="mt-1 text-sm text-muted-foreground max-w-xs mx-auto">
                Get deal summaries, draft emails, predict outcomes, and discover your next best actions.
              </p>
            </div>
            <div className="px-4 pb-4 space-y-2">
              <p className="px-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Suggested prompts</p>
              {suggestions.map((s) => (
                <button
                  key={s.label}
                  onClick={() => send(s.prompt)}
                  className="group flex w-full items-center gap-3 rounded-xl border border-border bg-card p-3 text-left transition-all hover:border-primary/40 hover:bg-primary/[0.03] hover:shadow-sm"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <s.icon className="h-4 w-4" />
                  </div>
                  <span className="flex-1 text-sm font-medium">{s.label}</span>
                  <ArrowUpRight className="h-4 w-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                </button>
              ))}
            </div>
          </div>
        ) : (
          <ScrollArea className="flex-1" ref={scrollRef as any}>
            <div className="p-4 space-y-4">
              {messages.map((m, i) => (
                <div key={i} className={cn("flex gap-2.5", m.role === "user" && "flex-row-reverse")}>
                  {m.role === "assistant" ? (
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg gradient-brand">
                      <Sparkles className="h-3.5 w-3.5 text-white" />
                    </div>
                  ) : (
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-muted">
                      <span className="text-[10px] font-bold">SC</span>
                    </div>
                  )}
                  <div
                    className={cn(
                      "max-w-[80%] rounded-2xl px-3.5 py-2.5 text-sm whitespace-pre-wrap",
                      m.role === "user"
                        ? "gradient-brand text-white rounded-tr-sm"
                        : "bg-muted rounded-tl-sm"
                    )}
                  >
                    {m.content}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex gap-2.5">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg gradient-brand">
                    <Sparkles className="h-3.5 w-3.5 text-white" />
                  </div>
                  <div className="rounded-2xl bg-muted px-4 py-3">
                    <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
        )}

        {/* Input */}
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
              <Send className="h-4 w-4" />
            </Button>
          </form>
          <p className="mt-1.5 px-1 text-[10px] text-muted-foreground">
            AI can make mistakes. Verify important info.
          </p>
        </div>
      </SheetContent>
    </Sheet>
  )
}
