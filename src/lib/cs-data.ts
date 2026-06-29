// SupaBuyer Customer Success — Data Layer

export interface CustomerAccount {
  id: string
  name: string
  segment: "Enterprise" | "SMB" | "Startup" | "VIP"
  healthScore: number // 0-100
  adoptionScore: number // 0-100
  maturityScore: number // 0-100
  relationshipScore: number // 0-100
  status: "Onboarding" | "Active" | "At Risk" | "Churned" | "Renewed"
  mrr: number
  arr: number
  contractEndDate: string
  onboardingStage: "Kickoff" | "Setup" | "Training" | "Go-Live" | "Adoption" | "Complete"
  onboardingProgress: number // 0-100
  csOwner: string
  industry: string
  stakeholders: Stakeholder[]
  usageMetrics: { feature: string; adoption: number; lastUsed: string }[]
  journeyStage: string
  renewalRisk: "Low" | "Medium" | "High" | "Critical"
  competitors: string[]
  referrals: number
  parentCompany?: string
  childCompanies?: string[]
  lastTouchpoint: string
  npsScore: number
}

export interface Stakeholder {
  id: string
  name: string
  role: string
  influence: "Decision Maker" | "Influencer" | "Champion" | "User" | "Blocker"
  relationship: "Strong" | "Good" | "Neutral" | "Weak"
  engagement: number // 0-100
}

const accounts = [
  { name: "Nexus Technologies", segment: "Enterprise", health: 92, adoption: 88, maturity: 85, rel: 90, status: "Active", mrr: 350000, contractEnd: "2025-03-15", onbStage: "Complete", onbProg: 100, csOwner: "Aiko Tanaka", industry: "Technology", renewRisk: "Low", nps: 9 },
  { name: "Apex Industries", segment: "Enterprise", health: 85, adoption: 72, maturity: 78, rel: 82, status: "Active", mrr: 280000, contractEnd: "2025-06-20", onbStage: "Complete", onbProg: 100, csOwner: "Marcus Reed", industry: "Manufacturing", renewRisk: "Low", nps: 8 },
  { name: "Vertex Solutions", segment: "Enterprise", health: 78, adoption: 65, maturity: 70, rel: 75, status: "Active", mrr: 220000, contractEnd: "2025-01-10", onbStage: "Complete", onbProg: 100, csOwner: "Aiko Tanaka", industry: "Technology", renewRisk: "Medium", nps: 7 },
  { name: "Quantum Labs", segment: "VIP", health: 88, adoption: 82, maturity: 80, rel: 85, status: "Active", mrr: 180000, contractEnd: "2025-04-30", onbStage: "Complete", onbProg: 100, csOwner: "Priya Patel", industry: "Biotech", renewRisk: "Low", nps: 9 },
  { name: "Stellar Dynamics", segment: "VIP", health: 72, adoption: 55, maturity: 60, rel: 68, status: "At Risk", mrr: 150000, contractEnd: "2025-02-28", onbStage: "Complete", onbProg: 100, csOwner: "Marcus Reed", industry: "Aerospace", renewRisk: "High", nps: 5 },
  { name: "Pioneer Group", segment: "SMB", health: 68, adoption: 48, maturity: 52, rel: 65, status: "Active", mrr: 85000, contractEnd: "2025-05-15", onbStage: "Adoption", onbProg: 75, csOwner: "Priya Patel", industry: "Finance", renewRisk: "Medium", nps: 6 },
  { name: "Horizon Systems", segment: "SMB", health: 55, adoption: 35, maturity: 40, rel: 50, status: "At Risk", mrr: 65000, contractEnd: "2025-01-05", onbStage: "Complete", onbProg: 100, csOwner: "Diego Torres", industry: "Logistics", renewRisk: "Critical", nps: 4 },
  { name: "Cobalt Manufacturing", segment: "SMB", health: 45, adoption: 28, maturity: 30, rel: 42, status: "At Risk", mrr: 52000, contractEnd: "2024-12-30", onbStage: "Complete", onbProg: 100, csOwner: "Diego Torres", industry: "Manufacturing", renewRisk: "Critical", nps: 3 },
  { name: "Beacon Digital", segment: "Startup", health: 82, adoption: 70, maturity: 65, rel: 78, status: "Onboarding", mrr: 38000, contractEnd: "2025-08-01", onbStage: "Training", onbProg: 45, csOwner: "Priya Patel", industry: "Media", renewRisk: "Low", nps: 8 },
  { name: "Cipher Analytics", segment: "Startup", health: 76, adoption: 62, maturity: 58, rel: 72, status: "Onboarding", mrr: 32000, contractEnd: "2025-09-15", onbStage: "Setup", onbProg: 25, csOwner: "Aiko Tanaka", industry: "Technology", renewRisk: "Low", nps: 7 },
]

const stakeholderNames = ["Vikram Sharma", "Meena Iyer", "Arvind Menon", "Nisha Jain", "Sanjay Bhat", "Deepak Verma", "Farah Khan", "Rahul Joshi"]
const stakeholderRoles = ["CEO", "CTO", "VP Operations", "IT Director", "Procurement Head", "Finance Director", "Project Manager", "Department Head"]
const influences: Stakeholder["influence"][] = ["Decision Maker", "Influencer", "Champion", "User", "Blocker"]
const relationships: Stakeholder["relationship"][] = ["Strong", "Good", "Neutral", "Weak"]
const features = ["Dashboard", "Pipeline", "Leads", "Reports", "AI Insights", "Mobile App", "API", "Integrations", "Automation", "Email Tracking"]

export const CUSTOMER_ACCOUNTS: CustomerAccount[] = accounts.map((a, i) => {
  const stakeholderCount = 3 + (i % 3)
  const stakeholders: Stakeholder[] = Array.from({ length: stakeholderCount }).map((_, j) => ({
    id: `st-${i}-${j}`,
    name: stakeholderNames[(i * 2 + j) % stakeholderNames.length],
    role: stakeholderRoles[(i + j) % stakeholderRoles.length],
    influence: influences[(i + j * 2) % influences.length],
    relationship: relationships[(i + j) % relationships.length],
    engagement: 40 + ((i * 7 + j * 13) % 55),
  }))
  const usageMetrics = features.slice(0, 5 + (i % 4)).map((f, j) => ({
    feature: f,
    adoption: 20 + ((i * 11 + j * 17) % 75),
    lastUsed: new Date(Date.now() - (j * 2 + i) * 86400000).toISOString().split("T")[0],
  }))
  const journeyStages = ["Awareness", "Evaluation", "Onboarding", "Adoption", "Expansion", "Renewal"]
  return {
    id: `ca-${i}`,
    name: a.name,
    segment: a.segment as CustomerAccount["segment"],
    healthScore: a.health,
    adoptionScore: a.adoption,
    maturityScore: a.maturity,
    relationshipScore: a.rel,
    status: a.status as CustomerAccount["status"],
    mrr: a.mrr,
    arr: a.mrr * 12,
    contractEndDate: a.contractEnd,
    onboardingStage: a.onbStage as CustomerAccount["onboardingStage"],
    onboardingProgress: a.onbProg,
    csOwner: a.csOwner,
    industry: a.industry,
    stakeholders,
    usageMetrics,
    journeyStage: journeyStages[Math.min(i, journeyStages.length - 1)],
    renewalRisk: a.renewRisk as CustomerAccount["renewalRisk"],
    competitors: i % 3 === 0 ? ["Salesforce", "HubSpot"] : i % 4 === 0 ? ["Zoho"] : [],
    referrals: i % 5 === 0 ? 2 : i % 3 === 0 ? 1 : 0,
    parentCompany: i === 0 ? undefined : i % 4 === 0 ? "Nexus Technologies" : undefined,
    childCompanies: i === 0 ? ["Vertex Solutions", "Pioneer Group"] : undefined,
    lastTouchpoint: new Date(Date.now() - i * 2 * 86400000).toISOString().split("T")[0],
    npsScore: a.nps,
  }
})

export const ONBOARDING_STAGES: CustomerAccount["onboardingStage"][] = ["Kickoff", "Setup", "Training", "Go-Live", "Adoption", "Complete"]

export function getCSKPIs() {
  const total = CUSTOMER_ACCOUNTS.length
  const active = CUSTOMER_ACCOUNTS.filter(a => a.status === "Active").length
  const atRisk = CUSTOMER_ACCOUNTS.filter(a => a.status === "At Risk").length
  const onboarding = CUSTOMER_ACCOUNTS.filter(a => a.status === "Onboarding").length
  const totalMRR = CUSTOMER_ACCOUNTS.reduce((s, a) => s + a.mrr, 0)
  const totalARR = CUSTOMER_ACCOUNTS.reduce((s, a) => s + a.arr, 0)
  const avgHealth = Math.round(CUSTOMER_ACCOUNTS.reduce((s, a) => s + a.healthScore, 0) / total)
  const avgAdoption = Math.round(CUSTOMER_ACCOUNTS.reduce((s, a) => s + a.adoptionScore, 0) / total)
  const renewalsDue = CUSTOMER_ACCOUNTS.filter(a => new Date(a.contractEndDate).getTime() - Date.now() < 90 * 86400000).length
  const avgNPS = (CUSTOMER_ACCOUNTS.reduce((s, a) => s + a.npsScore, 0) / total).toFixed(1)
  const churnRisk = CUSTOMER_ACCOUNTS.filter(a => a.renewalRisk === "High" || a.renewalRisk === "Critical").length
  const churnRiskValue = CUSTOMER_ACCOUNTS.filter(a => a.renewalRisk === "High" || a.renewalRisk === "Critical").reduce((s, a) => s + a.arr, 0)
  return { total, active, atRisk, onboarding, totalMRR, totalARR, avgHealth, avgAdoption, renewalsDue, avgNPS, churnRisk, churnRiskValue }
}

export function getCSCharts() {
  const healthDist = [
    { range: "90-100", count: CUSTOMER_ACCOUNTS.filter(a => a.healthScore >= 90).length, color: "oklch(0.62 0.15 162)" },
    { range: "75-89", count: CUSTOMER_ACCOUNTS.filter(a => a.healthScore >= 75 && a.healthScore < 90).length, color: "oklch(0.7 0.17 195)" },
    { range: "60-74", count: CUSTOMER_ACCOUNTS.filter(a => a.healthScore >= 60 && a.healthScore < 75).length, color: "oklch(0.75 0.16 80)" },
    { range: "45-59", count: CUSTOMER_ACCOUNTS.filter(a => a.healthScore >= 45 && a.healthScore < 60).length, color: "oklch(0.72 0.21 350)" },
    { range: "0-44", count: CUSTOMER_ACCOUNTS.filter(a => a.healthScore < 45).length, color: "oklch(0.65 0.2 30)" },
  ]
  const adoptionTrend = [
    { month: "Jul", adoption: 58, health: 72 },
    { month: "Aug", adoption: 62, health: 74 },
    { month: "Sep", adoption: 65, health: 76 },
    { month: "Oct", adoption: 68, health: 78 },
    { month: "Nov", adoption: 71, health: 80 },
    { month: "Dec", adoption: 74, health: 82 },
  ]
  const featureAdoption = [
    { feature: "Dashboard", adoption: 92 },
    { feature: "Pipeline", adoption: 85 },
    { feature: "Leads", adoption: 78 },
    { feature: "Reports", adoption: 65 },
    { feature: "AI Insights", adoption: 52 },
    { feature: "Mobile App", adoption: 45 },
    { feature: "API", adoption: 38 },
    { feature: "Automation", adoption: 32 },
  ]
  const segmentDist = [
    { name: "Enterprise", value: CUSTOMER_ACCOUNTS.filter(a => a.segment === "Enterprise").length, color: "oklch(0.62 0.15 162)" },
    { name: "VIP", value: CUSTOMER_ACCOUNTS.filter(a => a.segment === "VIP").length, color: "oklch(0.75 0.16 80)" },
    { name: "SMB", value: CUSTOMER_ACCOUNTS.filter(a => a.segment === "SMB").length, color: "oklch(0.6 0.18 300)" },
    { name: "Startup", value: CUSTOMER_ACCOUNTS.filter(a => a.segment === "Startup").length, color: "oklch(0.6 0.13 230)" },
  ]
  const renewalTimeline = [
    { month: "Jan", renewals: 2, value: 117000 },
    { month: "Feb", renewals: 1, value: 150000 },
    { month: "Mar", renewals: 1, value: 350000 },
    { month: "Apr", renewals: 1, value: 180000 },
    { month: "May", renewals: 1, value: 85000 },
    { month: "Jun", renewals: 1, value: 280000 },
    { month: "Aug", renewals: 1, value: 38000 },
    { month: "Sep", renewals: 1, value: 32000 },
  ]
  return { healthDist, adoptionTrend, featureAdoption, segmentDist, renewalTimeline }
}

export function getCSInsights() {
  return [
    { icon: "AlertTriangle", tone: "danger", title: "2 Accounts at Critical Churn Risk", desc: "Horizon Systems and Cobalt Manufacturing show declining adoption (-15%) and low NPS (3-4). Immediate intervention needed to save ₹13.9L ARR.", action: "View at-risk accounts" },
    { icon: "TrendingUp", tone: "success", title: "3 Renewals Due in 90 Days", desc: "Vertex Solutions, Stellar Dynamics, and Cobalt have contracts expiring. Total ₹6.2L MRR at stake. Start renewal conversations now.", action: "View renewal pipeline" },
    { icon: "Lightbulb", tone: "brand", title: "Upsell Opportunity: AI Insights Add-on", desc: "Nexus Technologies and Quantum Labs have 80%+ adoption of core features. Ready for AI Insights upsell — ₹6L incremental ARR.", action: "View upsell candidates" },
    { icon: "Users", tone: "info", title: "2 Onboarding Accounts Need Attention", desc: "Beacon Digital (45%) and Cipher Analytics (25%) are behind on onboarding milestones. Schedule training sessions.", action: "View onboarding tracker" },
    { icon: "Award", tone: "success", title: "NPS Score Improving: 6.8 → 7.2", desc: "Overall NPS up 0.4 points this quarter. Nexus and Quantum are promoters (NPS 9). Consider referral program.", action: "View NPS breakdown" },
    { icon: "Activity", tone: "warning", title: "Low Feature Adoption: Automation (32%)", desc: "Only 32% of customers use Workflow Automation. Consider targeted training campaign to boost adoption.", action: "View feature analytics" },
  ]
}
