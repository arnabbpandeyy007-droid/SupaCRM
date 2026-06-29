"use client"

import * as React from "react"
import { Zap, Heart } from "lucide-react"
import { useUIStore } from "@/lib/store"
import { getNavItem } from "@/lib/nav"
import { Badge } from "@/components/ui/badge"

export function AppFooter() {
  const { route } = useUIStore()
  const item = getNavItem(route)
  return (
    <footer className="mt-auto border-t border-border/60 bg-background/60 backdrop-blur-sm">
      <div className="flex flex-col items-center justify-between gap-2 px-4 py-3 text-xs text-muted-foreground sm:flex-row">
        <div className="flex items-center gap-2">
          <div className="flex h-5 w-5 items-center justify-center rounded gradient-brand">
            <Zap className="h-3 w-3 text-white" fill="white" />
          </div>
          <span className="font-medium text-foreground">SupaBuyer CRM</span>
          <Badge variant="outline" className="text-[9px] py-0 px-1.5">v3.2.0</Badge>
          {item && (
            <>
              <span className="text-muted-foreground/50">·</span>
              <span>{item.label}</span>
            </>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <span>Enterprise Edition</span>
          <span className="text-muted-foreground/50">·</span>
          <span className="flex items-center gap-1">
            Built with <Heart className="h-3 w-3 fill-rose-500 text-rose-500" /> by SupaBuyer
          </span>
        </div>
      </div>
    </footer>
  )
}
