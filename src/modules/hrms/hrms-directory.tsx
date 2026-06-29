"use client"

import * as React from "react"
import { Search, Plus, Mail, Phone, MessageSquare, MoreHorizontal, MapPin, Star, Award, Briefcase, ChevronDown, Building2, Calendar, X, GraduationCap } from "lucide-react"
import { motion } from "framer-motion"
import { toast } from "sonner"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { StatusBadge } from "@/components/ui/status-badge"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu"
import { EMPLOYEES, DEPARTMENTS, type Employee } from "@/lib/hrms-data"
import { formatCurrency, formatDate, initials } from "@/lib/format"
import { cn } from "@/lib/utils"

const statusTone: Record<string, "success" | "warning" | "info" | "neutral" | "danger"> = {
  Active: "success", Remote: "info", "On Leave": "warning", Inactive: "neutral", Terminated: "danger",
}

export function HRMSDirectory() {
  const [search, setSearch] = React.useState("")
  const [dept, setDept] = React.useState("all")
  const [status, setStatus] = React.useState("all")
  const [sort, setSort] = React.useState("name")
  const [selected, setSelected] = React.useState<Employee | null>(null)

  const filtered = React.useMemo(() => {
    let list = EMPLOYEES.filter(e => {
      const q = search.toLowerCase()
      const matchSearch = !q || `${e.firstName} ${e.lastName}`.toLowerCase().includes(q) || e.email.toLowerCase().includes(q) || e.role.toLowerCase().includes(q) || e.empId.toLowerCase().includes(q)
      const matchDept = dept === "all" || e.departmentId === dept
      const matchStatus = status === "all" || e.status === status
      return matchSearch && matchDept && matchStatus
    })
    if (sort === "name") list = [...list].sort((a, b) => `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`))
    if (sort === "rating") list = [...list].sort((a, b) => b.rating - a.rating)
    if (sort === "joinDate") list = [...list].sort((a, b) => new Date(a.joinDate).getTime() - new Date(b.joinDate).getTime())
    if (sort === "salary") list = [...list].sort((a, b) => b.salary - a.salary)
    return list
  }, [search, dept, status, sort])

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, email, role, ID…" className="pl-9 h-9" />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Select value={dept} onValueChange={setDept}>
            <SelectTrigger className="h-9 w-[140px] text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Departments</SelectItem>
              {DEPARTMENTS.map(d => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="h-9 w-[120px] text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="Active">Active</SelectItem>
              <SelectItem value="Remote">Remote</SelectItem>
              <SelectItem value="On Leave">On Leave</SelectItem>
              <SelectItem value="Inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
          <Select value={sort} onValueChange={setSort}>
            <SelectTrigger className="h-9 w-[130px] text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="name">Sort: Name</SelectItem>
              <SelectItem value="rating">Sort: Rating</SelectItem>
              <SelectItem value="joinDate">Sort: Join Date</SelectItem>
              <SelectItem value="salary">Sort: Salary</SelectItem>
            </SelectContent>
          </Select>
          <Button size="sm" className="gradient-brand text-white shadow-brand gap-1.5 h-9" onClick={() => toast.info("Add Employee wizard would open here")}>
            <Plus className="h-4 w-4" /> Add Employee
          </Button>
        </div>
      </div>

      <p className="text-xs text-muted-foreground">{filtered.length} employees found</p>

      {/* Employee cards grid */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map((emp, i) => (
          <motion.div key={emp.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.02, 0.3) }}>
            <Card className="group cursor-pointer hover:shadow-lg hover:-translate-y-0.5 hover:border-primary/30 transition-all" onClick={() => setSelected(emp)}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="relative">
                      <Avatar className="h-11 w-11 border-2 border-background">
                        <AvatarFallback className={cn("text-xs font-semibold", emp.avatarColor)}>{initials(`${emp.firstName} ${emp.lastName}`)}</AvatarFallback>
                      </Avatar>
                      <span className={cn("absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full ring-2 ring-card",
                        emp.status === "Active" ? "bg-emerald-500" : emp.status === "Remote" ? "bg-sky-500" : emp.status === "On Leave" ? "bg-amber-500" : "bg-muted-foreground")} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">{emp.firstName} {emp.lastName}</p>
                      <p className="text-xs text-muted-foreground truncate">{emp.role}</p>
                      <p className="text-[10px] text-muted-foreground/70 font-mono">{emp.empId}</p>
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                      <button className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-muted"><MoreHorizontal className="h-4 w-4 text-muted-foreground" /></button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-44">
                      <DropdownMenuItem onClick={() => toast.success(`Message sent to ${emp.firstName}`)}><MessageSquare className="h-3.5 w-3.5 mr-2" /> Message</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => toast.success(`Call initiated to ${emp.firstName}`)}><Phone className="h-3.5 w-3.5 mr-2" /> Call</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => toast.success(`Email composed to ${emp.firstName}`)}><Mail className="h-3.5 w-3.5 mr-2" /> Email</DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => toast.info("Promotion workflow")}>Promote</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => toast.info("Transfer workflow")}>Transfer</DropdownMenuItem>
                      <DropdownMenuItem className="text-rose-600" onClick={() => toast.warning("Deactivate confirmation")}>Deactivate</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <Badge variant="outline" className="text-[9px] py-0 px-1.5 gap-0.5"><Building2 className="h-2.5 w-2.5" /> {emp.department}</Badge>
                  <StatusBadge tone={statusTone[emp.status]} size="sm">{emp.status}</StatusBadge>
                  {emp.workMode === "Remote" && <Badge className="bg-sky-500/10 text-sky-700 dark:text-sky-300 border-0 text-[9px]">Remote</Badge>}
                </div>

                <div className="mt-3 space-y-1.5 text-xs">
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <MapPin className="h-3 w-3 shrink-0" /> <span className="truncate">{emp.location}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <Calendar className="h-3 w-3 shrink-0" /> <span>Joined {formatDate(emp.joinDate, "MMM yyyy")}</span>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between border-t pt-2.5">
                  <div className="flex items-center gap-1">
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map(n => (
                        <Star key={n} className={cn("h-3 w-3", n <= Math.round(emp.rating) ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30")} />
                      ))}
                    </div>
                    <span className="text-[10px] text-muted-foreground">{emp.rating.toFixed(1)}</span>
                  </div>
                  {emp.badges.length > 0 && (
                    <Badge className="bg-primary/10 text-primary border-0 text-[9px] gap-0.5"><Award className="h-2.5 w-2.5" /> {emp.badges[0]}</Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="py-16 text-center">
          <Search className="h-10 w-10 mx-auto mb-3 text-muted-foreground/40" />
          <p className="text-sm font-medium">No employees found</p>
          <p className="text-xs text-muted-foreground">Try adjusting your search or filters</p>
        </div>
      )}

      {/* Profile drawer */}
      <EmployeeProfileDrawer employee={selected} onClose={() => setSelected(null)} />
    </div>
  )
}

function EmployeeProfileDrawer({ employee, onClose }: { employee: Employee | null; onClose: () => void }) {
  const [tab, setTab] = React.useState("overview")
  React.useEffect(() => { if (employee) setTab("overview") }, [employee])

  return (
    <Sheet open={!!employee} onOpenChange={(v) => !v && onClose()}>
      <SheetContent className="w-full sm:max-w-2xl p-0 flex flex-col overflow-hidden">
        {employee && (
          <>
            {/* Profile header */}
            <div className="relative gradient-brand p-5 text-white">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.2),transparent_60%)]" />
              <button onClick={onClose} className="absolute right-3 top-3 rounded-lg p-1.5 bg-white/15 hover:bg-white/25 transition-colors">
                <X className="h-4 w-4 text-white" />
              </button>
              <div className="relative flex items-start gap-4">
                <Avatar className="h-16 w-16 border-2 border-white/30">
                  <AvatarFallback className="bg-white/20 text-white text-lg font-semibold backdrop-blur-sm">{initials(`${employee.firstName} ${employee.lastName}`)}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <h2 className="text-lg font-bold">{employee.firstName} {employee.lastName}</h2>
                  <p className="text-sm text-white/90">{employee.role}</p>
                  <p className="text-xs text-white/70 font-mono">{employee.empId}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <Badge className="bg-white/15 text-white border-0 text-[10px]">{employee.department}</Badge>
                    <Badge className="bg-white/15 text-white border-0 text-[10px]">{employee.employmentType}</Badge>
                    <Badge className="bg-white/15 text-white border-0 text-[10px]">{employee.workMode}</Badge>
                  </div>
                </div>
              </div>
              <div className="relative mt-4 grid grid-cols-4 gap-2 text-center">
                <div className="rounded-lg bg-white/10 p-2"><p className="text-[9px] uppercase text-white/60">Rating</p><p className="text-sm font-bold">{employee.rating.toFixed(1)}★</p></div>
                <div className="rounded-lg bg-white/10 p-2"><p className="text-[9px] uppercase text-white/60">Perf.</p><p className="text-sm font-bold">{employee.performanceScore}%</p></div>
                <div className="rounded-lg bg-white/10 p-2"><p className="text-[9px] uppercase text-white/60">Exp.</p><p className="text-sm font-bold">{employee.experience}y</p></div>
                <div className="rounded-lg bg-white/10 p-2"><p className="text-[9px] uppercase text-white/60">CTC</p><p className="text-sm font-bold">{formatCurrency(employee.salary, "INR", true)}</p></div>
              </div>
            </div>

            {/* Tabs */}
            <div className="border-b px-4">
              <Tabs value={tab} onValueChange={setTab}>
                <TabsList className="h-10 bg-transparent p-0 gap-4">
                  {["overview", "employment", "payroll", "performance", "activity"].map(t => (
                    <TabsTrigger key={t} value={t} className="text-xs capitalize rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none">{t}</TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {tab === "overview" && <OverviewTab emp={employee} />}
              {tab === "employment" && <EmploymentTab emp={employee} />}
              {tab === "payroll" && <PayrollTab emp={employee} />}
              {tab === "performance" && <PerformanceTab emp={employee} />}
              {tab === "activity" && <ActivityTab emp={employee} />}
            </div>

            {/* Quick actions */}
            <div className="border-t p-3 flex gap-2">
              <Button size="sm" variant="outline" className="flex-1 gap-1.5" onClick={() => toast.success(`Message sent to ${employee.firstName}`)}><MessageSquare className="h-3.5 w-3.5" /> Message</Button>
              <Button size="sm" variant="outline" className="flex-1 gap-1.5" onClick={() => toast.success(`Call initiated`)}><Phone className="h-3.5 w-3.5" /> Call</Button>
              <Button size="sm" variant="outline" className="flex-1 gap-1.5" onClick={() => toast.success(`Email composed`)}><Mail className="h-3.5 w-3.5" /> Email</Button>
              <Button size="sm" className="flex-1 gradient-brand text-white gap-1.5" onClick={() => toast.info("Edit profile")}>Edit</Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}

function InfoRow({ label, value, icon: Icon }: { label: string; value: React.ReactNode; icon?: typeof Mail }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-border/40 last:border-0">
      <span className="text-xs text-muted-foreground flex items-center gap-1.5">{Icon && <Icon className="h-3 w-3" />}{label}</span>
      <span className="text-xs font-medium text-right">{value}</span>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">{title}</h4>
      <div className="rounded-xl border border-border/50 p-3">{children}</div>
    </div>
  )
}

function OverviewTab({ emp }: { emp: Employee }) {
  return (
    <div className="space-y-4">
      <Section title="Personal Information">
        <InfoRow label="Full Name" value={`${emp.firstName} ${emp.lastName}`} />
        <InfoRow label="Email" value={emp.email} icon={Mail} />
        <InfoRow label="Phone" value={emp.phone} icon={Phone} />
        <InfoRow label="Gender" value={emp.gender} />
        <InfoRow label="Age" value={`${emp.age} years`} />
        <InfoRow label="Location" value={emp.location} icon={MapPin} />
      </Section>
      <Section title="Emergency Contact">
        <InfoRow label="Name" value={emp.emergencyContact.name} />
        <InfoRow label="Relation" value={emp.emergencyContact.relation} />
        <InfoRow label="Phone" value={emp.emergencyContact.phone} icon={Phone} />
      </Section>
      <Section title="Skills & Certifications">
        <div className="flex flex-wrap gap-1.5 mb-3">
          {emp.skills.map(s => <Badge key={s} variant="secondary" className="text-[10px]">{s}</Badge>)}
        </div>
        {emp.certifications.length > 0 && (
          <>
            <p className="text-[10px] text-muted-foreground mb-1.5">Certifications</p>
            <div className="flex flex-wrap gap-1.5">
              {emp.certifications.map(c => <Badge key={c} className="bg-amber-500/10 text-amber-700 dark:text-amber-300 border-0 text-[10px] gap-0.5"><Award className="h-2.5 w-2.5" /> {c}</Badge>)}
            </div>
          </>
        )}
      </Section>
      <Section title="Education">
        <InfoRow label="Qualification" value={emp.education} />
      </Section>
    </div>
  )
}

function EmploymentTab({ emp }: { emp: Employee }) {
  return (
    <div className="space-y-4">
      <Section title="Employment Details">
        <InfoRow label="Employee ID" value={<span className="font-mono">{emp.empId}</span>} />
        <InfoRow label="Role" value={emp.role} />
        <InfoRow label="Department" value={emp.department} />
        <InfoRow label="Manager" value={emp.managerName || "—"} />
        <InfoRow label="Employment Type" value={emp.employmentType} />
        <InfoRow label="Work Mode" value={emp.workMode} />
        <InfoRow label="Join Date" value={formatDate(emp.joinDate)} />
        <InfoRow label="Experience" value={`${emp.experience} years`} />
        <InfoRow label="Location" value={emp.location} />
      </Section>
      <Section title="Current Projects">
        {emp.projects.map(p => (
          <div key={p} className="flex items-center gap-2 py-1.5 border-b border-border/40 last:border-0">
            <Briefcase className="h-3.5 w-3.5 text-primary" />
            <span className="text-xs">{p}</span>
          </div>
        ))}
      </Section>
      <Section title="Assets Assigned">
        {emp.assets.map(a => (
          <div key={a} className="flex items-center justify-between py-1.5 border-b border-border/40 last:border-0">
            <span className="text-xs">{a}</span>
            <StatusBadge tone="success" size="sm">Assigned</StatusBadge>
          </div>
        ))}
      </Section>
    </div>
  )
}

function PayrollTab({ emp }: { emp: Employee }) {
  const monthly = Math.round(emp.salary / 12)
  const basic = Math.round(monthly * 0.5)
  const hra = Math.round(monthly * 0.2)
  const special = monthly - basic - hra
  const pf = Math.round(basic * 0.12)
  const tax = Math.round(monthly * 0.1)
  const net = monthly - pf - tax
  return (
    <div className="space-y-4">
      <Section title="Salary Structure (Monthly)">
        <InfoRow label="Basic (50%)" value={formatCurrency(basic, "INR")} />
        <InfoRow label="HRA (20%)" value={formatCurrency(hra, "INR")} />
        <InfoRow label="Special Allowance" value={formatCurrency(special, "INR")} />
        <InfoRow label="Gross Monthly" value={<span className="font-bold">{formatCurrency(monthly, "INR")}</span>} />
      </Section>
      <Section title="Deductions">
        <InfoRow label="PF (12% of Basic)" value={`- ${formatCurrency(pf, "INR")}`} />
        <InfoRow label="Professional Tax" value="- ₹200" />
        <InfoRow label="TDS (Est.)" value={`- ${formatCurrency(tax, "INR")}`} />
        <InfoRow label="Net Monthly" value={<span className="font-bold text-emerald-600 dark:text-emerald-400">{formatCurrency(net, "INR")}</span>} />
      </Section>
      <Section title="Bank & Tax Details">
        <InfoRow label="Bank" value={emp.bank.bankName} />
        <InfoRow label="Account No." value={<span className="font-mono">••••{emp.bank.accountNumber.slice(-4)}</span>} />
        <InfoRow label="IFSC" value={<span className="font-mono">{emp.bank.ifsc}</span>} />
        <InfoRow label="PF Number" value={<span className="font-mono text-[10px]">{emp.pfNumber}</span>} />
        <InfoRow label="UAN" value={<span className="font-mono text-[10px]">{emp.uan}</span>} />
      </Section>
      <Section title="Annual CTC">
        <div className="text-center py-2">
          <p className="text-2xl font-bold text-primary">{formatCurrency(emp.salary, "INR", true)}</p>
          <p className="text-xs text-muted-foreground">Cost to Company (annual)</p>
        </div>
      </Section>
    </div>
  )
}

function PerformanceTab({ emp }: { emp: Employee }) {
  return (
    <div className="space-y-4">
      <Section title="Performance Overview">
        <div className="flex items-center justify-center py-3">
          <div className="relative h-28 w-28">
            <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="42" fill="none" stroke="oklch(0.9 0 0)" strokeWidth="8" />
              <circle cx="50" cy="50" r="42" fill="none" stroke="oklch(0.62 0.15 162)" strokeWidth="8" strokeLinecap="round"
                strokeDasharray={`${(emp.performanceScore / 100) * 264} 264`} />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold">{emp.performanceScore}</span>
              <span className="text-[10px] text-muted-foreground">/ 100</span>
            </div>
          </div>
        </div>
        <InfoRow label="Goals Completed" value={`${emp.goalsCompleted} / ${emp.goalsTotal}`} />
        <Progress value={(emp.goalsCompleted / emp.goalsTotal) * 100} className="h-1.5 mt-1" />
      </Section>
      <Section title="Goals & OKRs (Q4 2024)">
        {["Increase pipeline by 25%", "Close 5 enterprise deals", "Mentor 2 junior team members", "Complete AWS certification", "Improve CSAT score to 4.5+"].map((g, i) => (
          <div key={i} className="flex items-center gap-2 py-1.5 border-b border-border/40 last:border-0">
            <div className={cn("h-4 w-4 rounded-full flex items-center justify-center", i < emp.goalsCompleted ? "bg-emerald-500 text-white" : "border-2 border-muted-foreground/30")}>
              {i < emp.goalsCompleted && <span className="text-[8px]">✓</span>}
            </div>
            <span className={cn("text-xs", i < emp.goalsCompleted && "line-through text-muted-foreground")}>{g}</span>
          </div>
        ))}
      </Section>
      <Section title="Training & Development">
        <InfoRow label="Training Hours (YTD)" value={`${emp.trainingHours} hrs`} />
        <InfoRow label="Active Courses" value="2" />
        <InfoRow label="Completed Courses" value="4" />
      </Section>
      {emp.performanceScore > 80 && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3">
          <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5"><Award className="h-3.5 w-3.5" /> Promotion Candidate</p>
          <p className="text-[11px] text-muted-foreground mt-1">This employee exceeds performance benchmarks. Consider for promotion review.</p>
        </div>
      )}
    </div>
  )
}

function ActivityTab({ emp }: { emp: Employee }) {
  const activities = [
    { icon: Award, text: `Completed performance review — scored ${emp.performanceScore}/100`, time: "2 days ago", tone: "success" },
    { icon: Briefcase, text: `Assigned to project: ${emp.projects[0]}`, time: "1 week ago", tone: "info" },
    { icon: Calendar, text: "Approved 2 days leave (Casual)", time: "2 weeks ago", tone: "neutral" },
    { icon: Star, text: `Received 5-star peer feedback from ${emp.managerName || "manager"}`, time: "3 weeks ago", tone: "success" },
    { icon: GraduationCap, text: `Completed ${emp.trainingHours} hours of training`, time: "1 month ago", tone: "brand" },
    { icon: Mail, text: "Updated emergency contact information", time: "2 months ago", tone: "neutral" },
  ]
  return (
    <div>
      <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Activity Timeline</h4>
      <div className="space-y-1">
        {activities.map((a, i) => {
          const Icon = a.icon
          const toneMap: Record<string, string> = {
            success: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
            info: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
            neutral: "bg-muted text-muted-foreground",
            brand: "bg-primary/10 text-primary",
          }
          return (
            <div key={i} className="flex gap-3 py-2">
              <div className="relative flex flex-col items-center">
                <div className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-lg", toneMap[a.tone])}><Icon className="h-3.5 w-3.5" /></div>
                {i < activities.length - 1 && <div className="w-px flex-1 bg-border/60 mt-1" />}
              </div>
              <div className="flex-1 pb-2">
                <p className="text-xs">{a.text}</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">{a.time}</p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
