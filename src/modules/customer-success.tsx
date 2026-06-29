"use client"

import * as React from "react"
import { motion } from "framer-motion"
import {
  HeartHandshake, LayoutDashboard, Rocket, RefreshCw, Activity,
  Users, Building2, Sparkles, Brain,
} from "lucide-react"
import { PageHeader } from "@/components/ui/page-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useUIStore } from "@/lib/store"
import { CSDashboard } from "./customer-success/cs-dashboard"
import { CSOnboarding } from "./customer-success/cs-onboarding"
import { CSRenewals } from "./customer-success/cs-renewals"
import { CSAdoption } from "./customer-success/cs-adoption"
import { CSRelationships } from "./customer-success/cs-relationships"
import { CSAccounts } from "./customer-success/cs-accounts"
import { CSInsights } from "./customer-success/cs-insights"

export type CSTab =
  | "dashboard" | "onboarding" | "renewals" | "adoption"
  | "relationships" | "accounts" | "insights"

const TABS: { id: CSTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "onboarding", label: "Onboarding", icon: Rocket },
  { id: "renewals", label: "Renewals", icon: RefreshCw },
  { id: "adoption", label: "Adoption", icon: Activity },
  { id: "relationships", label: "Relationships", icon: Users },
  { id: "accounts", label: "Accounts", icon: Building2 },
  { id: "insights", label: "Insights", icon: Sparkles },
]

export function CustomerSuccessModule() {
  const [tab, setTab] = React.useState<CSTab>("dashboard")
  const { setAiOpen } = useUIStore()

  const openAI = React.useCallback(() => setAiOpen(true), [setAiOpen])

  return (
    <div className="space-y-5 animate-fade-in-up">
      <PageHeader
        title="Customer Success"
        description="Onboarding · Renewals · Adoption · Relationships · Health Scoring"
        icon={HeartHandshake}
        actions={
          <div className="flex items-center gap-2">
            <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-300 border-0 gap-1">
              <Sparkles className="h-3 w-3" /> AI-Powered
            </Badge>
            <Button
              size="sm"
              className="gradient-brand text-white shadow-brand gap-1.5"
              onClick={openAI}
            >
              <Brain className="h-4 w-4" /> Ask AI
            </Button>
          </div>
        }
      />

      {/* Sticky sub-tab navigation */}
      <div className="sticky top-16 z-20 -mx-3 px-3 py-2 bg-background/80 backdrop-blur-xl border-b border-border/40 sm:-mx-5 sm:px-5">
        <Tabs value={tab} onValueChange={(v) => setTab(v as CSTab)}>
          <TabsList className="h-9 w-full justify-start overflow-x-auto scrollbar-none bg-muted/40 p-1">
            {TABS.map(t => (
              <TabsTrigger
                key={t.id}
                value={t.id}
                className="text-xs gap-1.5 shrink-0 data-[state=active]:bg-background data-[state=active]:shadow-sm"
              >
                <t.icon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{t.label}</span>
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      {/* Tab content */}
      <motion.div
        key={tab}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
      >
        {tab === "dashboard" && <CSDashboard onAskAI={openAI} />}
        {tab === "onboarding" && <CSOnboarding />}
        {tab === "renewals" && <CSRenewals />}
        {tab === "adoption" && <CSAdoption />}
        {tab === "relationships" && <CSRelationships />}
        {tab === "accounts" && <CSAccounts />}
        {tab === "insights" && <CSInsights onAskAI={openAI} />}
      </motion.div>
    </div>
  )
}
