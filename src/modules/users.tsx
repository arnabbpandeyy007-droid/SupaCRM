"use client"

import * as React from "react"
import { motion } from "framer-motion"
import {
  LayoutDashboard, Users, Network, Clock, Plane, TrendingUp, Briefcase,
  BarChart3, Shield, Sparkles,
} from "lucide-react"
import { PageHeader } from "@/components/ui/page-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useUIStore } from "@/lib/store"
import { HRMSDashboard } from "./hrms/hrms-dashboard"
import { HRMSDirectory } from "./hrms/hrms-directory"
import { HRMSOrgChart, HRMSAttendance, HRMSLeave, HRMSPerformance, HRMSRecruitment, HRMSAnalytics, HRMSRoles } from "./hrms/hrms-views"

type Tab = "dashboard" | "directory" | "orgchart" | "attendance" | "leave" | "performance" | "recruitment" | "analytics" | "roles"

const TABS: { id: Tab; label: string; icon: typeof Users }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "directory", label: "Directory", icon: Users },
  { id: "orgchart", label: "Org Chart", icon: Network },
  { id: "attendance", label: "Attendance", icon: Clock },
  { id: "leave", label: "Leave", icon: Plane },
  { id: "performance", label: "Performance", icon: TrendingUp },
  { id: "recruitment", label: "Recruitment", icon: Briefcase },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "roles", label: "Roles & Access", icon: Shield },
]

export function UsersModule() {
  const [tab, setTab] = React.useState<Tab>("dashboard")
  const { setAiOpen } = useUIStore()

  return (
    <div className="space-y-5 animate-fade-in-up">
      <PageHeader
        title="Enterprise HRMS"
        description="Workforce management · Talent · Analytics · SupaBuyer ecosystem"
        icon={Users}
        actions={
          <div className="flex items-center gap-2">
            <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-300 border-0 gap-1">
              <Sparkles className="h-3 w-3" /> AI-Powered
            </Badge>
            <Button size="sm" className="gradient-brand text-white shadow-brand gap-1.5" onClick={() => setAiOpen(true)}>
              <Sparkles className="h-4 w-4" /> Ask HR AI
            </Button>
          </div>
        }
      />

      {/* Tab navigation */}
      <div className="sticky top-16 z-20 -mx-3 px-3 py-2 bg-background/80 backdrop-blur-xl border-b border-border/40 sm:-mx-5 sm:px-5">
        <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)}>
          <TabsList className="h-9 w-full justify-start overflow-x-auto scrollbar-none bg-muted/40 p-1">
            {TABS.map(t => (
              <TabsTrigger key={t.id} value={t.id} className="text-xs gap-1.5 shrink-0 data-[state=active]:bg-background data-[state=active]:shadow-sm">
                <t.icon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{t.label}</span>
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      {/* Tab content */}
      <motion.div key={tab} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
        {tab === "dashboard" && <HRMSDashboard />}
        {tab === "directory" && <HRMSDirectory />}
        {tab === "orgchart" && <HRMSOrgChart />}
        {tab === "attendance" && <HRMSAttendance />}
        {tab === "leave" && <HRMSLeave />}
        {tab === "performance" && <HRMSPerformance />}
        {tab === "recruitment" && <HRMSRecruitment />}
        {tab === "analytics" && <HRMSAnalytics />}
        {tab === "roles" && <HRMSRoles />}
      </motion.div>
    </div>
  )
}
