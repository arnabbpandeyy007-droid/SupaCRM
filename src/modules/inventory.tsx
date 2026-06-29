"use client"

import * as React from "react"
import { motion } from "framer-motion"
import {
  LayoutDashboard, Package, Warehouse, ShoppingCart, ArrowLeftRight,
  Barcode, ShieldCheck, TrendingUp, Factory, BarChart3, Sparkles,
  FileText, Workflow, Settings,
} from "lucide-react"
import { PageHeader } from "@/components/ui/page-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useUIStore } from "@/lib/store"
import { InventoryDashboard } from "./inventory/inventory-dashboard"
import { InventoryProducts } from "./inventory/inventory-products"
import { InventoryWarehouses } from "./inventory/inventory-warehouses"
import { InventoryProcurement } from "./inventory/inventory-procurement"
import { InventoryStock } from "./inventory/inventory-stock"
import { InventoryTracking } from "./inventory/inventory-tracking"
import { InventoryQuality } from "./inventory/inventory-quality"
import { InventoryPlanning } from "./inventory/inventory-planning"
import { InventoryManufacturing } from "./inventory/inventory-manufacturing"
import { InventoryAnalytics } from "./inventory/inventory-analytics"
import { InventoryAI } from "./inventory/inventory-ai"
import { InventoryReports } from "./inventory/inventory-reports"
import { InventoryAutomation } from "./inventory/inventory-automation"
import { InventorySettings } from "./inventory/inventory-settings"

export type InvTab =
  | "dashboard" | "products" | "warehouses" | "procurement" | "stock"
  | "tracking" | "quality" | "planning" | "manufacturing" | "analytics"
  | "ai" | "reports" | "automation" | "settings"

const TABS: { id: InvTab; label: string; icon: typeof Package }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "products", label: "Products", icon: Package },
  { id: "warehouses", label: "Warehouses", icon: Warehouse },
  { id: "procurement", label: "Procurement", icon: ShoppingCart },
  { id: "stock", label: "Stock Movement", icon: ArrowLeftRight },
  { id: "tracking", label: "Batch & Serial", icon: Barcode },
  { id: "quality", label: "Quality Control", icon: ShieldCheck },
  { id: "planning", label: "Demand Planning", icon: TrendingUp },
  { id: "manufacturing", label: "Manufacturing", icon: Factory },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "ai", label: "AI Intelligence", icon: Sparkles },
  { id: "reports", label: "Reports", icon: FileText },
  { id: "automation", label: "Automation", icon: Workflow },
  { id: "settings", label: "Settings", icon: Settings },
]

export function InventoryModule() {
  const [tab, setTab] = React.useState<InvTab>("dashboard")
  const { setAiOpen } = useUIStore()

  return (
    <div className="space-y-5 animate-fade-in-up">
      <PageHeader
        title="SupaBuyer Inventory"
        description="Enterprise Inventory ERP · Warehouses · Procurement · Manufacturing · Analytics"
        icon={Package}
        actions={
          <div className="flex items-center gap-2">
            <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-300 border-0 gap-1">
              <Sparkles className="h-3 w-3" /> AI-Powered ERP
            </Badge>
            <Button size="sm" className="gradient-brand text-white shadow-brand gap-1.5" onClick={() => setAiOpen(true)}>
              <Sparkles className="h-4 w-4" /> Ask AI
            </Button>
          </div>
        }
      />

      {/* Tab navigation */}
      <div className="sticky top-16 z-20 -mx-3 px-3 py-2 bg-background/80 backdrop-blur-xl border-b border-border/40 sm:-mx-5 sm:px-5">
        <Tabs value={tab} onValueChange={(v) => setTab(v as InvTab)}>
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
        {tab === "dashboard" && <InventoryDashboard />}
        {tab === "products" && <InventoryProducts />}
        {tab === "warehouses" && <InventoryWarehouses />}
        {tab === "procurement" && <InventoryProcurement />}
        {tab === "stock" && <InventoryStock />}
        {tab === "tracking" && <InventoryTracking />}
        {tab === "quality" && <InventoryQuality />}
        {tab === "planning" && <InventoryPlanning />}
        {tab === "manufacturing" && <InventoryManufacturing />}
        {tab === "analytics" && <InventoryAnalytics />}
        {tab === "ai" && <InventoryAI />}
        {tab === "reports" && <InventoryReports />}
        {tab === "automation" && <InventoryAutomation />}
        {tab === "settings" && <InventorySettings />}
      </motion.div>
    </div>
  )
}
