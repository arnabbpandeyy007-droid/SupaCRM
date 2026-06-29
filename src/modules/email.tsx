"use client"

import * as React from "react"
import {
  Mail, Plus, Inbox as InboxIcon, Send, FileEdit, Star, Trash2,
  Archive, Reply, Forward, Search, ArrowLeft, StarOff, Paperclip,
  Clock, Tag, MailOpen, MailWarning,
} from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { toast } from "sonner"
import { format, isToday, isYesterday, isThisWeek, isThisYear } from "date-fns"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Skeleton } from "@/components/ui/skeleton"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { ModuleContainer } from "@/components/crm/module-container"
import { PageHeader } from "@/components/ui/page-header"
import { StatusBadge } from "@/components/ui/status-badge"
import { StatCard } from "@/components/ui/stat-card"
import { EmptyState } from "@/components/ui/empty-state"
import { initials, colorFromString } from "@/lib/format"
import { cn } from "@/lib/utils"

type FolderId = "inbox" | "sent" | "drafts" | "starred" | "trash"

interface Email {
  id: string
  folder: FolderId
  from: { name: string; email: string }
  to: { name: string; email: string }
  subject: string
  preview: string
  body: string
  date: string // ISO
  read: boolean
  starred: boolean
  hasAttachment?: boolean
}

const FOLDERS: { id: FolderId; label: string; icon: typeof InboxIcon }[] = [
  { id: "inbox", label: "Inbox", icon: InboxIcon },
  { id: "sent", label: "Sent", icon: Send },
  { id: "drafts", label: "Drafts", icon: FileEdit },
  { id: "starred", label: "Starred", icon: Star },
  { id: "trash", label: "Trash", icon: Trash2 },
]

// ---- Mock email data ----
const MOCK_EMAILS: Email[] = [
  {
    id: "e1",
    folder: "inbox",
    from: { name: "James Anderson", email: "james@acme.io" },
    to: { name: "Sarah Chen", email: "sarah@supabuyer.com" },
    subject: "Re: Pricing for Enterprise plan",
    preview: "Hi Sarah, thanks for sending over the pricing breakdown. Our team has reviewed the proposal and we have a few questions before we can move forward…",
    body: "Hi Sarah,\n\nThanks for sending over the pricing breakdown. Our team has reviewed the proposal and we have a few questions before we can move forward:\n\n1. Can you walk us through the difference between the Growth and Enterprise tiers?\n2. Is there any flexibility on the annual commitment?\n3. What does onboarding look like in practice — hours, timeline, dedicated CSM?\n\nHappy to jump on a quick call this week if that's easier.\n\nBest,\nJames Anderson\nVP Sales, Acme",
    date: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
    read: false,
    starred: true,
    hasAttachment: true,
  },
  {
    id: "e2",
    folder: "inbox",
    from: { name: "Priya Patel", email: "priya@supabuyer.com" },
    to: { name: "Sarah Chen", email: "sarah@supabuyer.com" },
    subject: "Q4 pipeline review — agenda attached",
    preview: "Hey Sarah, attaching the agenda for tomorrow's pipeline review. Want to make sure we cover the Acme and Globex deals in depth…",
    body: "Hey Sarah,\n\nAttaching the agenda for tomorrow's pipeline review. Want to make sure we cover the Acme and Globex deals in depth.\n\nKey topics:\n- Forecast vs target for Q4\n- At-risk deals and recovery plans\n- Top 5 deals likely to close this month\n\nSee you at 10am!\nPriya",
    date: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    read: false,
    starred: false,
  },
  {
    id: "e3",
    folder: "inbox",
    from: { name: "Marcus Reed", email: "marcus@supabuyer.com" },
    to: { name: "Sarah Chen", email: "sarah@supabuyer.com" },
    subject: "Globex contract — redlined version",
    preview: "Legal sent back the redlined contract. Couple of small changes on the SLA section that we should review before sending back…",
    body: "Sarah,\n\nLegal sent back the redlined contract. Couple of small changes on the SLA section that we should review before sending back.\n\nMain changes:\n- 99.9% uptime → 99.95% uptime\n- 4-hour response → 2-hour response for P1\n- Added data residency clause\n\nLet's sync on this tomorrow morning.\n\nMarcus",
    date: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    read: true,
    starred: false,
    hasAttachment: true,
  },
  {
    id: "e4",
    folder: "inbox",
    from: { name: "Aiko Tanaka", email: "aiko@supabuyer.com" },
    to: { name: "Sarah Chen", email: "sarah@supabuyer.com" },
    subject: "Customer health check — 3 accounts flagged",
    preview: "Ran the weekly health check and 3 accounts moved into the yellow zone. Want to get ahead of these before they go red…",
    body: "Hi Sarah,\n\nRan the weekly health check and 3 accounts moved into the yellow zone:\n\n1. Hooli — support ticket volume up 3x\n2. Initech — login activity down 40%\n3. Pied Piper — last contacted 21 days ago\n\nWant to get ahead of these before they go red. I'll draft outreach for each.\n\nAiko",
    date: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(),
    read: true,
    starred: true,
  },
  {
    id: "e5",
    folder: "inbox",
    from: { name: "Diego Torres", email: "diego@supabuyer.com" },
    to: { name: "Sarah Chen", email: "sarah@supabuyer.com" },
    subject: "New lead from LinkedIn — high intent",
    preview: "Just had a great conversation with a Director of Ops at Soylent. They're evaluating CRMs and we're on the shortlist of 3…",
    body: "Sarah,\n\nJust had a great conversation with a Director of Ops at Soylent. They're evaluating CRMs and we're on the shortlist of 3 (us, HubSpot, Zoho).\n\nTimeline: decision by end of month\nBudget: $80k/year approved\nKey concern: migration from their current tool\n\nI'll create a lead and assign to myself. Can you help pressure-test the migration story?\n\nDiego",
    date: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(),
    read: true,
    starred: false,
  },
  {
    id: "e6",
    folder: "inbox",
    from: { name: "notifications@stripe.com", email: "notifications@stripe.com" },
    to: { name: "Sarah Chen", email: "sarah@supabuyer.com" },
    subject: "Invoice paid: $24,500 from Globex Corp",
    preview: "You've received a payment of $24,500.00 USD from Globex Corp. The funds will be deposited into your bank account within 2 business days…",
    body: "Payment received\n\nAmount: $24,500.00 USD\nFrom: Globex Corp\nInvoice: INV-2024-0412\n\nThe funds will be deposited into your bank account within 2 business days.\n\nView receipt in your Stripe dashboard.",
    date: new Date(Date.now() - 1000 * 60 * 60 * 30).toISOString(),
    read: true,
    starred: false,
  },
  {
    id: "e7",
    folder: "inbox",
    from: { name: "Lisa Wong", email: "lisa@hooli.com" },
    to: { name: "Sarah Chen", email: "sarah@supabuyer.com" },
    subject: "Question about API rate limits",
    preview: "Hi Sarah, our engineering team is hitting the API rate limit more frequently since the new integration went live. Can we discuss options…",
    body: "Hi Sarah,\n\nOur engineering team is hitting the API rate limit more frequently since the new integration went live. We're currently on the Business plan.\n\nCan we discuss options? Either an upgrade or a custom rate limit would work.\n\nThanks,\nLisa Wong\nEngineering Manager, Hooli",
    date: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    read: true,
    starred: false,
  },
  {
    id: "e8",
    folder: "sent",
    from: { name: "Sarah Chen", email: "sarah@supabuyer.com" },
    to: { name: "James Anderson", email: "james@acme.io" },
    subject: "Pricing breakdown for Enterprise plan",
    preview: "Hi James, as discussed on the call yesterday, here's the detailed pricing breakdown for the Enterprise plan…",
    body: "Hi James,\n\nAs discussed on the call yesterday, here's the detailed pricing breakdown for the Enterprise plan:\n\n- 50 seats @ $89/seat/mo = $4,450/mo\n- Annual commit: 12 months\n- Discount: 15% (annual prepay)\n- Net total: $45,390/year\n\nOnboarding: $8,000 one-time\nCSM: Included\n\nLet me know if you have any questions!\n\nSarah",
    date: new Date(Date.now() - 1000 * 60 * 60 * 50).toISOString(),
    read: true,
    starred: false,
    hasAttachment: true,
  },
  {
    id: "e9",
    folder: "sent",
    from: { name: "Sarah Chen", email: "sarah@supabuyer.com" },
    to: { name: "Lisa Wong", email: "lisa@hooli.com" },
    subject: "Re: Question about API rate limits",
    preview: "Hi Lisa, thanks for reaching out. Let's hop on a call this week to discuss the best path forward — I have a couple of options…",
    body: "Hi Lisa,\n\nThanks for reaching out. Let's hop on a call this week to discuss the best path forward — I have a couple of options:\n\n1. Upgrade to Enterprise (custom rate limits)\n2. Add the API add-on pack (+$500/mo)\n\nI'll send some calendar invites.\n\nSarah",
    date: new Date(Date.now() - 1000 * 60 * 60 * 46).toISOString(),
    read: true,
    starred: false,
  },
  {
    id: "e10",
    folder: "drafts",
    from: { name: "Sarah Chen", email: "sarah@supabuyer.com" },
    to: { name: "Diego Torres", email: "diego@supabuyer.com" },
    subject: "Re: New lead from LinkedIn — high intent",
    preview: "Diego, great find. Let's put together a custom migration deck — I'll pull the case study from the Hooli migration last quarter…",
    body: "Diego,\n\nGreat find. Let's put together a custom migration deck — I'll pull the case study from the Hooli migration last quarter and we can review before the call.\n\nA few things to nail down:\n- Current tool (need to confirm)\n- Data volume estimate\n- Integration requirements\n\nLet's sync tomorrow.\n\nSarah",
    date: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    read: true,
    starred: false,
  },
  {
    id: "e11",
    folder: "trash",
    from: { name: "marketing-newsletter@example.com", email: "marketing-newsletter@example.com" },
    to: { name: "Sarah Chen", email: "sarah@supabuyer.com" },
    subject: "5 tips for sales teams in 2024",
    preview: "Boost your team's productivity with these 5 proven sales strategies used by top-performing teams…",
    body: "5 tips for sales teams in 2024\n\n1. Personalize outreach at scale\n2. Use AI for call summaries\n3. Track leading indicators\n4. Optimize for velocity\n5. Invest in coaching",
    date: new Date(Date.now() - 1000 * 60 * 60 * 96).toISOString(),
    read: true,
    starred: false,
  },
]

function folderEmails(emails: Email[], folder: FolderId): Email[] {
  if (folder === "starred") return emails.filter((e) => e.starred && e.folder !== "trash")
  return emails.filter((e) => e.folder === folder)
}

function formatEmailDate(date: string | Date): string {
  const d = typeof date === "string" ? new Date(date) : date
  if (isToday(d)) return format(d, "h:mm a")
  if (isYesterday(d)) return "Yesterday"
  if (isThisWeek(d)) return format(d, "EEEE")
  if (isThisYear(d)) return format(d, "MMM d")
  return format(d, "MMM d, yyyy")
}

export function EmailModule() {
  const [emails, setEmails] = React.useState<Email[]>(MOCK_EMAILS)
  const [loading, setLoading] = React.useState(true)
  const [folder, setFolder] = React.useState<FolderId>("inbox")
  const [selectedId, setSelectedId] = React.useState<string | null>(null)
  const [search, setSearch] = React.useState("")
  const [composeOpen, setComposeOpen] = React.useState(false)
  const [mobilePane, setMobilePane] = React.useState<"list" | "preview">("list")

  React.useEffect(() => {
    // Simulate fetch
    const t = setTimeout(() => setLoading(false), 350)
    return () => clearTimeout(t)
  }, [])

  const folderList = React.useMemo(() => folderEmails(emails, folder), [emails, folder])

  const filteredList = React.useMemo(() => {
    if (!search.trim()) return folderList
    const q = search.toLowerCase()
    return folderList.filter((e) =>
      e.subject.toLowerCase().includes(q) ||
      e.from.name.toLowerCase().includes(q) ||
      e.preview.toLowerCase().includes(q)
    )
  }, [folderList, search])

  const selected = React.useMemo(
    () => emails.find((e) => e.id === selectedId) || null,
    [emails, selectedId]
  )

  // Mark as read when opened
  React.useEffect(() => {
    if (selectedId && selected && !selected.read) {
      setEmails((es) => es.map((e) => (e.id === selectedId ? { ...e, read: true } : e)))
    }
  }, [selectedId, selected])

  // Stats
  const inboxUnread = emails.filter((e) => e.folder === "inbox" && !e.read).length
  const sentCount = emails.filter((e) => e.folder === "sent").length
  const draftsCount = emails.filter((e) => e.folder === "drafts").length

  const counts: Record<FolderId, number> = {
    inbox: emails.filter((e) => e.folder === "inbox" && !e.read).length,
    sent: emails.filter((e) => e.folder === "sent").length,
    drafts: emails.filter((e) => e.folder === "drafts").length,
    starred: emails.filter((e) => e.starred && e.folder !== "trash").length,
    trash: emails.filter((e) => e.folder === "trash").length,
  }

  const toggleStar = (id: string) => {
    setEmails((es) => es.map((e) => (e.id === id ? { ...e, starred: !e.starred } : e)))
    toast.success(selected?.starred ? "Removed from starred" : "Added to starred")
  }

  const archive = (id: string) => {
    setEmails((es) => es.filter((e) => e.id !== id))
    if (selectedId === id) {
      setSelectedId(null)
      setMobilePane("list")
    }
    toast.success("Email archived")
  }

  const openEmail = (email: Email) => {
    setSelectedId(email.id)
    setMobilePane("preview")
  }

  return (
    <ModuleContainer>
      <PageHeader
        title="Email"
        description="Mock mailbox with inbox, sent, drafts, and more"
        icon={Mail}
        actions={
          <Button size="sm" className="gradient-brand text-white shadow-brand gap-1.5" onClick={() => setComposeOpen(true)}>
            <Plus className="h-4 w-4" /> Compose
          </Button>
        }
      />

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <StatCard title="Unread" value={inboxUnread} icon={MailWarning} subtitle="In inbox" gradient="rose" delay={0} />
        <StatCard title="Sent" value={sentCount} icon={Send} subtitle="This period" gradient="brand" delay={0.05} />
        <StatCard title="Drafts" value={draftsCount} icon={FileEdit} subtitle="Pending send" gradient="amber" delay={0.1} />
      </div>

      {/* 3-pane layout */}
      <div className="grid gap-4 lg:grid-cols-[200px_minmax(0,1fr)_minmax(0,1.4fr)]">
        {/* Folder pane */}
        <Card className="lg:h-fit">
          <CardContent className="p-2">
            <nav className="flex flex-row gap-1 overflow-x-auto lg:flex-col lg:overflow-visible scrollbar-none">
              {FOLDERS.map((f) => {
                const Icon = f.icon
                const isActive = folder === f.id
                const count = counts[f.id]
                return (
                  <button
                    key={f.id}
                    onClick={() => {
                      setFolder(f.id)
                      setSelectedId(null)
                      setMobilePane("list")
                    }}
                    className={cn(
                      "flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors whitespace-nowrap shrink-0 lg:w-full",
                      isActive
                        ? "bg-primary/10 text-primary font-medium"
                        : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="flex-1 text-left">{f.label}</span>
                    {count > 0 && (
                      <Badge
                        variant={isActive ? "default" : "secondary"}
                        className={cn(
                          "text-[10px] h-4 px-1.5 tabular-nums",
                          isActive && f.id === "inbox" && "gradient-brand text-white border-0"
                        )}
                      >
                        {count}
                      </Badge>
                    )}
                  </button>
                )
              })}
            </nav>
          </CardContent>
        </Card>

        {/* Email list pane */}
        <Card
          className={cn(
            "flex flex-col",
            mobilePane === "preview" && "hidden lg:flex"
          )}
        >
          <div className="border-b border-border/60 p-3">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={`Search ${folder}…`}
                className="pl-9 h-9"
              />
            </div>
          </div>
          <ScrollArea className="h-[520px] lg:h-[560px]">
            <div className="divide-y divide-border/60">
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="p-3">
                    <div className="flex gap-3">
                      <Skeleton className="h-9 w-9 rounded-full" />
                      <div className="flex-1 space-y-1.5">
                        <Skeleton className="h-3 w-1/2" />
                        <Skeleton className="h-3 w-3/4" />
                        <Skeleton className="h-2 w-full" />
                      </div>
                    </div>
                  </div>
                ))
              ) : filteredList.length === 0 ? (
                <EmptyState
                  icon={Mail}
                  title="No emails"
                  description={search ? "No emails match your search." : `Nothing in ${folder}.`}
                />
              ) : (
                filteredList.map((email) => (
                  <EmailListItem
                    key={email.id}
                    email={email}
                    active={email.id === selectedId}
                    onClick={() => openEmail(email)}
                  />
                ))
              )}
            </div>
          </ScrollArea>
        </Card>

        {/* Preview pane */}
        <Card
          className={cn(
            "flex flex-col",
            mobilePane === "list" && "hidden lg:flex"
          )}
        >
          {selected ? (
            <EmailPreview
              email={selected}
              onBack={() => setMobilePane("list")}
              onStar={() => toggleStar(selected.id)}
              onArchive={() => archive(selected.id)}
              onReply={() => setComposeOpen(true)}
            />
          ) : (
            <EmptyState
              icon={MailOpen}
              title="Select an email"
              description="Pick an email from the list to preview its contents."
              className="h-[520px] lg:h-[560px]"
            />
          )}
        </Card>
      </div>

      <ComposeDialog
        open={composeOpen}
        onOpenChange={setComposeOpen}
        defaultTo={selected?.from.email || ""}
        defaultSubject={selected ? `Re: ${selected.subject}` : ""}
      />
    </ModuleContainer>
  )
}

function EmailListItem({ email, active, onClick }: { email: Email; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex w-full items-start gap-3 p-3 text-left transition-colors hover:bg-muted/40",
        active && "bg-primary/5",
        !email.read && "bg-primary/[0.03]"
      )}
    >
      <Avatar className="h-9 w-9 shrink-0">
        <AvatarFallback className={cn("text-[10px] font-semibold", colorFromString(email.from.name))}>
          {initials(email.from.name)}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span className={cn("text-xs truncate", email.read ? "font-medium text-foreground" : "font-bold text-foreground")}>
            {email.from.name}
          </span>
          <span className="text-[10px] text-muted-foreground shrink-0 tabular-nums">{formatEmailDate(email.date)}</span>
        </div>
        <p className={cn("text-xs truncate mt-0.5", email.read ? "text-foreground/80" : "font-semibold text-foreground")}>
          {email.subject}
        </p>
        <p className="text-[11px] text-muted-foreground line-clamp-1 mt-0.5">{email.preview}</p>
        <div className="mt-1 flex items-center gap-1.5">
          {!email.read && <span className="h-2 w-2 rounded-full bg-primary" />}
          {email.starred && <Star className="h-3 w-3 fill-amber-400 text-amber-400" />}
          {email.hasAttachment && <Paperclip className="h-3 w-3 text-muted-foreground" />}
        </div>
      </div>
    </button>
  )
}

function EmailPreview({
  email, onBack, onStar, onArchive, onReply,
}: {
  email: Email
  onBack: () => void
  onStar: () => void
  onArchive: () => void
  onReply: () => void
}) {
  return (
    <>
      {/* Preview header */}
      <div className="flex items-center gap-1 border-b border-border/60 p-3">
        <Button variant="ghost" size="icon" className="h-8 w-8 lg:hidden" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="ml-auto flex items-center gap-0.5">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onStar} title={email.starred ? "Unstar" : "Star"}>
            {email.starred ? <Star className="h-4 w-4 fill-amber-400 text-amber-400" /> : <StarOff className="h-4 w-4" />}
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onArchive} title="Archive">
            <Archive className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8" title="Delete">
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 sm:p-5">
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
          >
            <h2 className="text-base sm:text-lg font-bold leading-snug">{email.subject}</h2>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              {email.hasAttachment && (
                <StatusBadge tone="info" size="sm">
                  <Paperclip className="h-2.5 w-2.5" /> Attachment
                </StatusBadge>
              )}
              <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                <Clock className="h-2.5 w-2.5" />
                {format(new Date(email.date), "MMM d, yyyy 'at' h:mm a")}
              </span>
            </div>

            {/* From/To */}
            <div className="mt-4 flex items-start gap-3">
              <Avatar className="h-10 w-10 shrink-0">
                <AvatarFallback className={cn("text-xs font-semibold", colorFromString(email.from.name))}>
                  {initials(email.from.name)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-2">
                  <span className="text-sm font-semibold">{email.from.name}</span>
                  <span className="text-xs text-muted-foreground truncate">&lt;{email.from.email}&gt;</span>
                </div>
                <div className="mt-0.5 text-xs text-muted-foreground">
                  to <span className="text-foreground/80">{email.to.name}</span>{" "}
                  <span className="text-muted-foreground/70">&lt;{email.to.email}&gt;</span>
                </div>
              </div>
              <Button variant="outline" size="sm" className="h-7 text-xs gap-1.5 shrink-0">
                <Tag className="h-3 w-3" /> Label
              </Button>
            </div>

            {/* Body */}
            <div className="mt-5 whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
              {email.body}
            </div>

            {email.hasAttachment && (
              <div className="mt-5 flex items-center gap-2 rounded-lg border border-border/60 bg-muted/30 p-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Paperclip className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium truncate">attachment.pdf</p>
                  <p className="text-[10px] text-muted-foreground">245 KB · PDF</p>
                </div>
                <Button variant="ghost" size="sm" className="h-7 text-xs">Download</Button>
              </div>
            )}
          </motion.div>
        </div>
      </ScrollArea>

      {/* Footer actions */}
      <div className="flex items-center gap-2 border-t border-border/60 p-3">
        <Button size="sm" className="gradient-brand text-white shadow-brand gap-1.5" onClick={onReply}>
          <Reply className="h-4 w-4" /> Reply
        </Button>
        <Button variant="outline" size="sm" className="gap-1.5">
          <Forward className="h-4 w-4" /> Forward
        </Button>
        <Button variant="ghost" size="sm" className="ml-auto gap-1.5" onClick={onArchive}>
          <Archive className="h-4 w-4" /> Archive
        </Button>
      </div>
    </>
  )
}

function ComposeDialog({
  open, onOpenChange, defaultTo, defaultSubject,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  defaultTo: string
  defaultSubject: string
}) {
  const [saving, setSaving] = React.useState(false)
  const [form, setForm] = React.useState({
    to: "",
    subject: "",
    body: "",
  })

  React.useEffect(() => {
    if (open) {
      setForm({ to: defaultTo, subject: defaultSubject, body: "" })
    }
  }, [open, defaultTo, defaultSubject])

  const submit = async () => {
    if (!form.to.trim() || !form.subject.trim()) {
      toast.error("Recipient and subject are required")
      return
    }
    setSaving(true)
    try {
      // Simulate sending
      await new Promise((r) => setTimeout(r, 600))
      toast.success("Email sent", { description: `To: ${form.to}` })
      onOpenChange(false)
    } catch {
      toast.error("Failed to send email")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Compose Email</DialogTitle>
          <DialogDescription>Send a new message</DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 py-2">
          <div className="space-y-1.5">
            <Label className="text-xs">To *</Label>
            <Input
              value={form.to}
              onChange={(e) => setForm({ ...form, to: e.target.value })}
              placeholder="recipient@example.com"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Subject *</Label>
            <Input
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              placeholder="Subject of the email"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Body</Label>
            <Textarea
              value={form.body}
              onChange={(e) => setForm({ ...form, body: e.target.value })}
              placeholder="Write your message…"
              rows={8}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={submit} disabled={saving} className="gradient-brand text-white">
            {saving ? "Sending…" : "Send Email"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
