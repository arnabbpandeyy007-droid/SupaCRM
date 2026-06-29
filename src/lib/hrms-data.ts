// SupaBuyer HRMS — Mock data layer
// Rich employee, department, attendance, leave, performance, recruitment data

export interface Employee {
  id: string
  empId: string // SB-EMP-001
  firstName: string
  lastName: string
  email: string
  phone: string
  avatarColor: string
  role: string
  department: string
  departmentId: string
  managerId: string | null
  managerName: string | null
  location: string
  joinDate: string
  employmentType: "Full-time" | "Part-time" | "Contract" | "Intern"
  status: "Active" | "On Leave" | "Remote" | "Inactive" | "Terminated"
  workMode: "WFO" | "Remote" | "Hybrid"
  rating: number // 1-5
  salary: number // annual CTC in INR
  gender: "Male" | "Female" | "Other"
  age: number
  experience: number // years
  skills: string[]
  certifications: string[]
  education: string
  emergencyContact: { name: string; phone: string; relation: string }
  bank: { bankName: string; accountNumber: string; ifsc: string }
  pfNumber: string
  uan: string
  attendance: { present: number; absent: number; late: number; wfh: number } // this month
  leaveBalance: { casual: number; sick: number; earned: number; wfh: number }
  performanceScore: number // 0-100
  goalsCompleted: number
  goalsTotal: number
  trainingHours: number
  projects: string[]
  assets: string[]
  birthday: string // MM-DD
  anniversary: string // join date month-day
  badges: string[]
}

export interface Department {
  id: string
  name: string
  head: string
  headId: string
  employeeCount: number
  budget: number
  color: string
  parent: string | null
}

export interface LeaveRequest {
  id: string
  employeeId: string
  employeeName: string
  avatarColor: string
  type: "Casual" | "Sick" | "Earned" | "WFH" | "Maternity" | "Paternity" | "Comp-off"
  startDate: string
  endDate: string
  days: number
  reason: string
  status: "Pending" | "Approved" | "Rejected"
  appliedOn: string
  approver: string
}

export interface AttendanceRecord {
  id: string
  employeeId: string
  employeeName: string
  avatarColor: string
  department: string
  date: string
  checkIn: string | null
  checkOut: string | null
  hours: number
  status: "Present" | "Late" | "Absent" | "WFH" | "Half-day" | "Leave"
  shift: string
}

export interface PerformanceReview {
  id: string
  employeeId: string
  employeeName: string
  avatarColor: string
  period: string
  score: number
  rating: number
  goalsAchieved: number
  goalsTotal: number
  status: "Pending" | "In Progress" | "Completed"
  reviewer: string
  feedback: string
  promotionRecommended: boolean
}

export interface JobPosting {
  id: string
  title: string
  department: string
  location: string
  type: "Full-time" | "Contract" | "Intern"
  status: "Open" | "On Hold" | "Closed"
  applicants: number
  shortlisted: number
  interviewed: number
  offered: number
  postedOn: string
  urgency: "Low" | "Medium" | "High" | "Critical"
}

export interface Applicant {
  id: string
  name: string
  email: string
  avatarColor: string
  position: string
  stage: "Applied" | "Screening" | "Interview" | "Offer" | "Hired" | "Rejected"
  experience: number
  rating: number
  source: string
  appliedOn: string
}

// ---- Departments ----
export const DEPARTMENTS: Department[] = [
  { id: "d1", name: "Executive", head: "Vikram Sharma", headId: "e1", employeeCount: 4, budget: 0, color: "bg-emerald-500", parent: null },
  { id: "d2", name: "Sales", head: "Sarah Chen", headId: "e2", employeeCount: 18, budget: 25000000, color: "bg-amber-500", parent: "d1" },
  { id: "d3", name: "Engineering", head: "Arjun Mehta", headId: "e6", employeeCount: 24, budget: 40000000, color: "bg-violet-500", parent: "d1" },
  { id: "d4", name: "Marketing", head: "Priya Nair", headId: "e10", employeeCount: 8, budget: 12000000, color: "bg-rose-500", parent: "d1" },
  { id: "d5", name: "Human Resources", head: "Ananya Reddy", headId: "e14", employeeCount: 5, budget: 6000000, color: "bg-teal-500", parent: "d1" },
  { id: "d6", name: "Finance", head: "Rohit Gupta", headId: "e16", employeeCount: 6, budget: 8000000, color: "bg-cyan-500", parent: "d1" },
  { id: "d7", name: "Customer Success", head: "Marcus Reed", headId: "e19", employeeCount: 10, budget: 10000000, color: "bg-orange-500", parent: "d2" },
  { id: "d8", name: "Product", head: "Kavya Iyer", headId: "e21", employeeCount: 7, budget: 9000000, color: "bg-fuchsia-500", parent: "d3" },
]

const firstNamesM = ["Vikram", "Arjun", "Rohit", "Karan", "Aditya", "Rahul", "Siddharth", "Vivek", "Nikhil", "Amit", "Sanjay", "Rajesh", "Deepak", "Manish", "Prashant", "Tarun", "Gaurav", "Harish"]
const firstNamesF = ["Sarah", "Priya", "Ananya", "Kavya", "Nisha", "Pooja", "Divya", "Meera", "Sneha", "Ritu", "Shreya", "Anjali", "Bhavya", "Charvi", "Diya", "Farah", "Gayatri", "Isha"]
const lastNames = ["Sharma", "Mehta", "Gupta", "Nair", "Reddy", "Iyer", "Chen", "Reed", "Patel", "Singh", "Kumar", "Rao", "Joshi", "Verma", "Naidu", "Pillai", "Desai", "Kapoor", "Malhotra", "Bose"]
const locations = ["Mumbai HQ", "Bengaluru Office", "Delhi NCR", "Hyderabad", "Pune", "Chennai", "Remote-India", "Remote-India"]
const skills = ["TypeScript", "React", "Node.js", "Python", "AWS", "SQL", "Salesforce", "HubSpot", "Figma", "Tableau", "Power BI", "Stripe", "GraphQL", "Docker", "Kubernetes", "ML/AI", "SEO", "Content Strategy"]
const certs = ["AWS Solutions Architect", "PMP", "SHRM-CP", "Sales Cloud Consultant", "Google Analytics", "Scrum Master", "CFA", "CISSP"]
const educations = ["B.Tech, IIT Bombay", "MBA, IIM Bangalore", "B.Tech, NIT Trichy", "M.Tech, BITS Pilani", "B.Com, Delhi University", "BCA, Christ University", "MBA, ISB Hyderabad", "B.Tech, VIT Vellore"]
const banks = ["HDFC Bank", "ICICI Bank", "State Bank of India", "Axis Bank", "Kotak Mahindra", "Yes Bank"]
const roles = {
  Executive: ["CEO", "CTO", "CFO", "COO", "VP Operations"],
  Sales: ["Sales Director", "Account Executive", "Sales Manager", "SDR Lead", "Account Manager", "Inside Sales Rep", "Sales Operations Analyst"],
  Engineering: ["VP Engineering", "Senior Engineer", "Lead Engineer", "Frontend Engineer", "Backend Engineer", "DevOps Engineer", "QA Engineer", "Data Engineer", "Mobile Engineer"],
  Marketing: ["Marketing Director", "Content Strategist", "Growth Marketer", "Brand Manager", "Digital Marketing Specialist", "Marketing Analyst"],
  "Human Resources": ["HR Director", "HR Business Partner", "Talent Acquisition Lead", "HR Generalist", "People Ops Specialist"],
  Finance: ["Finance Director", "Financial Analyst", "Accountant", "Payroll Specialist", "Tax Consultant", "Accounts Payable"],
  "Customer Success": ["CS Director", "CS Manager", "Onboarding Specialist", "Support Lead", "CS Representative"],
  Product: ["Head of Product", "Product Manager", "Product Designer", "UX Researcher", "Product Analyst"],
}

function pick<T>(arr: T[], i: number): T { return arr[i % arr.length] }

function avatarColor(name: string): string {
  const colors = [
    "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
    "bg-amber-500/15 text-amber-700 dark:text-amber-300",
    "bg-violet-500/15 text-violet-700 dark:text-violet-300",
    "bg-rose-500/15 text-rose-700 dark:text-rose-300",
    "bg-teal-500/15 text-teal-700 dark:text-teal-300",
    "bg-orange-500/15 text-orange-700 dark:text-orange-300",
    "bg-cyan-500/15 text-cyan-700 dark:text-cyan-300",
    "bg-fuchsia-500/15 text-fuchsia-700 dark:text-fuchsia-300",
  ]
  let h = 0; for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h)
  return colors[Math.abs(h) % colors.length]
}

function rand<T>(arr: T[], seed: number): T { return arr[seed % arr.length] }

// ---- Generate Employees ----
function generateEmployees(): Employee[] {
  const employees: Employee[] = []
  const total = 82

  // Executive team (fixed)
  const execs = [
    { fn: "Vikram", ln: "Sharma", role: "CEO", dept: "Executive", deptId: "d1", mgr: null, mgrName: null, sal: 25000000, join: "2018-03-15", age: 48, exp: 22, gender: "Male" as const },
    { fn: "Sarah", ln: "Chen", role: "Sales Director", dept: "Sales", deptId: "d2", mgr: "e1", mgrName: "Vikram Sharma", sal: 8500000, join: "2019-06-01", age: 38, exp: 15, gender: "Female" as const },
    { fn: "Arjun", ln: "Mehta", role: "VP Engineering", dept: "Engineering", deptId: "d3", mgr: "e1", mgrName: "Vikram Sharma", sal: 9200000, join: "2018-08-20", age: 41, exp: 18, gender: "Male" as const },
    { fn: "Priya", ln: "Nair", role: "Marketing Director", dept: "Marketing", deptId: "d4", mgr: "e1", mgrName: "Vikram Sharma", sal: 7800000, join: "2020-01-10", age: 36, exp: 14, gender: "Female" as const },
    { fn: "Ananya", ln: "Reddy", role: "HR Director", dept: "Human Resources", deptId: "d5", mgr: "e1", mgrName: "Vikram Sharma", sal: 7200000, join: "2019-02-14", age: 39, exp: 16, gender: "Female" as const },
    { fn: "Rohit", ln: "Gupta", role: "CFO", dept: "Finance", deptId: "d6", mgr: "e1", mgrName: "Vikram Sharma", sal: 9500000, join: "2018-05-22", age: 44, exp: 20, gender: "Male" as const },
    { fn: "Marcus", ln: "Reed", role: "CS Director", dept: "Customer Success", deptId: "d7", mgr: "e2", mgrName: "Sarah Chen", sal: 6800000, join: "2020-07-15", age: 35, exp: 12, gender: "Male" as const },
    { fn: "Kavya", ln: "Iyer", role: "Head of Product", dept: "Product", deptId: "d8", mgr: "e3", mgrName: "Arjun Mehta", sal: 8100000, join: "2019-09-03", age: 34, exp: 13, gender: "Female" as const },
  ]
  execs.forEach((e, i) => {
    employees.push(makeEmployee(`e${i + 1}`, e.fn, e.ln, e.role, e.dept, e.deptId, e.mgr, e.mgrName, e.sal, e.join, e.age, e.exp, e.gender))
  })

  // Generate remaining employees
  const depts = Object.keys(roles)
  let id = 9
  for (let i = 0; i < total - execs.length; i++) {
    const dept = rand(depts, i * 7 + 3)
    const deptId = DEPARTMENTS.find(d => d.name === dept)!.id
    const roleList = roles[dept as keyof typeof roles]
    const role = rand(roleList, i * 3 + 1)
    const isMale = (i * 5 + 2) % 3 !== 0
    const fn = isMale ? rand(firstNamesM, i * 11 + 3) : rand(firstNamesF, i * 13 + 7)
    const ln = rand(lastNames, i * 17 + 5)
    const managerMap: Record<string, string> = { Executive: "e1", Sales: "e2", Engineering: "e3", Marketing: "e4", "Human Resources": "e5", Finance: "e6", "Customer Success": "e7", Product: "e8" }
    const mgrId = managerMap[dept]
    const mgr = employees.find(e => e.id === mgrId)
    const salBase: Record<string, number> = { Executive: 8000000, Sales: 4500000, Engineering: 5500000, Marketing: 4000000, "Human Resources": 3500000, Finance: 3800000, "Customer Success": 3800000, Product: 5200000 }
    const sal = (salBase[dept] || 4000000) + (i % 5) * 300000
    const joinYear = 2019 + (i % 6)
    const joinMonth = 1 + (i % 12)
    const joinDay = 1 + (i % 28)
    employees.push(makeEmployee(
      `e${id}`, fn, ln, role, dept, deptId, mgrId, mgr ? `${mgr.firstName} ${mgr.lastName}` : null,
      sal, `${joinYear}-${String(joinMonth).padStart(2, "0")}-${String(joinDay).padStart(2, "0")}`,
      24 + (i % 25), 1 + (i % 20), isMale ? "Male" : "Female"
    ))
    id++
  }
  return employees
}

function makeEmployee(
  id: string, fn: string, ln: string, role: string, dept: string, deptId: string,
  mgrId: string | null, mgrName: string | null, sal: number, join: string,
  age: number, exp: number, gender: "Male" | "Female" | "Other"
): Employee {
  const name = `${fn} ${ln}`
  const joinDate = new Date(join)
  const bd = `${String(1 + (fn.length * 3) % 12).padStart(2, "0")}-${String(1 + (ln.length * 5) % 28).padStart(2, "0")}`
  const anniv = `${String(joinDate.getMonth() + 1).padStart(2, "0")}-${String(joinDate.getDate()).padStart(2, "0")}`
  const empId = `SB-EMP-${String(parseInt(id.slice(1)) * 37).padStart(4, "0")}`
  const skillCount = 3 + (fn.length % 4)
  const skillSet: string[] = []
  for (let i = 0; i < skillCount; i++) skillSet.push(rand(skills, fn.charCodeAt(0) + i * ln.charCodeAt(0)))
  const certCount = (fn.length + ln.length) % 3
  const certSet: string[] = []
  for (let i = 0; i < certCount; i++) certSet.push(rand(certs, fn.charCodeAt(0) + i * 7))
  const statuses: Employee["status"][] = ["Active", "Active", "Active", "Active", "Active", "Remote", "Remote", "On Leave", "Active", "Active"]
  const st = rand(statuses, fn.length + ln.length)
  const workModes: Employee["workMode"][] = ["WFO", "WFO", "Remote", "Hybrid", "Hybrid", "WFO", "Remote"]
  return {
    id, empId, firstName: fn, lastName: ln,
    email: `${fn.toLowerCase()}.${ln.toLowerCase()}@supabuyer.com`,
    phone: `+91 ${80 + (fn.length % 19)}${(fn.length * 137) % 10000000}${(ln.length * 911) % 100}`,
    avatarColor: avatarColor(name),
    role, department: dept, departmentId: deptId, managerId: mgrId, managerName: mgrName,
    location: rand(locations, fn.length + ln.length),
    joinDate: join,
    employmentType: rand(["Full-time", "Full-time", "Full-time", "Contract", "Intern"], exp),
    status: st,
    workMode: rand(workModes, fn.length * 3),
    rating: 3 + ((fn.length + ln.length) % 3) + (((fn.length * 7) % 10) / 10),
    salary: sal,
    gender,
    age,
    experience: exp,
    skills: [...new Set(skillSet)],
    certifications: certSet,
    education: rand(educations, fn.length + ln.length),
    emergencyContact: { name: `${rand(firstNamesF, ln.length)} ${ln}`, phone: `+91 ${90 + (ln.length % 9)}${(ln.length * 313) % 10000000}`, relation: rand(["Spouse", "Parent", "Sibling"], ln.length) },
    bank: { bankName: rand(banks, fn.length), accountNumber: `${(fn.length * 1234567891) % 10000000000}`, ifsc: `${rand(["HDFC", "ICIC", "SBIN", "AXIS"], fn.length)}0000${(ln.length * 123) % 1000}` },
    pfNumber: `PF/MH/${(fn.length * 98765) % 100000}/${(ln.length * 43) % 100}`,
    uan: `${(fn.length * 1010101010 + ln.length * 101) % 100000000000}`,
    attendance: { present: 16 + (fn.length % 6), absent: fn.length % 3, late: fn.length % 4, wfh: ln.length % 5 },
    leaveBalance: { casual: 8 - (fn.length % 5), sick: 6 - (ln.length % 4), earned: 15 - (fn.length % 8), wfh: 5 - (ln.length % 3) },
    performanceScore: 55 + (fn.length * 3 + ln.length * 2) % 45,
    goalsCompleted: (fn.length % 4) + 1,
    goalsTotal: 5,
    trainingHours: 10 + (fn.length % 30),
    projects: [`${dept} Initiative Q4`, rand(["CRM Migration", "Mobile App v2", "Marketplace Expansion", "AI Integration", "Analytics Platform"], fn.length)],
    assets: rand([["MacBook Pro 16", "iPhone 15", "Monitor 27\""], ["Dell XPS 15", "Monitor 24\""], ["MacBook Air", "iPad Pro"], ["Windows Desktop", "Headset"]], fn.length + ln.length),
    birthday: bd,
    anniversary: anniv,
    badges: rand([["Top Performer"], ["Team Player"], ["Innovation Award"], ["5+ Years"], []], fn.length + ln.length),
  }
}

export const EMPLOYEES: Employee[] = generateEmployees()

// ---- Leave Requests ----
export const LEAVE_REQUESTS: LeaveRequest[] = [
  { id: "lr1", employeeId: "e9", employeeName: "Karan Patel", avatarColor: avatarColor("Karan Patel"), type: "Casual", startDate: "2024-12-20", endDate: "2024-12-22", days: 3, reason: "Family function out of town", status: "Pending", appliedOn: "2024-12-15", approver: "Sarah Chen" },
  { id: "lr2", employeeId: "e12", employeeName: "Divya Singh", avatarColor: avatarColor("Divya Singh"), type: "Sick", startDate: "2024-12-18", endDate: "2024-12-18", days: 1, reason: "Fever and cold", status: "Pending", appliedOn: "2024-12-17", approver: "Arjun Mehta" },
  { id: "lr3", employeeId: "e15", employeeName: "Sneha Rao", avatarColor: avatarColor("Sneha Rao"), type: "Earned", startDate: "2024-12-26", endDate: "2024-12-31", days: 4, reason: "Year-end vacation", status: "Approved", appliedOn: "2024-12-10", approver: "Priya Nair" },
  { id: "lr4", employeeId: "e22", employeeName: "Rahul Joshi", avatarColor: avatarColor("Rahul Joshi"), type: "WFH", startDate: "2024-12-19", endDate: "2024-12-20", days: 2, reason: "Internet repair at office", status: "Approved", appliedOn: "2024-12-16", approver: "Arjun Mehta" },
  { id: "lr5", employeeId: "e8", employeeName: "Kavya Iyer", avatarColor: avatarColor("Kavya Iyer"), type: "Maternity", startDate: "2024-11-01", endDate: "2025-01-31", days: 90, reason: "Maternity leave", status: "Approved", appliedOn: "2024-10-15", approver: "Ananya Reddy" },
  { id: "lr6", employeeId: "e18", employeeName: "Nikhil Verma", avatarColor: avatarColor("Nikhil Verma"), type: "Comp-off", startDate: "2024-12-21", endDate: "2024-12-21", days: 1, reason: "Worked on weekend deployment", status: "Pending", appliedOn: "2024-12-17", approver: "Arjun Mehta" },
  { id: "lr7", employeeId: "e25", employeeName: "Meera Naidu", avatarColor: avatarColor("Meera Naidu"), type: "Casual", startDate: "2024-12-23", endDate: "2024-12-25", days: 3, reason: "Personal work", status: "Rejected", appliedOn: "2024-12-14", approver: "Marcus Reed" },
  { id: "lr8", employeeId: "e30", employeeName: "Tarun Desai", avatarColor: avatarColor("Tarun Desai"), type: "Sick", startDate: "2024-12-17", endDate: "2024-12-18", days: 2, reason: "Migraine", status: "Approved", appliedOn: "2024-12-16", approver: "Rohit Gupta" },
]

// ---- Today's Attendance ----
export function generateTodayAttendance(): AttendanceRecord[] {
  return EMPLOYEES.slice(0, 30).map((e, i) => {
    const statuses: AttendanceRecord["status"][] = ["Present", "Present", "Present", "Present", "Present", "Present", "Late", "WFH", "WFH", "Present", "Absent", "Present"]
    const st = rand(statuses, i + e.firstName.length)
    const checkIn = st === "Absent" || st === "Leave" ? null : st === "Late" ? `0${9 + (i % 2)}:${30 + (i % 30)} AM` : `0${8 + (i % 2)}:${(i * 7) % 60} AM`
    const checkOut = st === "Absent" || st === "Leave" ? null : `0${6 + (i % 2)}:${(i * 11) % 60} PM`
    return {
      id: `att-${i}`, employeeId: e.id, employeeName: `${e.firstName} ${e.lastName}`,
      avatarColor: e.avatarColor, department: e.department,
      date: new Date().toISOString().split("T")[0],
      checkIn, checkOut, hours: st === "Absent" ? 0 : 7 + (i % 3) + (i % 10) / 10,
      status: st, shift: rand(["9:00 AM - 6:00 PM", "10:00 AM - 7:00 PM", "11:00 AM - 8:00 PM"], i),
    }
  })
}

// ---- Performance Reviews ----
export const PERFORMANCE_REVIEWS: PerformanceReview[] = EMPLOYEES.slice(0, 20).map((e, i) => ({
  id: `pr-${i}`, employeeId: e.id, employeeName: `${e.firstName} ${e.lastName}`,
  avatarColor: e.avatarColor, period: rand(["Q1 2024", "Q2 2024", "Q3 2024", "H1 2024", "Annual 2023"], i),
  score: e.performanceScore, rating: Math.round(e.rating),
  goalsAchieved: e.goalsCompleted, goalsTotal: e.goalsTotal,
  status: rand(["Completed", "Completed", "In Progress", "Pending"], i),
  reviewer: e.managerName || "Vikram Sharma",
  feedback: rand([
    "Consistently exceeds expectations. Strong leadership and initiative. Recommend for promotion.",
    "Solid performer with good technical skills. Needs to work on cross-team collaboration.",
    "Excellent execution on deliverables. Great team player. Ready for more responsibility.",
    "Meets expectations. Focus areas: time management and stakeholder communication.",
    "Outstanding contributor. Drives innovation and mentors juniors effectively.",
  ], i),
  promotionRecommended: e.performanceScore > 80 && i % 3 === 0,
}))

// ---- Job Postings ----
export const JOB_POSTINGS: JobPosting[] = [
  { id: "job1", title: "Senior Frontend Engineer", department: "Engineering", location: "Bengaluru", type: "Full-time", status: "Open", applicants: 48, shortlisted: 12, interviewed: 6, offered: 1, postedOn: "2024-11-20", urgency: "High" },
  { id: "job2", title: "Account Executive", department: "Sales", location: "Mumbai", type: "Full-time", status: "Open", applicants: 35, shortlisted: 8, interviewed: 4, offered: 0, postedOn: "2024-12-01", urgency: "Critical" },
  { id: "job3", title: "Product Designer", department: "Product", location: "Bengaluru", type: "Full-time", status: "Open", applicants: 62, shortlisted: 15, interviewed: 8, offered: 2, postedOn: "2024-11-15", urgency: "Medium" },
  { id: "job4", title: "Data Engineer", department: "Engineering", location: "Remote-India", type: "Full-time", status: "Open", applicants: 41, shortlisted: 10, interviewed: 3, offered: 0, postedOn: "2024-12-05", urgency: "High" },
  { id: "job5", title: "Marketing Intern", department: "Marketing", location: "Delhi NCR", type: "Intern", status: "Open", applicants: 28, shortlisted: 6, interviewed: 2, offered: 0, postedOn: "2024-12-10", urgency: "Low" },
  { id: "job6", title: "HR Business Partner", department: "Human Resources", location: "Hyderabad", type: "Full-time", status: "On Hold", applicants: 19, shortlisted: 4, interviewed: 1, offered: 0, postedOn: "2024-11-28", urgency: "Medium" },
  { id: "job7", title: "Customer Success Manager", department: "Customer Success", location: "Pune", type: "Full-time", status: "Open", applicants: 33, shortlisted: 9, interviewed: 5, offered: 1, postedOn: "2024-12-08", urgency: "High" },
]

// ---- Applicants (pipeline) ----
export const APPLICANTS: Applicant[] = [
  { id: "ap1", name: "Riya Kapoor", email: "riya.k@email.com", avatarColor: avatarColor("Riya Kapoor"), position: "Senior Frontend Engineer", stage: "Interview", experience: 6, rating: 4.5, source: "LinkedIn", appliedOn: "2024-12-01" },
  { id: "ap2", name: "Arnav Malhotra", email: "arnav.m@email.com", avatarColor: avatarColor("Arnav Malhotra"), position: "Account Executive", stage: "Screening", experience: 4, rating: 3.8, source: "Naukri", appliedOn: "2024-12-10" },
  { id: "ap3", name: "Ishita Bose", email: "ishita.b@email.com", avatarColor: avatarColor("Ishita Bose"), position: "Product Designer", stage: "Offer", experience: 5, rating: 4.8, source: "Referral", appliedOn: "2024-11-20" },
  { id: "ap4", name: "Vivaan Sharma", email: "vivaan.s@email.com", avatarColor: avatarColor("Vivaan Sharma"), position: "Data Engineer", stage: "Applied", experience: 3, rating: 3.5, source: "Careers Page", appliedOn: "2024-12-12" },
  { id: "ap5", name: "Ananya Pillai", email: "ananya.p@email.com", avatarColor: avatarColor("Ananya Pillai"), position: "Senior Frontend Engineer", stage: "Interview", experience: 7, rating: 4.2, source: "LinkedIn", appliedOn: "2024-12-05" },
  { id: "ap6", name: "Reyansh Gupta", email: "reyansh.g@email.com", avatarColor: avatarColor("Reyansh Gupta"), position: "Customer Success Manager", stage: "Hired", experience: 8, rating: 4.6, source: "Referral", appliedOn: "2024-11-25" },
  { id: "ap7", name: "Saanvi Desai", email: "saanvi.d@email.com", avatarColor: avatarColor("Saanvi Desai"), position: "Product Designer", stage: "Interview", experience: 4, rating: 4.0, source: "Behance", appliedOn: "2024-12-08" },
  { id: "ap8", name: "Ayaan Reddy", email: "ayaan.r@email.com", avatarColor: avatarColor("Ayaan Reddy"), position: "Account Executive", stage: "Rejected", experience: 2, rating: 2.8, source: "Naukri", appliedOn: "2024-12-03" },
  { id: "ap9", name: "Diya Joshi", email: "diya.j@email.com", avatarColor: avatarColor("Diya Joshi"), position: "Data Engineer", stage: "Screening", experience: 5, rating: 4.1, source: "LinkedIn", appliedOn: "2024-12-11" },
  { id: "ap10", name: "Vihaan Nair", email: "vihaan.n@email.com", avatarColor: avatarColor("Vihaan Nair"), position: "Senior Frontend Engineer", stage: "Applied", experience: 4, rating: 3.2, source: "Careers Page", appliedOn: "2024-12-14" },
]

// ---- Training ----
export const TRAINING_PROGRAMS = [
  { id: "t1", title: "Advanced React & Next.js", category: "Technical", enrolled: 18, completed: 12, hours: 24, rating: 4.7, instructor: "Arjun Mehta" },
  { id: "t2", title: "Sales Excellence Program", category: "Sales", enrolled: 15, completed: 10, hours: 16, rating: 4.5, instructor: "Sarah Chen" },
  { id: "t3", title: "Leadership Essentials", category: "Soft Skills", enrolled: 22, completed: 18, hours: 20, rating: 4.8, instructor: "Vikram Sharma" },
  { id: "t4", title: "Data Analytics with Power BI", category: "Technical", enrolled: 12, completed: 8, hours: 18, rating: 4.4, instructor: "Kavya Iyer" },
  { id: "t5", title: "HR Compliance & Labour Laws", category: "Compliance", enrolled: 5, completed: 5, hours: 12, rating: 4.6, instructor: "Ananya Reddy" },
  { id: "t6", title: "Cloud Architecture (AWS)", category: "Technical", enrolled: 14, completed: 6, hours: 30, rating: 4.5, instructor: "External: AWS" },
]

// ---- HR KPIs ----
export function getHRKPIs() {
  const total = EMPLOYEES.length
  const active = EMPLOYEES.filter(e => e.status === "Active" || e.status === "Remote").length
  const onLeave = EMPLOYEES.filter(e => e.status === "On Leave").length
  const remote = EMPLOYEES.filter(e => e.workMode === "Remote" || e.workMode === "Hybrid").length
  const wfo = EMPLOYEES.filter(e => e.workMode === "WFO").length
  const contract = EMPLOYEES.filter(e => e.employmentType === "Contract").length
  const interns = EMPLOYEES.filter(e => e.employmentType === "Intern").length
  const todayAtt = generateTodayAttendance()
  const presentToday = todayAtt.filter(a => a.status === "Present" || a.status === "WFH").length
  const lateToday = todayAtt.filter(a => a.status === "Late").length
  const absentToday = todayAtt.filter(a => a.status === "Absent").length
  const attendancePct = Math.round((presentToday / todayAtt.length) * 100)
  const avgRating = (EMPLOYEES.reduce((s, e) => s + e.rating, 0) / total).toFixed(1)
  const totalPayroll = EMPLOYEES.reduce((s, e) => s + e.salary, 0)
  const pendingLeaves = LEAVE_REQUESTS.filter(l => l.status === "Pending").length
  const openPositions = JOB_POSTINGS.filter(j => j.status === "Open").length
  const totalApplicants = JOB_POSTINGS.reduce((s, j) => s + j.applicants, 0)
  const avgPerfScore = Math.round(EMPLOYEES.reduce((s, e) => s + e.performanceScore, 0) / total)
  const promotionCandidates = EMPLOYEES.filter(e => e.performanceScore > 80).length
  const attritionRate = 8.2 // %
  const satisfactionScore = 4.2 // /5
  const today = new Date()
  const mmdd = `${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`
  const birthdays = EMPLOYEES.filter(e => e.birthday === mmdd)
  const anniversaries = EMPLOYEES.filter(e => e.anniversary === mmdd)

  return {
    total, active, onLeave, remote, wfo, contract, interns, inactive: total - active - onLeave,
    presentToday, lateToday, absentToday, attendancePct,
    avgRating, totalPayroll, pendingLeaves, openPositions, totalApplicants,
    avgPerfScore, promotionCandidates, attritionRate, satisfactionScore,
    birthdays, anniversaries, departments: DEPARTMENTS.length,
  }
}

// ---- Workforce distribution data for charts ----
export function getWorkforceDistributions() {
  const deptDist = DEPARTMENTS.map(d => ({ name: d.name, value: EMPLOYEES.filter(e => e.departmentId === d.id).length, color: d.color }))
  const genderDist = [
    { name: "Male", value: EMPLOYEES.filter(e => e.gender === "Male").length },
    { name: "Female", value: EMPLOYEES.filter(e => e.gender === "Female").length },
    { name: "Other", value: EMPLOYEES.filter(e => e.gender === "Other").length },
  ]
  const ageBuckets = [
    { name: "20-25", value: EMPLOYEES.filter(e => e.age >= 20 && e.age <= 25).length },
    { name: "26-30", value: EMPLOYEES.filter(e => e.age >= 26 && e.age <= 30).length },
    { name: "31-35", value: EMPLOYEES.filter(e => e.age >= 31 && e.age <= 35).length },
    { name: "36-40", value: EMPLOYEES.filter(e => e.age >= 36 && e.age <= 40).length },
    { name: "41+", value: EMPLOYEES.filter(e => e.age > 40).length },
  ]
  const expBuckets = [
    { name: "0-2 yrs", value: EMPLOYEES.filter(e => e.experience <= 2).length },
    { name: "3-5 yrs", value: EMPLOYEES.filter(e => e.experience >= 3 && e.experience <= 5).length },
    { name: "6-10 yrs", value: EMPLOYEES.filter(e => e.experience >= 6 && e.experience <= 10).length },
    { name: "11-15 yrs", value: EMPLOYEES.filter(e => e.experience >= 11 && e.experience <= 15).length },
    { name: "16+ yrs", value: EMPLOYEES.filter(e => e.experience > 15).length },
  ]
  // Headcount growth (12 months)
  const headcountGrowth = [
    { month: "Jan", count: 68, hires: 3, exits: 1 },
    { month: "Feb", count: 70, hires: 3, exits: 1 },
    { month: "Mar", count: 73, hires: 4, exits: 1 },
    { month: "Apr", count: 74, hires: 2, exits: 1 },
    { month: "May", count: 76, hires: 3, exits: 1 },
    { month: "Jun", count: 78, hires: 3, exits: 1 },
    { month: "Jul", count: 79, hires: 2, exits: 1 },
    { month: "Aug", count: 80, hires: 2, exits: 2 },
    { month: "Sep", count: 81, hires: 2, exits: 1 },
    { month: "Oct", count: 80, hires: 1, exits: 2 },
    { month: "Nov", count: 81, hires: 2, exits: 1 },
    { month: "Dec", count: 82, hires: 2, exits: 1 },
  ]
  // Attendance trend (7 days)
  const attendanceTrend = [
    { day: "Mon", present: 74, late: 5, absent: 3 },
    { day: "Tue", present: 76, late: 3, absent: 3 },
    { day: "Wed", present: 78, late: 2, absent: 2 },
    { day: "Thu", present: 75, late: 4, absent: 3 },
    { day: "Fri", present: 72, late: 6, absent: 4 },
    { day: "Sat", present: 45, late: 1, absent: 36 },
    { day: "Sun", present: 8, late: 0, absent: 74 },
  ]
  // Salary distribution by department
  const salaryByDept = DEPARTMENTS.map(d => {
    const deptEmps = EMPLOYEES.filter(e => e.departmentId === d.id)
    const total = deptEmps.reduce((s, e) => s + e.salary, 0)
    return { dept: d.name, avg: deptEmps.length > 0 ? Math.round(total / deptEmps.length) : 0, total }
  })
  return { deptDist, genderDist, ageBuckets, expBuckets, headcountGrowth, attendanceTrend, salaryByDept }
}

// ---- AI Insights ----
export function getAIInsights() {
  return [
    { type: "attrition", icon: "AlertTriangle", tone: "danger", title: "Attrition Risk: 3 Employees", desc: "Sneha Rao, Rahul Joshi, and Tarun Desai show declining engagement scores. Recommend check-ins within 7 days.", action: "View at-risk employees" },
    { type: "promotion", icon: "TrendingUp", tone: "success", title: "8 Promotion Candidates", desc: "8 employees exceed performance score 80 with consistent quarterly ratings. Review for Q4 promotions.", action: "Review candidates" },
    { type: "workload", icon: "Activity", tone: "warning", title: "Workload Imbalance in Engineering", desc: "Engineering team averaging 48 hrs/week vs company avg 42. Consider hiring 2 senior engineers.", action: "View workload analysis" },
    { type: "attendance", icon: "Clock", tone: "info", title: "Attendance Anomaly Detected", desc: "Friday late arrivals up 40% this month. Pattern suggests flexible Friday policy review.", action: "View attendance report" },
    { type: "training", icon: "GraduationCap", tone: "brand", title: "Training Gap: Cloud Architecture", desc: "Only 6/14 completed AWS training. 8 engineers need completion before Q1 cloud migration.", action: "Send reminders" },
    { type: "health", icon: "Heart", tone: "success", title: "Employee Health Score: 78/100", desc: "Overall workforce health is good. Engagement up 5%, satisfaction at 4.2/5. Wellness program showing impact.", action: "View health dashboard" },
  ]
}

// ---- Roles & Permissions (RBAC) ----
export const ROLES = [
  { id: "r1", name: "Super Admin", description: "Full system access", users: 2, color: "bg-rose-500/15 text-rose-700 dark:text-rose-300", system: true },
  { id: "r2", name: "HR Admin", description: "Manage HRMS, employees, payroll", users: 3, color: "bg-teal-500/15 text-teal-700 dark:text-teal-300", system: true },
  { id: "r3", name: "Sales Manager", description: "Manage sales team, pipeline, reports", users: 5, color: "bg-amber-500/15 text-amber-700 dark:text-amber-300", system: false },
  { id: "r4", name: "Account Executive", description: "Manage leads, deals, customers", users: 12, color: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300", system: false },
  { id: "r5", name: "Engineer", description: "Access to projects, code, tasks", users: 24, color: "bg-violet-500/15 text-violet-700 dark:text-violet-300", system: false },
  { id: "r6", name: "Marketing Specialist", description: "Manage campaigns, content, analytics", users: 8, color: "bg-rose-500/15 text-rose-700 dark:text-rose-300", system: false },
  { id: "r7", name: "Finance Officer", description: "Manage invoices, payroll, reports", users: 4, color: "bg-cyan-500/15 text-cyan-700 dark:text-cyan-300", system: false },
  { id: "r8", name: "Support Agent", description: "Handle tickets, customer communication", users: 6, color: "bg-orange-500/15 text-orange-700 dark:text-orange-300", system: false },
  { id: "r9", name: "Viewer", description: "Read-only access to dashboards", users: 3, color: "bg-muted text-muted-foreground", system: false },
]

export const PERMISSION_MODULES = [
  "CRM - Leads", "CRM - Customers", "CRM - Pipeline", "CRM - Quotations",
  "Inventory", "Invoice", "HRMS", "Analytics", "Reports", "Admin Settings", "User Management"
]
export const PERMISSION_ACTIONS = ["View", "Create", "Edit", "Delete", "Approve", "Export"]

// Permission matrix: roleId -> { module -> [allowed actions] }
export const PERMISSION_MATRIX: Record<string, Record<string, string[]>> = {
  r1: Object.fromEntries(PERMISSION_MODULES.map(m => [m, PERMISSION_ACTIONS])), // Super Admin: all
  r2: Object.fromEntries(PERMISSION_MODULES.map(m => [m, m === "HRMS" || m === "Reports" || m === "Analytics" ? PERMISSION_ACTIONS : ["View"]])),
  r3: Object.fromEntries(PERMISSION_MODULES.map(m => [m, ["CRM - Leads", "CRM - Customers", "CRM - Pipeline", "CRM - Quotations", "Analytics", "Reports"].includes(m) ? ["View", "Create", "Edit", "Export"] : ["View"]])),
  r4: Object.fromEntries(PERMISSION_MODULES.map(m => [m, ["CRM - Leads", "CRM - Customers", "CRM - Pipeline", "CRM - Quotations"].includes(m) ? ["View", "Create", "Edit"] : ["View"]])),
  r5: Object.fromEntries(PERMISSION_MODULES.map(m => [m, ["Inventory", "Reports"].includes(m) ? ["View", "Create", "Edit"] : ["View"]])),
  r6: Object.fromEntries(PERMISSION_MODULES.map(m => [m, ["Analytics", "Reports"].includes(m) ? ["View", "Create", "Edit", "Export"] : ["View"]])),
  r7: Object.fromEntries(PERMISSION_MODULES.map(m => [m, ["Invoice", "Reports", "Analytics"].includes(m) ? ["View", "Create", "Edit", "Export"] : ["View"]])),
  r8: Object.fromEntries(PERMISSION_MODULES.map(m => [m, ["CRM - Customers"].includes(m) ? ["View", "Create", "Edit"] : ["View"]])),
  r9: Object.fromEntries(PERMISSION_MODULES.map(m => [m, ["View"]])),
}
