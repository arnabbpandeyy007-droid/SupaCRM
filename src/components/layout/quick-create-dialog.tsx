"use client"

import * as React from "react"
import { Users, Target, UserCircle, FileText, ListTodo, Megaphone, LifeBuoy, CalendarPlus, Package, X } from "lucide-react"
import { useUIStore } from "@/lib/store"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { type RouteId } from "@/lib/nav"
import { toast } from "sonner"

const createItems = [
  { label: "Lead", icon: Users, route: "leads" as RouteId, desc: "Capture a new prospect", color: "from-emerald-500/20 to-teal-500/5 text-emerald-600 dark:text-emerald-400" },
  { label: "Opportunity", icon: Target, route: "opportunities" as RouteId, desc: "Add a deal to pipeline", color: "from-amber-500/20 to-orange-500/5 text-amber-600 dark:text-amber-400" },
  { label: "Customer", icon: UserCircle, route: "customers" as RouteId, desc: "Create customer account", color: "from-violet-500/20 to-fuchsia-500/5 text-violet-600 dark:text-violet-400" },
  { label: "Contact", icon: Users, route: "contacts" as RouteId, desc: "Add a contact", color: "from-rose-500/20 to-pink-500/5 text-rose-600 dark:text-rose-400" },
  { label: "Quotation", icon: FileText, route: "quotations" as RouteId, desc: "Build a quote", color: "from-teal-500/20 to-cyan-500/5 text-teal-600 dark:text-teal-400" },
  { label: "Task", icon: ListTodo, route: "tasks" as RouteId, desc: "Create a task", color: "from-orange-500/20 to-amber-500/5 text-orange-600 dark:text-orange-400" },
  { label: "Meeting", icon: CalendarPlus, route: "calendar" as RouteId, desc: "Schedule a meeting", color: "from-cyan-500/20 to-sky-500/5 text-cyan-600 dark:text-cyan-400" },
  { label: "Campaign", icon: Megaphone, route: "marketing" as RouteId, desc: "Launch a campaign", color: "from-fuchsia-500/20 to-pink-500/5 text-fuchsia-600 dark:text-fuchsia-400" },
  { label: "Ticket", icon: LifeBuoy, route: "support" as RouteId, desc: "Log a support ticket", color: "from-sky-500/20 to-blue-500/5 text-sky-600 dark:text-sky-400" },
  { label: "Product", icon: Package, route: "products" as RouteId, desc: "Add a product", color: "from-emerald-500/20 to-green-500/5 text-emerald-600 dark:text-emerald-400" },
]

export function QuickCreateDialog() {
  const { quickCreateOpen, setQuickCreateOpen, setRoute } = useUIStore()

  return (
    <Dialog open={quickCreateOpen} onOpenChange={setQuickCreateOpen}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>What would you like to create?</DialogTitle>
          <DialogDescription>Choose a record type to get started quickly.</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-2">
          {createItems.map((item) => (
            <button
              key={item.label}
              onClick={() => {
                setRoute(item.route)
                setQuickCreateOpen(false)
                toast.success(`Opening ${item.label} module`)
              }}
              className="group flex items-center gap-3 rounded-xl border border-border bg-card p-3 text-left transition-all hover:border-primary/40 hover:shadow-sm hover:-translate-y-0.5"
            >
              <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${item.color}`}>
                <item.icon className="h-4.5 w-4.5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold">{item.label}</p>
                <p className="text-[11px] text-muted-foreground truncate">{item.desc}</p>
              </div>
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}
