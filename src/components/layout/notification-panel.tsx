"use client"

import * as React from "react"
import { formatDistanceToNow } from "date-fns"
import { Bell, Check, CheckCheck, Trash2, Circle } from "lucide-react"
import { useUIStore } from "@/lib/store"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { useToast } from "@/hooks/use-toast"
import { toast } from "sonner"

interface Notif {
  id: string
  title: string
  message: string
  type: string
  category: string
  read: boolean
  createdAt: string
}

const typeStyles: Record<string, string> = {
  success: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  error: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
  warning: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  info: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
}

export function NotificationPanel() {
  const { notifOpen, setNotifOpen } = useUIStore()
  const [items, setItems] = React.useState<Notif[]>([])

  const load = React.useCallback(async () => {
    try {
      const res = await fetch("/api/notifications")
      if (res.ok) setItems(await res.json())
    } catch {}
  }, [])

  React.useEffect(() => {
    if (notifOpen) load()
  }, [notifOpen, load])

  const markAllRead = async () => {
    setItems((prev) => prev.map((n) => ({ ...n, read: true })))
    toast.success("All notifications marked as read")
    await fetch("/api/notifications/read-all", { method: "POST" }).catch(() => {})
  }

  const markRead = async (id: string) => {
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
    await fetch(`/api/notifications/${id}/read`, { method: "POST" }).catch(() => {})
  }

  const unread = items.filter((n) => !n.read).length

  return (
    <Sheet open={notifOpen} onOpenChange={setNotifOpen}>
      <SheetContent className="w-full sm:max-w-md p-0 flex flex-col">
        <SheetHeader className="px-5 py-4 border-b">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <SheetTitle className="flex items-center gap-2">
                <Bell className="h-4 w-4" /> Notifications
              </SheetTitle>
              {unread > 0 && (
                <Badge className="bg-rose-500 text-white border-0">{unread} new</Badge>
              )}
            </div>
            {unread > 0 && (
              <Button variant="ghost" size="sm" className="h-8 gap-1.5 text-xs" onClick={markAllRead}>
                <CheckCheck className="h-3.5 w-3.5" /> Mark all read
              </Button>
            )}
          </div>
          <SheetDescription className="sr-only">Recent alerts and updates</SheetDescription>
        </SheetHeader>

        <ScrollArea className="flex-1">
          <div className="divide-y">
            {items.length === 0 && (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                  <Bell className="h-6 w-6 text-muted-foreground" />
                </div>
                <p className="mt-3 text-sm font-medium">You're all caught up</p>
                <p className="text-xs text-muted-foreground">No new notifications</p>
              </div>
            )}
            {items.map((n) => (
              <button
                key={n.id}
                onClick={() => markRead(n.id)}
                className={cn(
                  "flex w-full items-start gap-3 px-5 py-3.5 text-left transition-colors hover:bg-muted/50",
                  !n.read && "bg-primary/[0.03]"
                )}
              >
                <div className={cn("mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg", typeStyles[n.type] || typeStyles.info)}>
                  <Circle className="h-3 w-3 fill-current" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold truncate">{n.title}</p>
                    {!n.read && <span className="h-1.5 w-1.5 rounded-full bg-primary shrink-0" />}
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">{n.message}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant="outline" className="text-[9px] py-0 px-1.5">{n.category}</Badge>
                    <span className="text-[10px] text-muted-foreground">
                      {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  )
}
