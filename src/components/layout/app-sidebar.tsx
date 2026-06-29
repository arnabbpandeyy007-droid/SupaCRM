"use client"

import * as React from "react"
import { Sparkles, ChevronRight, Zap } from "lucide-react"
import { cn } from "@/lib/utils"
import { useUIStore } from "@/lib/store"
import { NAV_GROUPS, type RouteId } from "@/lib/nav"
import { Badge } from "@/components/ui/badge"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { useSidebar } from "@/components/ui/sidebar"

export function AppSidebar() {
  const { route, setRoute } = useUIStore()
  const { state, isMobile, setOpenMobile } = useSidebar()
  const collapsed = state === "collapsed"

  const handleNavigate = (id: RouteId) => {
    setRoute(id)
    // Close the mobile slide-out sheet after selecting a destination
    if (isMobile) setOpenMobile(false)
  }

  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      {/* Brand */}
      <button
        onClick={() => handleNavigate("dashboard")}
        className={cn("flex h-16 items-center gap-2.5 border-b border-sidebar-border px-4 transition-colors hover:bg-sidebar-accent/50", collapsed && "justify-center px-2")}
      >
        <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl gradient-brand shadow-brand">
          <Zap className="h-5 w-5 text-white" fill="white" />
          <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-amber-400 ring-2 ring-sidebar" />
        </div>
        {!collapsed && (
          <div className="min-w-0 text-left">
            <p className="text-sm font-bold leading-tight tracking-tight">SupaBuyer</p>
            <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">CRM Platform</p>
          </div>
        )}
      </button>

      {/* Nav — native scroll (min-h-0 lets the flex item shrink & trigger overflow) */}
      <nav className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-2 py-3">
        <div className="space-y-5">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="space-y-1">
              {!collapsed && (
                <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">
                  {group.label}
                </p>
              )}
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const active = route === item.id
                  const Icon = item.icon
                  const content = (
                    <button
                      onClick={() => handleNavigate(item.id as RouteId)}
                      className={cn(
                        "group relative flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200",
                        collapsed && "justify-center px-2",
                        active
                          ? "bg-primary/10 text-primary"
                          : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
                      )}
                    >
                      {active && (
                        <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full gradient-brand" />
                      )}
                      <Icon className={cn("h-[18px] w-[18px] shrink-0 transition-transform", active && "scale-110")} />
                      {!collapsed && (
                        <>
                          <span className="flex-1 text-left truncate">{item.label}</span>
                          {item.badge && (
                            <Badge variant="secondary" className="h-4 px-1 text-[9px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 border-0">
                              {item.badge}
                            </Badge>
                          )}
                        </>
                      )}
                    </button>
                  )
                  return collapsed ? (
                    <Tooltip key={item.id}>
                      <TooltipTrigger asChild>{content}</TooltipTrigger>
                      <TooltipContent side="right" className="font-medium">
                        {item.label}
                      </TooltipContent>
                    </Tooltip>
                  ) : (
                    <React.Fragment key={item.id}>{content}</React.Fragment>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </nav>

      {/* AI Assistant CTA */}
      <div className={cn("border-t border-sidebar-border p-3", collapsed && "px-2")}>
        {!collapsed ? (
          <button
            onClick={() => useUIStore.getState().setAiOpen(true)}
            className="group relative flex w-full items-center gap-3 overflow-hidden rounded-xl gradient-brand p-3 text-left text-white shadow-brand transition-all hover:shadow-glow"
          >
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.25),transparent_60%)]" />
            <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/20 backdrop-blur-sm">
              <Sparkles className="h-4 w-4" />
            </div>
            <div className="relative min-w-0 flex-1">
              <p className="text-xs font-semibold">AI Assistant</p>
              <p className="text-[10px] text-white/80 truncate">Ask anything, get insights</p>
            </div>
            <ChevronRight className="relative h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </button>
        ) : (
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={() => useUIStore.getState().setAiOpen(true)}
                className="flex h-10 w-full items-center justify-center rounded-xl gradient-brand text-white shadow-brand"
              >
                <Sparkles className="h-5 w-5" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">AI Assistant</TooltipContent>
          </Tooltip>
        )}
      </div>
    </div>
  )
}
