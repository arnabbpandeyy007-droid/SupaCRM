"use client"

import * as React from "react"
import { AnimatePresence, motion } from "framer-motion"
import { useUIStore } from "@/lib/store"
import { DashboardModule } from "@/modules/dashboard"
import { LeadsModule } from "@/modules/leads"
import { OpportunitiesModule } from "@/modules/opportunities"
import { CustomersModule } from "@/modules/customers"
import { ContactsModule } from "@/modules/contacts"
import { CompaniesModule } from "@/modules/companies"
import { QuotationsModule } from "@/modules/quotations"
import { OrdersModule } from "@/modules/orders"
import { ProductsModule } from "@/modules/products"
import { InventoryModule } from "@/modules/inventory"
import { TasksModule } from "@/modules/tasks"
import { CalendarModule } from "@/modules/calendar"
import { ActivitiesModule } from "@/modules/activities"
import { EmailModule } from "@/modules/email"
import { MarketingModule } from "@/modules/marketing"
import { SupportModule } from "@/modules/support"
import { CustomerSuccessModule } from "@/modules/customer-success"
import { DocumentsModule } from "@/modules/documents"
import { ReportsModule } from "@/modules/reports"
import { AnalyticsModule } from "@/modules/analytics"
import { AutomationModule } from "@/modules/automation"
import { AIAssistantModule } from "@/modules/ai-assistant"
import { NotificationsModule } from "@/modules/notifications"
import { UsersModule } from "@/modules/users"
import { AuditModule } from "@/modules/audit"
import { SettingsModule } from "@/modules/settings"
import type { RouteId } from "@/lib/nav"

const MODULES: Record<RouteId, React.ComponentType> = {
  dashboard: DashboardModule,
  leads: LeadsModule,
  opportunities: OpportunitiesModule,
  customers: CustomersModule,
  contacts: ContactsModule,
  companies: CompaniesModule,
  quotations: QuotationsModule,
  orders: OrdersModule,
  products: ProductsModule,
  inventory: InventoryModule,
  tasks: TasksModule,
  calendar: CalendarModule,
  activities: ActivitiesModule,
  email: EmailModule,
  marketing: MarketingModule,
  support: SupportModule,
  "customer-success": CustomerSuccessModule,
  documents: DocumentsModule,
  reports: ReportsModule,
  analytics: AnalyticsModule,
  automation: AutomationModule,
  "ai-assistant": AIAssistantModule,
  notifications: NotificationsModule,
  users: UsersModule,
  audit: AuditModule,
  settings: SettingsModule,
}

export function ModuleRouter() {
  const { route } = useUIStore()
  const Module = MODULES[route] ?? DashboardModule

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={route}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -4 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className="min-h-0"
      >
        <Module />
      </motion.div>
    </AnimatePresence>
  )
}
