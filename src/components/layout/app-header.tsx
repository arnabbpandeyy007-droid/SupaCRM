"use client"

import * as React from "react"
import { useTheme } from "next-themes"
import {
  Search,
  Bell,
  Sun,
  Moon,
  Plus,
  Command as CommandIcon,
  Sparkles,
  HelpCircle,
  Menu,
} from "lucide-react"
import { useUIStore } from "@/lib/store"
import { getNavItem } from "@/lib/nav"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { useSidebar } from "@/components/ui/sidebar"
import { cn } from "@/lib/utils"

export function AppHeader() {
  const { setTheme, theme } = useTheme()
  const { route, setCommandOpen, setNotifOpen, setAiOpen, setQuickCreateOpen } = useUIStore()
  const { toggleSidebar } = useSidebar()
  const navItem = getNavItem(route)
  const [mounted, setMounted] = React.useState(false)
  React.useEffect(() => setMounted(true), [])

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-border/60 bg-background/80 px-3 backdrop-blur-xl sm:px-4">
      {/* Sidebar toggle — works for both mobile (slide-out) and desktop (collapse) */}
      <Button variant="ghost" size="icon" className="h-9 w-9 shrink-0" onClick={toggleSidebar} aria-label="Toggle sidebar">
        <Menu className="h-5 w-5" />
      </Button>

      {/* Page title */}
      <div className="hidden md:flex items-center gap-2 min-w-0">
        {navItem && (
          <>
            <navItem.icon className="h-4 w-4 text-primary shrink-0" />
            <span className="text-sm font-semibold truncate">{navItem.label}</span>
          </>
        )}
      </div>

      {/* Search / Command */}
      <button
        onClick={() => setCommandOpen(true)}
        className="group relative flex h-9 min-w-0 flex-1 items-center gap-2 rounded-lg border border-border bg-muted/50 px-3 text-sm text-foreground/70 transition-all hover:border-primary/40 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 sm:flex-none sm:max-w-md md:ml-4"
      >
        <Search className="h-4 w-4 shrink-0" />
        <span className="flex-1 text-left truncate">Search or jump to…</span>
        <kbd className="hidden sm:inline-flex h-5 items-center gap-0.5 rounded border border-border bg-background px-1 text-[10px] font-medium text-muted-foreground">
          <CommandIcon className="h-2.5 w-2.5" />K
        </kbd>
      </button>

      {/* Actions */}
      <div className="flex items-center gap-1 shrink-0 sm:ml-auto md:ml-2">
        {/* Quick create */}
        <Button
          size="sm"
          className="hidden sm:inline-flex h-9 gap-1.5 gradient-brand text-white shadow-brand hover:opacity-90"
          onClick={() => setQuickCreateOpen(true)}
        >
          <Plus className="h-4 w-4" />
          <span className="hidden md:inline">Create</span>
        </Button>

        {/* AI */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" className="h-9 w-9 relative" onClick={() => setAiOpen(true)}>
              <Sparkles className="h-[18px] w-[18px] text-amber-500" />
              <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>AI Assistant</TooltipContent>
        </Tooltip>

        {/* Notifications */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" className="h-9 w-9 relative" onClick={() => setNotifOpen(true)}>
              <Bell className="h-[18px] w-[18px]" />
              <span className="absolute right-1 top-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-background" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Notifications</TooltipContent>
        </Tooltip>

        {/* Theme */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
              {mounted && theme === "dark" ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
            </Button>
          </TooltipTrigger>
          <TooltipContent>Toggle theme</TooltipContent>
        </Tooltip>

        {/* Help */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" className="h-9 w-9 hidden lg:flex">
              <HelpCircle className="h-[18px] w-[18px]" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Help & Docs</TooltipContent>
        </Tooltip>

        {/* Profile */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="ml-1 flex items-center gap-2.5 rounded-lg p-1 pr-2.5 transition-colors hover:bg-muted">
              <Avatar className="h-8 w-8 border border-border shrink-0">
                <AvatarFallback className="gradient-brand text-white text-xs font-semibold">SC</AvatarFallback>
              </Avatar>
              <div className="hidden lg:block text-left py-0.5">
                <p className="text-xs font-semibold leading-tight">Sarah Chen</p>
                <p className="text-[10px] text-muted-foreground leading-tight mt-0.5">Sales Director</p>
              </div>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <div className="flex flex-col">
                <span className="text-sm font-semibold">Sarah Chen</span>
                <span className="text-xs text-muted-foreground font-normal">sarah@supabuyer.com</span>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>My Profile</DropdownMenuItem>
            <DropdownMenuItem>Workspace Settings</DropdownMenuItem>
            <DropdownMenuItem>API & Webhooks</DropdownMenuItem>
            <DropdownMenuItem>Billing & Plan</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-rose-600 dark:text-rose-400">Sign out</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
