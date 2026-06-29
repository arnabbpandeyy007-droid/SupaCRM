"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

interface ModuleContainerProps {
  children: React.ReactNode
  className?: string
}

export function ModuleContainer({ children, className }: ModuleContainerProps) {
  return (
    <div className={cn("space-y-5 animate-fade-in-up", className)}>
      {children}
    </div>
  )
}
