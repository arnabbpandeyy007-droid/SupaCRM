"use client"

import * as React from "react"
import { SidebarProvider, SidebarInset, Sidebar } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { AppHeader } from "@/components/layout/app-header"
import { AppFooter } from "@/components/layout/app-footer"
import { CommandPalette } from "@/components/layout/command-palette"
import { NotificationPanel } from "@/components/layout/notification-panel"
import { AIAssistantPanel } from "@/components/layout/ai-assistant-panel"
import { QuickCreateDialog } from "@/components/layout/quick-create-dialog"
import { ModuleRouter } from "@/components/layout/module-router"
import { TooltipProvider } from "@/components/ui/tooltip"
import { useUIStore } from "@/lib/store"

export default function Home() {
  // Keyboard shortcut for command palette
  React.useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        const { commandOpen, setCommandOpen } = useUIStore.getState()
        setCommandOpen(!commandOpen)
      }
    }
    window.addEventListener("keydown", handler)
    return () => window.removeEventListener("keydown", handler)
  }, [])

  return (
    <TooltipProvider delayDuration={200}>
      <SidebarProvider defaultOpen>
        <div className="flex h-svh w-full overflow-hidden bg-background">
          <Sidebar className="border-r border-sidebar-border" collapsible="icon">
            <AppSidebar />
          </Sidebar>
          <SidebarInset className="flex h-svh flex-col overflow-hidden">
            <AppHeader />
            <main className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
              <div className="mx-auto w-full max-w-[1600px] px-3 py-4 sm:px-5 sm:py-6">
                <ModuleRouter />
              </div>
            </main>
            <AppFooter />
          </SidebarInset>
        </div>
        <CommandPalette />
        <NotificationPanel />
        <AIAssistantPanel />
        <QuickCreateDialog />
      </SidebarProvider>
    </TooltipProvider>
  )
}
