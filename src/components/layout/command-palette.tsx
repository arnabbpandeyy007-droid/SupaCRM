"use client"

import * as React from "react"
import {
  Search,
  Plus,
  Users,
  Target,
  UserCircle,
  FileText,
  ListTodo,
  CalendarDays,
  Megaphone,
  LifeBuoy,
  Package,
  Sparkles,
  ArrowRight,
} from "lucide-react"
import { useUIStore } from "@/lib/store"
import { ALL_NAV_ITEMS, type RouteId } from "@/lib/nav"
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command"

const quickActions = [
  { label: "New Lead", icon: Users, route: "leads" as RouteId, hint: "Create lead" },
  { label: "New Opportunity", icon: Target, route: "opportunities" as RouteId, hint: "Create deal" },
  { label: "New Customer", icon: UserCircle, route: "customers" as RouteId, hint: "Create customer" },
  { label: "New Quotation", icon: FileText, route: "quotations" as RouteId, hint: "Create quote" },
  { label: "New Task", icon: ListTodo, route: "tasks" as RouteId, hint: "Create task" },
  { label: "Schedule Meeting", icon: CalendarDays, route: "calendar" as RouteId, hint: "Add event" },
  { label: "New Campaign", icon: Megaphone, route: "marketing" as RouteId, hint: "Create campaign" },
  { label: "New Ticket", icon: LifeBuoy, route: "support" as RouteId, hint: "Create ticket" },
  { label: "New Product", icon: Package, route: "products" as RouteId, hint: "Add product" },
]

export function CommandPalette() {
  const { commandOpen, setCommandOpen, setRoute, setAiOpen } = useUIStore()

  const run = (route: RouteId) => {
    setRoute(route)
    setCommandOpen(false)
  }

  return (
    <CommandDialog open={commandOpen} onOpenChange={setCommandOpen}>
      <CommandInput placeholder="Search modules, create records, run actions…" />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>

        <CommandGroup heading="Quick Actions">
          {quickActions.map((a) => (
            <CommandItem key={a.label} value={`${a.label} ${a.hint}`} onSelect={() => run(a.route)}>
              <div className="flex h-6 w-6 items-center justify-center rounded-md bg-primary/10">
                <a.icon className="h-3.5 w-3.5 text-primary" />
              </div>
              <span className="font-medium">{a.label}</span>
              <span className="ml-auto text-xs text-muted-foreground">{a.hint}</span>
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Navigate">
          {ALL_NAV_ITEMS.map((item) => (
            <CommandItem key={item.id} value={`${item.label} ${item.description}`} onSelect={() => run(item.id)}>
              <item.icon className="h-4 w-4 text-muted-foreground" />
              <span>{item.label}</span>
              <span className="ml-auto text-xs text-muted-foreground truncate max-w-[200px]">{item.description}</span>
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="AI">
          <CommandItem
            value="ask ai assistant insights"
            onSelect={() => {
              setCommandOpen(false)
              setAiOpen(true)
            }}
          >
            <div className="flex h-6 w-6 items-center justify-center rounded-md gradient-brand">
              <Sparkles className="h-3.5 w-3.5 text-white" />
            </div>
            <span className="font-medium">Ask AI Assistant</span>
            <ArrowRight className="ml-auto h-3.5 w-3.5 text-muted-foreground" />
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  )
}
