"use client"

import * as React from "react"
import {
  Settings as SettingsIcon, Building2, Palette, Bell, Shield, Plug, Webhook,
  Database, Save, Upload, Check, RefreshCw, Plus, Trash2, Eye, EyeOff,
  Moon, Sun, Copy, KeyRound, Clock, Cloud,
} from "lucide-react"
import { motion } from "framer-motion"
import { toast } from "sonner"
import { useTheme } from "next-themes"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ModuleContainer } from "@/components/crm/module-container"
import { PageHeader } from "@/components/ui/page-header"
import { cn } from "@/lib/utils"

const TABS = [
  { value: "company", label: "Company", icon: Building2 },
  { value: "branding", label: "Branding", icon: Palette },
  { value: "notifications", label: "Notifications", icon: Bell },
  { value: "security", label: "Security", icon: Shield },
  { value: "integrations", label: "Integrations", icon: Plug },
  { value: "api", label: "API & Webhooks", icon: Webhook },
  { value: "backup", label: "Backup", icon: Database },
] as const

const INTEGRATIONS = [
  { name: "SupaBuyer Marketplace", desc: "Unified commerce catalog", connected: true, color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" },
  { name: "SupaBuyer Invoice", desc: "GST-compliant invoicing", connected: true, color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" },
  { name: "SupaBuyer Inventory", desc: "Stock & warehouse sync", connected: true, color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" },
  { name: "SupaBuyer HR", desc: "People & payroll", connected: false, color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" },
  { name: "Google Workspace", desc: "Gmail, Calendar, Drive", connected: true, color: "bg-rose-500/10 text-rose-600 dark:text-rose-400" },
  { name: "Microsoft 365", desc: "Outlook & Teams", connected: false, color: "bg-sky-500/10 text-sky-600 dark:text-sky-400" },
  { name: "WhatsApp Business", desc: "Send messages & media", connected: true, color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" },
  { name: "Stripe", desc: "Accept payments online", connected: true, color: "bg-violet-500/10 text-violet-600 dark:text-violet-400" },
  { name: "Razorpay", desc: "Indian payment gateway", connected: false, color: "bg-sky-500/10 text-sky-600 dark:text-sky-400" },
  { name: "PayPal", desc: "Global payments", connected: false, color: "bg-sky-500/10 text-sky-600 dark:text-sky-400" },
  { name: "Twilio", desc: "SMS & voice messaging", connected: false, color: "bg-rose-500/10 text-rose-600 dark:text-rose-400" },
  { name: "Slack", desc: "Team collaboration", connected: true, color: "bg-amber-500/10 text-amber-600 dark:text-amber-400" },
  { name: "Zoom", desc: "Video conferencing", connected: false, color: "bg-sky-500/10 text-sky-600 dark:text-sky-400" },
  { name: "Microsoft Teams", desc: "Chat & meetings", connected: false, color: "bg-violet-500/10 text-violet-600 dark:text-violet-400" },
]

const BRAND_SWATCHES = [
  { name: "Emerald", value: "emerald", color: "bg-emerald-500" },
  { name: "Amber", value: "amber", color: "bg-amber-500" },
  { name: "Violet", value: "violet", color: "bg-violet-500" },
  { name: "Rose", value: "rose", color: "bg-rose-500" },
]

const NOTIF_EVENTS = [
  { key: "new_lead", label: "New lead assigned", channels: { email: true, push: true, sms: false, whatsapp: false } },
  { key: "deal_won", label: "Deal won", channels: { email: true, push: true, sms: false, whatsapp: true } },
  { key: "deal_lost", label: "Deal lost", channels: { email: true, push: false, sms: false, whatsapp: false } },
  { key: "task_due", label: "Task due reminder", channels: { email: true, push: true, sms: true, whatsapp: false } },
  { key: "mention", label: "Mention in comment", channels: { email: true, push: true, sms: false, whatsapp: false } },
  { key: "weekly_report", label: "Weekly performance report", channels: { email: true, push: false, sms: false, whatsapp: false } },
  { key: "ticket_assigned", label: "Support ticket assigned", channels: { email: true, push: true, sms: false, whatsapp: false } },
  { key: "low_stock", label: "Low stock alert", channels: { email: true, push: false, sms: false, whatsapp: true } },
]

export function SettingsModule() {
  const { theme, setTheme } = useTheme()
  const [activeTab, setActiveTab] = React.useState<string>("company")
  const [brandColor, setBrandColor] = React.useState("emerald")
  const [company, setCompany] = React.useState({
    name: "SupaBuyer Technologies",
    industry: "SaaS / B2B",
    size: "51-200",
    website: "https://supabuyer.com",
    address: "Prestige Tech Park, Outer Ring Road, Bengaluru, Karnataka 560103",
    timezone: "Asia/Kolkata",
    currency: "INR",
  })
  const [mfaEnabled, setMfaEnabled] = React.useState(true)
  const [autoBackup, setAutoBackup] = React.useState(true)
  const [sessionTimeout, setSessionTimeout] = React.useState("30")
  const [apiKey, setApiKey] = React.useState("sb_live_sk_8f3a2b9c4d7e1f6a5b8c9d0e1f2a3b4c")
  const [showApiKey, setShowApiKey] = React.useState(false)
  const [webhooks, setWebhooks] = React.useState([
    { id: "w1", url: "https://hooks.example.com/leads", event: "lead.created", active: true },
    { id: "w2", url: "https://api.partner.com/deals", event: "deal.updated", active: true },
    { id: "w3", url: "https://crm-sync.io/invoices", event: "invoice.paid", active: false },
  ])
  const [notifPrefs, setNotifPrefs] = React.useState(NOTIF_EVENTS)
  const [integrationState, setIntegrationState] = React.useState(
    INTEGRATIONS.map((i) => ({ name: i.name, connected: i.connected }))
  )

  const save = (section: string) => toast.success(`${section} settings saved successfully`)
  const copyApiKey = () => {
    navigator.clipboard.writeText(apiKey)
    toast.success("API key copied to clipboard")
  }
  const regenerateApiKey = () => {
    const newKey = "sb_live_sk_" + Array.from({ length: 32 }, () => "0123456789abcdef"[Math.floor(Math.random() * 16)]).join("")
    setApiKey(newKey)
    toast.success("API key regenerated — update your integrations!")
  }
  const toggleIntegration = (name: string) => {
    setIntegrationState((s) => s.map((i) => (i.name === name ? { ...i, connected: !i.connected } : i)))
    const target = integrationState.find((i) => i.name === name)
    toast.success(`${name} ${target?.connected ? "disconnected" : "connected"}`)
  }
  const toggleNotif = (idx: number, channel: "email" | "push" | "sms" | "whatsapp") => {
    setNotifPrefs((prefs) => prefs.map((p, i) => (i === idx ? { ...p, channels: { ...p.channels, [channel]: !p.channels[channel] } } : p)))
  }
  const addWebhook = () => {
    const id = "w" + (webhooks.length + 1)
    setWebhooks((w) => [...w, { id, url: "https://", event: "lead.created", active: true }])
    toast.success("Webhook added")
  }
  const removeWebhook = (id: string) => {
    setWebhooks((w) => w.filter((x) => x.id !== id))
    toast.success("Webhook removed")
  }

  return (
    <ModuleContainer>
      <PageHeader
        title="Settings"
        description="Manage your workspace, branding, security, and integrations"
        icon={SettingsIcon}
      />

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        {/* Tab list — horizontally scrollable on mobile */}
        <div className="overflow-x-auto pb-1">
          <TabsList className="h-10 w-max">
            {TABS.map((t) => (
              <TabsTrigger key={t.value} value={t.value} className="text-xs gap-1.5 px-3">
                <t.icon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{t.label}</span>
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        {/* Company Profile */}
        <TabsContent value="company" className="mt-0">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Building2 className="h-4 w-4 text-primary" /> Company Profile
              </CardTitle>
              <CardDescription className="text-xs">Basic information about your organization</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl gradient-brand text-white shadow-brand shrink-0">
                  <span className="text-xl font-bold">SB</span>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium">Company Logo</p>
                  <p className="text-xs text-muted-foreground">PNG or SVG, max 2MB. Recommended 256×256.</p>
                  <Button size="sm" variant="outline" className="h-7 mt-1 gap-1.5">
                    <Upload className="h-3.5 w-3.5" /> Upload logo
                  </Button>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label className="text-xs">Company Name</Label>
                  <Input value={company.name} onChange={(e) => setCompany({ ...company, name: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Industry</Label>
                  <Select value={company.industry} onValueChange={(v) => setCompany({ ...company, industry: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {["SaaS / B2B", "E-commerce", "Manufacturing", "Healthcare", "Finance", "Education", "Real Estate"].map((i) => <SelectItem key={i} value={i}>{i}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Company Size</Label>
                  <Select value={company.size} onValueChange={(v) => setCompany({ ...company, size: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {["1-10", "11-50", "51-200", "201-500", "501-1000", "1000+"].map((s) => <SelectItem key={s} value={s}>{s} employees</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Website</Label>
                  <Input value={company.website} onChange={(e) => setCompany({ ...company, website: e.target.value })} />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label className="text-xs">Address</Label>
                  <Input value={company.address} onChange={(e) => setCompany({ ...company, address: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Timezone</Label>
                  <Select value={company.timezone} onValueChange={(v) => setCompany({ ...company, timezone: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {["America/New_York", "America/Los_Angeles", "Europe/London", "Asia/Kolkata", "Asia/Tokyo", "Australia/Sydney"].map((t) => <SelectItem key={t} value={t}>{t.replace(/_/g, " ")}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Currency</Label>
                  <Select value={company.currency} onValueChange={(v) => setCompany({ ...company, currency: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {["INR", "USD", "EUR", "GBP", "AUD", "JPY"].map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex justify-end">
                <Button className="gradient-brand text-white gap-1.5" onClick={() => save("Company")}>
                  <Save className="h-4 w-4" /> Save Changes
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Branding */}
        <TabsContent value="branding" className="mt-0">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Palette className="h-4 w-4 text-primary" /> Branding & Appearance
              </CardTitle>
              <CardDescription className="text-xs">Customize the look and feel of your workspace</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <Label className="text-xs">Theme Color</Label>
                <div className="flex items-center gap-3">
                  {BRAND_SWATCHES.map((s) => (
                    <button
                      key={s.value}
                      onClick={() => { setBrandColor(s.value); toast.success(`Brand color set to ${s.name}`) }}
                      className={cn(
                        "flex h-10 w-10 items-center justify-center rounded-xl border-2 transition-all",
                        s.color,
                        brandColor === s.value ? "border-foreground scale-110 shadow-md" : "border-transparent hover:scale-105"
                      )}
                      title={s.name}
                    >
                      {brandColor === s.value && <Check className="h-4 w-4 text-white" />}
                    </button>
                  ))}
                  <span className="text-xs text-muted-foreground ml-1 capitalize">{brandColor}</span>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs">Appearance</Label>
                <div className="grid grid-cols-2 gap-3 max-w-md">
                  <button
                    onClick={() => { setTheme("light"); toast.success("Light mode enabled") }}
                    className={cn(
                      "flex items-center gap-2 rounded-xl border-2 p-3 transition-all",
                      theme === "light" ? "border-primary bg-primary/5" : "border-border hover:border-primary/30"
                    )}
                  >
                    <Sun className="h-4 w-4 text-amber-500" />
                    <span className="text-xs font-medium">Light</span>
                  </button>
                  <button
                    onClick={() => { setTheme("dark"); toast.success("Dark mode enabled") }}
                    className={cn(
                      "flex items-center gap-2 rounded-xl border-2 p-3 transition-all",
                      theme === "dark" ? "border-primary bg-primary/5" : "border-border hover:border-primary/30"
                    )}
                  >
                    <Moon className="h-4 w-4 text-violet-500" />
                    <span className="text-xs font-medium">Dark</span>
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs">Logo</Label>
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl gradient-brand text-white shrink-0">
                    <span className="text-sm font-bold">SB</span>
                  </div>
                  <Button size="sm" variant="outline" className="h-8 gap-1.5">
                    <Upload className="h-3.5 w-3.5" /> Upload new logo
                  </Button>
                </div>
              </div>

              <div className="flex justify-end">
                <Button className="gradient-brand text-white gap-1.5" onClick={() => save("Branding")}>
                  <Save className="h-4 w-4" /> Save Changes
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications */}
        <TabsContent value="notifications" className="mt-0">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Bell className="h-4 w-4 text-primary" /> Notification Preferences
              </CardTitle>
              <CardDescription className="text-xs">Choose how you want to be notified</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="border-b bg-muted/40">
                    <tr>
                      <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Event</th>
                      <th className="px-3 py-2.5 text-center text-xs font-semibold uppercase tracking-wide text-muted-foreground">Email</th>
                      <th className="px-3 py-2.5 text-center text-xs font-semibold uppercase tracking-wide text-muted-foreground">Push</th>
                      <th className="px-3 py-2.5 text-center text-xs font-semibold uppercase tracking-wide text-muted-foreground">SMS</th>
                      <th className="px-3 py-2.5 text-center text-xs font-semibold uppercase tracking-wide text-muted-foreground">WhatsApp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {notifPrefs.map((n, i) => (
                      <tr key={n.key} className="hover:bg-muted/30">
                        <td className="px-4 py-3 text-sm font-medium">{n.label}</td>
                        {(["email", "push", "sms", "whatsapp"] as const).map((ch) => (
                          <td key={ch} className="px-3 py-3 text-center">
                            <div className="flex justify-center">
                              <Switch
                                checked={n.channels[ch]}
                                onCheckedChange={() => toggleNotif(i, ch)}
                              />
                            </div>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex justify-end p-4">
                <Button className="gradient-brand text-white gap-1.5" onClick={() => save("Notification")}>
                  <Save className="h-4 w-4" /> Save Preferences
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security */}
        <TabsContent value="security" className="mt-0">
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Shield className="h-4 w-4 text-primary" /> Authentication
                </CardTitle>
                <CardDescription className="text-xs">Protect your account access</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between rounded-lg border border-border/60 p-3">
                  <div>
                    <p className="text-sm font-medium">Multi-Factor Authentication (MFA)</p>
                    <p className="text-xs text-muted-foreground">Require a second factor at sign-in</p>
                  </div>
                  <Switch checked={mfaEnabled} onCheckedChange={(v) => { setMfaEnabled(v); toast.success(`MFA ${v ? "enabled" : "disabled"}`) }} />
                </div>
                <div className="flex items-center justify-between rounded-lg border border-border/60 p-3">
                  <div>
                    <p className="text-sm font-medium">Session Timeout</p>
                    <p className="text-xs text-muted-foreground">Auto logout after inactivity</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                    <Select value={sessionTimeout} onValueChange={setSessionTimeout}>
                      <SelectTrigger className="w-[100px] h-8 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {["15", "30", "60", "120", "240"].map((t) => <SelectItem key={t} value={t}>{t} min</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <KeyRound className="h-4 w-4 text-primary" /> Password Policy
                </CardTitle>
                <CardDescription className="text-xs">Enforce strong passwords</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {[
                  "Minimum 12 characters",
                  "At least one uppercase and one lowercase letter",
                  "At least one number and one special character",
                  "No reuse of last 5 passwords",
                  "Force password reset every 90 days",
                ].map((p, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm">
                    <Check className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                    <span>{p}</span>
                  </div>
                ))}
              </CardContent>
            </Card>

            <div className="flex justify-end">
              <Button className="gradient-brand text-white gap-1.5" onClick={() => save("Security")}>
                <Save className="h-4 w-4" /> Save Security Settings
              </Button>
            </div>
          </div>
        </TabsContent>

        {/* Integrations */}
        <TabsContent value="integrations" className="mt-0">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Plug className="h-4 w-4 text-primary" /> Integrations
              </CardTitle>
              <CardDescription className="text-xs">Connect SupaBuyer with your favorite tools</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {integrationState.map((int, i) => {
                  const def = INTEGRATIONS.find((x) => x.name === int.name)!
                  return (
                    <motion.div
                      key={int.name}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25, delay: Math.min(i * 0.03, 0.3) }}
                    >
                      <Card className="hover:shadow-md transition-all">
                        <CardContent className="p-4">
                          <div className="flex items-start gap-3">
                            <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-bold", def.color)}>
                              {int.name.charAt(0)}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5">
                                <p className="text-sm font-semibold truncate">{int.name}</p>
                                {int.connected && (
                                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                )}
                              </div>
                              <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">{def.desc}</p>
                            </div>
                          </div>
                          <div className="mt-3 flex items-center justify-between">
                            <Badge variant={int.connected ? "default" : "outline"} className={cn("text-[10px]", int.connected && "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20")}>
                              {int.connected ? "Connected" : "Available"}
                            </Badge>
                            <Button
                              size="sm"
                              variant={int.connected ? "outline" : "default"}
                              className={cn("h-7 text-xs", !int.connected && "gradient-brand text-white")}
                              onClick={() => toggleIntegration(int.name)}
                            >
                              {int.connected ? "Disconnect" : "Connect"}
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* API & Webhooks */}
        <TabsContent value="api" className="mt-0">
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <KeyRound className="h-4 w-4 text-primary" /> API Key
                </CardTitle>
                <CardDescription className="text-xs">Use this key to authenticate API requests</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2">
                  <Input
                    readOnly
                    value={showApiKey ? apiKey : "•".repeat(apiKey.length)}
                    className="font-mono text-xs"
                  />
                  <Button variant="outline" size="icon" className="h-9 w-9 shrink-0" onClick={() => setShowApiKey(!showApiKey)} title={showApiKey ? "Hide" : "Show"}>
                    {showApiKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                  <Button variant="outline" size="icon" className="h-9 w-9 shrink-0" onClick={copyApiKey} title="Copy">
                    <Copy className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="icon" className="h-9 w-9 shrink-0" onClick={regenerateApiKey} title="Regenerate">
                    <RefreshCw className="h-4 w-4" />
                  </Button>
                </div>
                <p className="text-[10px] text-muted-foreground">
                  Keep this key secret. Never share it in client-side code or public repositories.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Webhook className="h-4 w-4 text-primary" /> Webhooks
                  </CardTitle>
                  <CardDescription className="text-xs">Receive real-time event notifications</CardDescription>
                </div>
                <Button size="sm" variant="outline" className="h-8 gap-1.5" onClick={addWebhook}>
                  <Plus className="h-3.5 w-3.5" /> Add webhook
                </Button>
              </CardHeader>
              <CardContent className="space-y-2">
                {webhooks.map((w) => (
                  <div key={w.id} className="flex items-center gap-3 rounded-lg border border-border/60 p-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-mono truncate">{w.url}</p>
                      <Badge variant="outline" className="mt-1 text-[10px] py-0 px-1.5">{w.event}</Badge>
                    </div>
                    <Switch checked={w.active} onCheckedChange={() => setWebhooks((ws) => ws.map((x) => x.id === w.id ? { ...x, active: !x.active } : x))} />
                    <Button size="icon" variant="ghost" className="h-7 w-7 text-rose-600" onClick={() => removeWebhook(w.id)}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}
                {webhooks.length === 0 && (
                  <p className="text-xs text-muted-foreground text-center py-6">No webhooks configured. Add one to receive event notifications.</p>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Backup & Recovery */}
        <TabsContent value="backup" className="mt-0">
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Database className="h-4 w-4 text-primary" /> Backup & Recovery
                </CardTitle>
                <CardDescription className="text-xs">Protect your data with regular backups</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-3">
                  <div className="flex items-center gap-2">
                    <Cloud className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    <p className="text-sm font-medium">Last backup successful</p>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Completed 2 hours ago · 24.7 MB · Stored in us-east-1
                  </p>
                </div>

                <div className="flex items-center justify-between rounded-lg border border-border/60 p-3">
                  <div>
                    <p className="text-sm font-medium">Automatic Backups</p>
                    <p className="text-xs text-muted-foreground">Daily backup at 02:00 UTC</p>
                  </div>
                  <Switch checked={autoBackup} onCheckedChange={(v) => { setAutoBackup(v); toast.success(`Auto-backup ${v ? "enabled" : "disabled"}`) }} />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-lg border border-border/60 p-3">
                    <p className="text-xs text-muted-foreground">Retention Period</p>
                    <p className="text-sm font-semibold mt-0.5">30 days</p>
                  </div>
                  <div className="rounded-lg border border-border/60 p-3">
                    <p className="text-xs text-muted-foreground">Storage Used</p>
                    <p className="text-sm font-semibold mt-0.5">1.2 GB / 10 GB</p>
                  </div>
                </div>

                <div className="flex flex-wrap justify-end gap-2">
                  <Button variant="outline" size="sm" className="gap-1.5" onClick={() => toast.success("Restore initiated — check progress in activities")}>
                    <RefreshCw className="h-3.5 w-3.5" /> Restore from backup
                  </Button>
                  <Button size="sm" className="gradient-brand text-white gap-1.5" onClick={() => toast.success("Backup started — you'll be notified when complete")}>
                    <Database className="h-3.5 w-3.5" /> Backup now
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </ModuleContainer>
  )
}
