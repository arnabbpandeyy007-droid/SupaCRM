"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const toneVariants = cva(
  "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap",
  {
    variants: {
      tone: {
        success: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20",
        warning: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20",
        danger: "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/20",
        info: "bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/20",
        neutral: "bg-muted text-muted-foreground border-border",
        brand: "bg-primary/10 text-primary border-primary/20",
      },
      size: {
        sm: "px-1.5 py-0 text-[10px]",
        md: "px-2 py-0.5 text-xs",
        lg: "px-2.5 py-1 text-sm",
      },
    },
    defaultVariants: { tone: "neutral", size: "md" },
  }
)

export interface StatusBadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof toneVariants> {
  tone?: "success" | "warning" | "danger" | "info" | "neutral" | "brand"
  dot?: boolean
}

export function StatusBadge({
  className,
  tone,
  size,
  dot,
  children,
  ...props
}: StatusBadgeProps) {
  return (
    <span className={cn(toneVariants({ tone, size }), className)} {...props}>
      {dot && (
        <span
          className={cn(
            "h-1.5 w-1.5 rounded-full",
            tone === "success" && "bg-emerald-500",
            tone === "warning" && "bg-amber-500",
            tone === "danger" && "bg-rose-500",
            tone === "info" && "bg-sky-500",
            tone === "neutral" && "bg-muted-foreground",
            tone === "brand" && "bg-primary"
          )}
        />
      )}
      {children}
    </span>
  )
}
