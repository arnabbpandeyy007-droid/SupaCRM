"use client"

import * as React from "react"
import {
  Users, UserPlus, ShieldCheck, Clock, MoreHorizontal, Pencil, UserX,
  Trash2, Mail, Check, X, Crown,
} from "lucide-react"
import { motion } from "framer-motion"
import { toast } from "sonner"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuLabel,
} from "@/components/ui/dropdown-menu"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ModuleContainer } from "@/components/crm/module-container"
import { PageHeader } from "@/components/ui/page-header"
import { StatCard } from "@/components/ui/stat-card"
import { StatusBadge } from "@/components/ui/status-badge"
import { initials, colorFromString, formatRelative } from "@/lib/format"
import { cn } from "@/lib/utils"

interface TeamMember {
  id: string
  name: string
  email: string
  role: string
  department: string
  status: "Active" | "Away" | "Suspended"
  lastActive: string
}

const TEAM: TeamMember[] = [
  { id: "u1", name: "Sarah Chen", email: "sarah@supabuyer.com", role: "Sales Director", department: "Sales", status: "Active", lastActive: new Date(Date.now() - 2 * 60 * 1000).toISOString() },
  { id: "u2", name: "Marcus Reed", email: "marcus@supabuyer.com", role: "Account Executive", department: "Sales", status: "Active", lastActive: new Date(Date.now() - 12 * 60 * 1000).toISOString() },
  { id: "u3", name: "Priya Patel", email: "priya@supabuyer.com", role: "Sales Manager", department: "Sales", status: "Active", lastActive: new Date(Date.now() - 45 * 60 * 1000).toISOString() },
  { id: "u4", name: "Diego Torres", email: "diego@supabuyer.com", role: "SDR Lead", department: "Sales", status: "Active", lastActive: new Date(Date.now() - 90 * 60 * 1000).toISOString() },
  { id: "u5", name: "Aiko Tanaka", email: "aiko@supabuyer.com", role: "Account Manager", department: "Sales", status: "Away", lastActive: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString() },
  { id: "u6", name: "Elena Rodriguez", email: "elena@supabuyer.com", role: "Marketing Manager", department: "Marketing", status: "Active", lastActive: new Date(Date.now() - 8 * 60 * 1000).toISOString() },
  { id: "u7", name: "Jordan Blake", email: "jordan@supabuyer.com", role: "Content Strategist", department: "Marketing", status: "Active", lastActive: new Date(Date.now() - 60 * 60 * 1000).toISOString() },
  { id: "u8", name: "Mei Lin", email: "mei@supabuyer.com", role: "HR Business Partner", department: "HR", status: "Active", lastActive: new Date(Date.now() - 30 * 60 * 1000).toISOString() },
  { id: "u9", name: "Karim Hassan", email: "karim@supabuyer.com", role: "Finance Analyst", department: "Finance", status: "Away", lastActive: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString() },
  { id: "u10", name: "Olivia Park", email: "olivia@supabuyer.com", role: "Revenue Operations", department: "Operations", status: "Active", lastActive: new Date(Date.now() - 20 * 60 * 1000).toISOString() },
]

const PENDING_INVITES = [
  { email: "rafel.silva@supabuyer.com", name: "Rafael Silva", role: "Sales Development Rep", sentAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() },
  { email: "nadia.khan@supabuyer.com", name: "Nadia Khan", role: "Product Marketing Manager", sentAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString() },
]

const ROLES = ["Admin", "Manager", "Sales", "Marketing", "HR", "Finance"] as const
const PERMISSIONS = [
  "View Leads",
  "Edit Leads",
  "View Customers",
  "Edit Customers",
  "View Reports",
  "Manage Campaigns",
  "Manage Users",
  "Manage Settings",
  "View Audit Logs",
  "Export Data",
] as const

// permission matrix: role → set of allowed permissions
const PERMISSION_MATRIX: Record<string, Set<string>> = {
  Admin: new Set(PERMISSIONS),
  Manager: new Set(["View Leads", "Edit Leads", "View Customers", "Edit Customers", "View Reports", "Manage Campaigns", "View Audit Logs", "Export Data"]),
  Sales: new Set(["View Leads", "Edit Leads", "View Customers", "View Reports"]),
  Marketing: new Set(["View Leads", "View Customers", "View Reports", "Manage Campaigns"]),
  HR: new Set(["View Reports", "Manage Users"]),
  Finance: new Set(["View Reports", "View Customers", "Export Data"]),
}

const DEPARTMENTS = ["Sales", "Marketing", "HR", "Finance", "Operations", "Product", "Engineering"]
const ROLE_OPTIONS = ["Sales Director", "Account Executive", "Sales Manager", "SDR Lead", "Account Manager", "Marketing Manager", "HR Business Partner", "Finance Analyst", "Revenue Operations", "Content Strategist", "Admin"]

export function UsersModule() {
  const [members, setMembers] = React.useState<TeamMember[]>(TEAM)
  const [loading, setLoading] = React.useState(true)
  const [inviteOpen, setInviteOpen] = React.useState(false)

  React.useEffect(() => {
    const t = setTimeout(() => setLoading(false), 350)
    return () => clearTimeout(t)
  }, [])

  const stats = React.useMemo(() => ({
    total: members.length,
    active: members.filter((m) => m.status === "Active").length,
    admins: members.filter((m) => m.role.toLowerCase().includes("director") || m.role.toLowerCase().includes("admin")).length,
    pending: PENDING_INVITES.length,
  }), [members])

  const updateStatus = (id: string, status: TeamMember["status"]) => {
    setMembers((ms) => ms.map((m) => (m.id === id ? { ...m, status } : m)))
    toast.success(`Member ${status === "Suspended" ? "suspended" : "set to " + status}`)
  }

  const removeMember = (id: string) => {
    const m = members.find((x) => x.id === id)
    setMembers((ms) => ms.filter((x) => x.id !== id))
    toast.success(`${m?.name || "Member"} removed from team`)
  }

  return (
    <ModuleContainer>
      <PageHeader
        title="Team & Roles"
        description="Manage members, roles, and permissions across your workspace"
        icon={Users}
        actions={
          <Button size="sm" className="gradient-brand text-white shadow-brand gap-1.5" onClick={() => setInviteOpen(true)}>
            <UserPlus className="h-4 w-4" /> Invite Member
          </Button>
        }
      />

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard title="Total Members" value={stats.total} icon={Users} gradient="brand" subtitle="Across all teams" delay={0} />
        <StatCard title="Active Now" value={stats.active} icon={ShieldCheck} gradient="teal" subtitle="Online this hour" delay={0.05} />
        <StatCard title="Admins" value={stats.admins} icon={Crown} gradient="amber" subtitle="Full access" delay={0.1} />
        <StatCard title="Pending Invites" value={stats.pending} icon={Clock} gradient="violet" subtitle="Awaiting acceptance" delay={0.15} />
      </div>

      {/* Team directory */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold">Team Directory</h3>
            <p className="text-xs text-muted-foreground">All members in your organization</p>
          </div>
          <Badge variant="secondary" className="text-[10px]">{members.length} members</Badge>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Card key={i}>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="flex-1 space-y-1.5">
                      <Skeleton className="h-3.5 w-2/3" />
                      <Skeleton className="h-3 w-3/4" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {members.map((m, i) => (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: Math.min(i * 0.04, 0.3) }}
              >
                <Card className="group hover:shadow-md hover:-translate-y-0.5 transition-all duration-300">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="relative shrink-0">
                        <Avatar className="h-11 w-11">
                          <AvatarFallback className={cn("text-xs font-semibold", colorFromString(m.name))}>
                            {initials(m.name)}
                          </AvatarFallback>
                        </Avatar>
                        <span
                          className={cn(
                            "absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-background",
                            m.status === "Active" && "bg-emerald-500",
                            m.status === "Away" && "bg-amber-500",
                            m.status === "Suspended" && "bg-rose-500"
                          )}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <p className="text-sm font-semibold truncate">{m.name}</p>
                          {(m.role.toLowerCase().includes("director") || m.role.toLowerCase().includes("admin")) && (
                            <Crown className="h-3 w-3 text-amber-500 shrink-0" />
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground truncate">{m.email}</p>
                        <div className="mt-2 flex items-center gap-1.5 flex-wrap">
                          <Badge variant="outline" className="text-[10px] py-0 px-1.5">{m.role}</Badge>
                          <Badge variant="secondary" className="text-[10px] py-0 px-1.5">{m.department}</Badge>
                        </div>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-44">
                          <DropdownMenuLabel className="text-xs">{m.name}</DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem><Pencil className="h-3.5 w-3.5 mr-2" /> Edit role</DropdownMenuItem>
                          <DropdownMenuItem><Mail className="h-3.5 w-3.5 mr-2" /> Send message</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => updateStatus(m.id, "Away")}>
                            <Clock className="h-3.5 w-3.5 mr-2" /> Set Away
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-amber-600" onClick={() => updateStatus(m.id, "Suspended")}>
                            <UserX className="h-3.5 w-3.5 mr-2" /> Suspend
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-rose-600" onClick={() => removeMember(m.id)}>
                            <Trash2 className="h-3.5 w-3.5 mr-2" /> Remove
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-border/60 pt-2.5">
                      <StatusBadge
                        tone={m.status === "Active" ? "success" : m.status === "Away" ? "warning" : "danger"}
                        size="sm"
                        dot
                      >
                        {m.status}
                      </StatusBadge>
                      <span className="text-[10px] text-muted-foreground">Last active {formatRelative(m.lastActive)}</span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Pending invites */}
      {PENDING_INVITES.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Clock className="h-4 w-4 text-amber-500" /> Pending Invites
            </CardTitle>
            <CardDescription className="text-xs">Awaiting acceptance</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {PENDING_INVITES.map((inv) => (
              <div key={inv.email} className="flex items-center gap-3 rounded-lg border border-border/60 p-3">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className={cn("text-[10px] font-semibold", colorFromString(inv.name))}>
                    {initials(inv.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium truncate">{inv.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{inv.email} · {inv.role}</p>
                </div>
                <Badge variant="outline" className="text-[10px] text-amber-600 border-amber-500/30">
                  Sent {formatRelative(inv.sentAt)}
                </Badge>
                <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => toast.success(`Invitation resent to ${inv.email}`)}>
                  Resend
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Roles & Permissions matrix */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-primary" /> Roles & Permissions
          </CardTitle>
          <CardDescription className="text-xs">Permission matrix by role</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-y bg-muted/40">
                <tr>
                  <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground sticky left-0 bg-muted/40">
                    Permission
                  </th>
                  {ROLES.map((r) => (
                    <th key={r} className="px-3 py-2.5 text-center text-xs font-semibold uppercase tracking-wide text-muted-foreground whitespace-nowrap">
                      {r}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {PERMISSIONS.map((perm) => (
                  <tr key={perm} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-2.5 text-sm font-medium sticky left-0 bg-card">
                      {perm}
                    </td>
                    {ROLES.map((role) => {
                      const allowed = PERMISSION_MATRIX[role]?.has(perm)
                      return (
                        <td key={role} className="px-3 py-2.5 text-center">
                          {allowed ? (
                            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                              <Check className="h-3 w-3" />
                            </span>
                          ) : (
                            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-muted text-muted-foreground">
                              <X className="h-3 w-3" />
                            </span>
                          )}
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <InviteMemberDialog open={inviteOpen} onOpenChange={setInviteOpen} />
    </ModuleContainer>
  )
}

function InviteMemberDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const [saving, setSaving] = React.useState(false)
  const [form, setForm] = React.useState({ name: "", email: "", role: "Sales Development Rep", department: "Sales" })

  const submit = async () => {
    if (!form.name || !form.email) {
      toast.error("Name and email are required")
      return
    }
    setSaving(true)
    setTimeout(() => {
      toast.success(`Invitation sent to ${form.email}`)
      setForm({ name: "", email: "", role: "Sales Development Rep", department: "Sales" })
      setSaving(false)
      onOpenChange(false)
    }, 600)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Invite Team Member</DialogTitle>
          <DialogDescription>Send an invitation to join your SupaBuyer workspace</DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 py-2">
          <div className="space-y-1.5">
            <Label className="text-xs">Full Name *</Label>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Jane Cooper" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Email *</Label>
            <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="jane@supabuyer.com" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Role</Label>
              <Select value={form.role} onValueChange={(v) => setForm({ ...form, role: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {ROLE_OPTIONS.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Department</Label>
              <Select value={form.department} onValueChange={(v) => setForm({ ...form, department: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {DEPARTMENTS.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={submit} disabled={saving} className="gradient-brand text-white">
            {saving ? "Sending…" : "Send Invitation"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
