"use client"

import * as React from "react"
import {
  BarChart3, Sparkles, Download, FileText, FileSpreadsheet, FileJson,
  CalendarRange, User, Users, MapPin, Building2,
} from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { toast } from "sonner"
import { PageHeader } from "@/components/ui/page-header"
import { ModuleContainer } from "@/components/crm/module-container"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { FILTER_OPTIONS } from "@/lib/bi-data"
import { cn } from "@/lib/utils"
import { BISkeleton } from "./shared"
import { ExecutiveDashboard } from "./executive"
import { SalesAnalytics } from "./sales"
import { LeadAnalytics } from "./leads"
import { CustomerAnalytics } from "./customers"
import { MarketingAnalytics } from "./marketing"
import { ProductAnalytics } from "./products"
import { TeamPerformance } from "./team"
import { SupportAnalytics } from "./support"
import { FinancialDashboard } from "./financial"
import { AIIntelligence } from "./ai-intelligence"

const TABS = [
  { id: "executive", label: "Executive", icon: BarChart3 },
  { id: "sales", label: "Sales", icon: Sparkles },
  { id: "leads", label: "Leads", icon: Users },
  { id: "customers", label: "Customers", icon: Users },
  { id: "marketing", label: "Marketing", icon: Sparkles },
  { id: "products", label: "Products", icon: BarChart3 },
  { id: "team", label: "Team", icon: Users },
  { id: "support", label: "Support", icon: Sparkles },
  { id: "financial", label: "Financial", icon: BarChart3 },
  { id: "ai", label: "AI Intelligence", icon: Sparkles },
] as const

type TabId = (typeof TABS)[number]["id"]

export function AnalyticsModule() {
  const [activeTab, setActiveTab] = React.useState<TabId>("executive")
  const [loading, setLoading] = React.useState(true)
  const [filters, setFilters] = React.useState({
    dateRange: "Last 12 Months",
    salesperson: "All",
    team: "All",
    branch: "All",
    industry: "All",
  })

  // Simulate 400ms load on first mount + whenever the active tab changes
  React.useEffect(() => {
    setLoading(true)
    const t = setTimeout(() => setLoading(false), 400)
    return () => clearTimeout(t)
  }, [activeTab])

  const handleExport = (format: "PDF" | "Excel" | "CSV") => {
    toast.success(`${format} export queued`, {
      description: `Generating ${TABS.find((t) => t.id === activeTab)?.label} dashboard as ${format}…`,
    })
  }

  return (
    <ModuleContainer>
      {/* Page header */}
      <PageHeader
        title="Business Intelligence"
        description="AI-powered ERP analytics · 10 dashboards"
        icon={BarChart3}
        actions={
          <>
            <Badge className="gradient-brand text-white border-0 gap-1.5">
              <Sparkles className="h-3 w-3" /> AI-Powered ERP
            </Badge>
            <Select value={filters.dateRange} onValueChange={(v) => setFilters((f) => ({ ...f, dateRange: v }))}>
              <SelectTrigger size="sm" className="w-[160px]">
                <CalendarRange className="h-3.5 w-3.5 mr-1" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {FILTER_OPTIONS.dateRanges.map((r) => (
                  <SelectItem key={r} value={r}>{r}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="sm" className="gradient-brand text-white shadow-brand">
                  <Download className="h-3.5 w-3.5" /> Export
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuLabel>Export dashboard</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => handleExport("PDF")}>
                  <FileText className="h-4 w-4" /> PDF Report
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleExport("Excel")}>
                  <FileSpreadsheet className="h-4 w-4" /> Excel Workbook
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleExport("CSV")}>
                  <FileJson className="h-4 w-4" /> CSV Data
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        }
      />

      {/* Sticky global filter bar */}
      <div className="sticky top-16 z-30 -mx-1 px-1 py-2 bg-background/80 backdrop-blur-md rounded-lg">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <FilterSelect
            icon={CalendarRange}
            label="Range"
            value={filters.dateRange}
            options={FILTER_OPTIONS.dateRanges}
            onChange={(v) => setFilters((f) => ({ ...f, dateRange: v }))}
          />
          <FilterSelect
            icon={User}
            label="Salesperson"
            value={filters.salesperson}
            options={FILTER_OPTIONS.salespersons}
            onChange={(v) => setFilters((f) => ({ ...f, salesperson: v }))}
          />
          <FilterSelect
            icon={Users}
            label="Team"
            value={filters.team}
            options={FILTER_OPTIONS.teams}
            onChange={(v) => setFilters((f) => ({ ...f, team: v }))}
          />
          <FilterSelect
            icon={MapPin}
            label="Branch"
            value={filters.branch}
            options={FILTER_OPTIONS.branches}
            onChange={(v) => setFilters((f) => ({ ...f, branch: v }))}
          />
          <FilterSelect
            icon={Building2}
            label="Industry"
            value={filters.industry}
            options={FILTER_OPTIONS.industries}
            onChange={(v) => setFilters((f) => ({ ...f, industry: v }))}
          />
          <Button
            variant="ghost"
            size="sm"
            className="ml-auto shrink-0 text-xs"
            onClick={() => setFilters({ dateRange: "Last 12 Months", salesperson: "All", team: "All", branch: "All", industry: "All" })}
          >
            Reset
          </Button>
        </div>
      </div>

      {/* Sub-tab navigation */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as TabId)} className="w-full">
        <div className="sticky top-[8.5rem] z-20 -mx-1 px-1">
          <TabsList className="bg-muted/60 backdrop-blur-md h-auto flex w-full overflow-x-auto scrollbar-none p-1">
            {TABS.map((t) => {
              const Icon = t.icon
              return (
                <TabsTrigger
                  key={t.id}
                  value={t.id}
                  className="shrink-0 gap-1.5 data-[state=active]:bg-background data-[state=active]:shadow-sm"
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="text-xs hidden sm:inline">{t.label}</span>
                </TabsTrigger>
              )
            })}
          </TabsList>
        </div>

        {/* Tab content with skeleton + animation */}
        <div className="mt-4">
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div
                key="skeleton"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <BISkeleton />
              </motion.div>
            ) : (
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
              >
                <TabsContent value={activeTab} className="mt-0">
                  {renderTab(activeTab)}
                </TabsContent>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </Tabs>
    </ModuleContainer>
  )
}

function renderTab(tab: TabId) {
  switch (tab) {
    case "executive": return <ExecutiveDashboard />
    case "sales": return <SalesAnalytics />
    case "leads": return <LeadAnalytics />
    case "customers": return <CustomerAnalytics />
    case "marketing": return <MarketingAnalytics />
    case "products": return <ProductAnalytics />
    case "team": return <TeamPerformance />
    case "support": return <SupportAnalytics />
    case "financial": return <FinancialDashboard />
    case "ai": return <AIIntelligence />
    default: return <ExecutiveDashboard />
  }
}

function FilterSelect({
  icon: Icon,
  label,
  value,
  options,
  onChange,
}: {
  icon: typeof CalendarRange
  label: string
  value: string
  options: string[]
  onChange: (v: string) => void
}) {
  return (
    <div className="flex items-center gap-1.5 shrink-0">
      <span className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground hidden sm:inline">{label}</span>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger size="sm" className="h-8 w-[130px] sm:w-[140px]">
          <Icon className="h-3.5 w-3.5 mr-1 shrink-0" />
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o} value={o}>{o}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
