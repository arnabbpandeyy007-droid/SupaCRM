// SupaBuyer BI — Enterprise Business Intelligence Data Layer
// Comprehensive analytics data for Power BI-style dashboards

// ---- Executive KPIs ----
export function getExecutiveKPIs() {
  return {
    totalRevenue: 62800000,
    monthlyRevenue: 5800000,
    annualRevenue: 62800000,
    salesGrowth: 12.5,
    grossProfit: 38400000,
    netProfit: 21800000,
    pipelineValue: 26600000,
    forecastRevenue: 71500000,
    openDeals: 36,
    wonDeals: 24,
    lostDeals: 8,
    winRate: 75,
    avgDealSize: 2400000,
    avgSalesCycle: 42, // days
    leadConversionRate: 18.5,
    clv: 850000, // customer lifetime value
    cac: 45000, // customer acquisition cost
    mrr: 4200000,
    arr: 50400000,
    churnRate: 3.2,
    csatScore: 4.4,
    nps: 68,
    activeCustomers: 32,
    newCustomers: 8,
    returningCustomers: 24,
    avgResponseTime: 2.5, // hours
    openTickets: 6,
    outstandingPayments: 3200000,
  }
}

// ---- Revenue Trends ----
export function getRevenueTrends() {
  const monthly = [
    { month: "Jan", revenue: 4200000, target: 4500000, expense: 2800000, profit: 1400000 },
    { month: "Feb", revenue: 4450000, target: 4500000, expense: 2950000, profit: 1500000 },
    { month: "Mar", revenue: 4800000, target: 4600000, expense: 3100000, profit: 1700000 },
    { month: "Apr", revenue: 4650000, target: 4700000, expense: 3050000, profit: 1600000 },
    { month: "May", revenue: 5100000, target: 4800000, expense: 3300000, profit: 1800000 },
    { month: "Jun", revenue: 5350000, target: 4900000, expense: 3450000, profit: 1900000 },
    { month: "Jul", revenue: 5600000, target: 5000000, expense: 3600000, profit: 2000000 },
    { month: "Aug", revenue: 5450000, target: 5100000, expense: 3550000, profit: 1900000 },
    { month: "Sep", revenue: 5800000, target: 5200000, expense: 3750000, profit: 2050000 },
    { month: "Oct", revenue: 6100000, target: 5300000, expense: 3900000, profit: 2200000 },
    { month: "Nov", revenue: 6350000, target: 5400000, expense: 4000000, profit: 2350000 },
    { month: "Dec", revenue: 6280000, target: 5500000, expense: 3950000, profit: 2330000 },
  ]
  const quarterly = [
    { quarter: "Q1", revenue: 13450000, target: 13600000, deals: 8 },
    { quarter: "Q2", revenue: 15100000, target: 14400000, deals: 9 },
    { quarter: "Q3", revenue: 16850000, target: 15300000, deals: 11 },
    { quarter: "Q4", revenue: 18730000, target: 16200000, deals: 12 },
  ]
  const yearly = [
    { year: "2020", revenue: 28000000, deals: 48 },
    { year: "2021", revenue: 35000000, deals: 62 },
    { year: "2022", revenue: 42000000, deals: 78 },
    { year: "2023", revenue: 52000000, deals: 95 },
    { year: "2024", revenue: 62800000, deals: 112 },
  ]
  return { monthly, quarterly, yearly }
}

// ---- Sales Analytics ----
export function getSalesAnalytics() {
  const funnel = [
    { stage: "Leads", count: 480, value: 24000000, conversion: 100 },
    { stage: "Qualified", count: 216, value: 18000000, conversion: 45 },
    { stage: "Proposal", count: 130, value: 12000000, conversion: 27 },
    { stage: "Negotiation", count: 72, value: 8000000, conversion: 15 },
    { stage: "Won", count: 36, value: 4200000, conversion: 7.5 },
  ]
  const leaderboard = [
    { name: "Sarah Chen", revenue: 8500000, deals: 8, target: 5000000, attainment: 170 },
    { name: "Marcus Reed", revenue: 6200000, deals: 6, target: 5000000, attainment: 124 },
    { name: "Priya Patel", revenue: 5800000, deals: 7, target: 5000000, attainment: 116 },
    { name: "Diego Torres", revenue: 4200000, deals: 5, target: 5000000, attainment: 84 },
    { name: "Aiko Tanaka", revenue: 3800000, deals: 4, target: 5000000, attainment: 76 },
  ]
  const dealStages = [
    { stage: "Prospecting", count: 12, value: 8720000 },
    { stage: "Qualification", count: 8, value: 5400000 },
    { stage: "Proposal", count: 6, value: 4200000 },
    { stage: "Negotiation", count: 10, value: 8280000 },
  ]
  const winLoss = [
    { name: "Won", value: 24, color: "oklch(0.62 0.15 162)" },
    { name: "Lost", value: 8, color: "oklch(0.65 0.2 30)" },
    { name: "Open", value: 36, color: "oklch(0.75 0.16 80)" },
  ]
  const revenueByProduct = [
    { product: "CRM License", revenue: 18500000 },
    { product: "Marketplace", revenue: 12200000 },
    { product: "Inventory", revenue: 9800000 },
    { product: "AI Add-on", revenue: 6500000 },
    { product: "Support", revenue: 4200000 },
    { product: "Onboarding", revenue: 2800000 },
  ]
  const revenueByIndustry = [
    { industry: "Technology", revenue: 22000000 },
    { industry: "Manufacturing", revenue: 12500000 },
    { industry: "Healthcare", revenue: 8800000 },
    { industry: "Finance", revenue: 7200000 },
    { industry: "Retail", revenue: 5400000 },
    { industry: "Logistics", revenue: 3800000 },
    { industry: "Others", revenue: 3100000 },
  ]
  const revenueByRegion = [
    { region: "Mumbai", revenue: 18500000 },
    { region: "Bengaluru", revenue: 14200000 },
    { region: "Delhi NCR", revenue: 11800000 },
    { region: "Hyderabad", revenue: 6800000 },
    { region: "Pune", revenue: 5200000 },
    { region: "Chennai", revenue: 4100000 },
    { region: "Others", revenue: 2200000 },
  ]
  const dealAging = [
    { range: "0-7 days", count: 8, value: 3200000 },
    { range: "8-14 days", count: 6, value: 2800000 },
    { range: "15-30 days", count: 5, value: 4200000 },
    { range: "31-60 days", count: 4, value: 3800000 },
    { range: "60+ days", count: 3, value: 2600000 },
  ]
  const salesVelocity = [
    { month: "Jan", velocity: 125000 },
    { month: "Feb", velocity: 138000 },
    { month: "Mar", velocity: 142000 },
    { month: "Apr", velocity: 135000 },
    { month: "May", velocity: 158000 },
    { month: "Jun", velocity: 165000 },
    { month: "Jul", velocity: 172000 },
    { month: "Aug", velocity: 168000 },
    { month: "Sep", velocity: 185000 },
    { month: "Oct", velocity: 198000 },
    { month: "Nov", velocity: 215000 },
    { month: "Dec", velocity: 228000 },
  ]
  const salesHeatmap = Array.from({ length: 7 }).map((_, day) =>
    Array.from({ length: 24 }).map((_, hour) => {
      // Higher activity during business hours on weekdays
      const isWeekday = day < 5
      const isBusinessHour = hour >= 9 && hour <= 18
      const base = isWeekday ? (isBusinessHour ? 60 : 15) : (hour >= 10 && hour <= 16 ? 25 : 5)
      return Math.min(100, base + Math.floor(Math.random() * 30))
    })
  )
  return { funnel, leaderboard, dealStages, winLoss, revenueByProduct, revenueByIndustry, revenueByRegion, dealAging, salesVelocity, salesHeatmap }
}

// ---- Lead Analytics ----
export function getLeadAnalytics() {
  const sources = [
    { name: "Website", value: 128, color: "oklch(0.62 0.15 162)" },
    { name: "Referral", value: 96, color: "oklch(0.75 0.16 80)" },
    { name: "LinkedIn", value: 72, color: "oklch(0.6 0.18 300)" },
    { name: "Google Ads", value: 54, color: "oklch(0.65 0.2 30)" },
    { name: "Events", value: 48, color: "oklch(0.6 0.13 230)" },
    { name: "Email", value: 42, color: "oklch(0.7 0.17 195)" },
    { name: "Cold Call", value: 28, color: "oklch(0.72 0.21 350)" },
    { name: "Partner", value: 12, color: "oklch(0.68 0.14 145)" },
  ]
  const funnel = [
    { stage: "New", count: 480, pct: 100 },
    { stage: "Contacted", count: 312, pct: 65 },
    { stage: "Qualified", count: 216, pct: 45 },
    { stage: "Proposal", count: 130, pct: 27 },
    { stage: "Won", count: 36, pct: 7.5 },
  ]
  const leadAging = [
    { range: "0-3 days", count: 145, pct: 30 },
    { range: "4-7 days", count: 118, pct: 25 },
    { range: "8-14 days", count: 96, pct: 20 },
    { range: "15-30 days", count: 72, pct: 15 },
    { range: "30+ days", count: 49, pct: 10 },
  ]
  const geography = [
    { city: "Mumbai", leads: 142, qualified: 68 },
    { city: "Bengaluru", leads: 118, qualified: 54 },
    { city: "Delhi NCR", leads: 86, qualified: 38 },
    { city: "Hyderabad", leads: 52, qualified: 22 },
    { city: "Pune", leads: 42, qualified: 18 },
    { city: "Chennai", leads: 28, qualified: 12 },
  ]
  const campaignROI = [
    { campaign: "Q4 Enterprise Outreach", spend: 1820000, revenue: 4800000, roi: 164 },
    { campaign: "Black Friday Promo", spend: 3850000, revenue: 9200000, roi: 139 },
    { campaign: "Webinar Series", spend: 780000, revenue: 1600000, roi: 105 },
    { campaign: "Referral Program", spend: 320000, revenue: 1450000, roi: 353 },
    { campaign: "LinkedIn ABM", spend: 2100000, revenue: 6800000, roi: 224 },
    { campaign: "Product Launch v3", spend: 5800000, revenue: 14500000, roi: 150 },
  ]
  return { sources, funnel, leadAging, geography, campaignROI }
}

// ---- Customer Analytics ----
export function getCustomerAnalytics() {
  const growth = [
    { month: "Jan", new: 4, churned: 1, total: 28 },
    { month: "Feb", new: 3, churned: 1, total: 30 },
    { month: "Mar", new: 5, churned: 2, total: 33 },
    { month: "Apr", new: 3, churned: 1, total: 35 },
    { month: "May", new: 4, churned: 1, total: 38 },
    { month: "Jun", new: 5, churned: 2, total: 41 },
    { month: "Jul", new: 3, churned: 1, total: 43 },
    { month: "Aug", new: 4, churned: 2, total: 45 },
    { month: "Sep", new: 3, churned: 1, total: 47 },
    { month: "Oct", new: 2, churned: 2, total: 47 },
    { month: "Nov", new: 4, churned: 1, total: 50 },
    { month: "Dec", new: 3, churned: 1, total: 52 },
  ]
  const segmentation = [
    { segment: "Enterprise", count: 12, revenue: 38000000, color: "oklch(0.62 0.15 162)" },
    { segment: "SMB", count: 18, revenue: 12000000, color: "oklch(0.75 0.16 80)" },
    { segment: "Startup", count: 14, revenue: 6800000, color: "oklch(0.6 0.18 300)" },
    { segment: "VIP", count: 8, revenue: 16000000, color: "oklch(0.65 0.2 30)" },
  ]
  const healthScores = [
    { range: "90-100 (Excellent)", count: 14, color: "oklch(0.62 0.15 162)" },
    { range: "75-89 (Good)", count: 18, color: "oklch(0.7 0.17 195)" },
    { range: "60-74 (Fair)", count: 12, color: "oklch(0.75 0.16 80)" },
    { range: "45-59 (At Risk)", count: 6, color: "oklch(0.72 0.21 350)" },
    { range: "0-44 (Critical)", count: 2, color: "oklch(0.65 0.2 30)" },
  ]
  const topCustomers = [
    { name: "Nexus Technologies", ltv: 4200000, health: 92, segment: "Enterprise" },
    { name: "Apex Industries", ltv: 3800000, health: 88, segment: "Enterprise" },
    { name: "Vertex Solutions", ltv: 2800000, health: 85, segment: "Enterprise" },
    { name: "Quantum Labs", ltv: 2200000, health: 78, segment: "VIP" },
    { name: "Stellar Dynamics", ltv: 1800000, health: 82, segment: "VIP" },
    { name: "Pioneer Group", ltv: 1500000, health: 71, segment: "SMB" },
    { name: "Horizon Systems", ltv: 1200000, health: 65, segment: "SMB" },
    { name: "Cobalt Manufacturing", ltv: 980000, health: 58, segment: "SMB" },
  ]
  const purchaseFrequency = [
    { range: "Weekly", count: 6 },
    { range: "Monthly", count: 14 },
    { range: "Quarterly", count: 18 },
    { range: "Bi-annual", count: 8 },
    { range: "Annual", count: 6 },
  ]
  return { growth, segmentation, healthScores, topCustomers, purchaseFrequency }
}

// ---- Marketing Analytics ----
export function getMarketingAnalytics() {
  const campaignPerformance = [
    { name: "Email Open Rate", value: 42.8, target: 35, unit: "%" },
    { name: "Click Rate", value: 12.4, target: 10, unit: "%" },
    { name: "Conversion Rate", value: 4.2, target: 3, unit: "%" },
    { name: "Cost Per Lead", value: 1250, target: 1500, unit: "₹" },
    { name: "Cost Per Acquisition", value: 45000, target: 50000, unit: "₹" },
  ]
  const channelPerformance = [
    { channel: "Email", impressions: 520000, clicks: 28000, leads: 1240, conversions: 186 },
    { channel: "LinkedIn", impressions: 145000, clicks: 8200, leads: 312, conversions: 48 },
    { channel: "Google Ads", impressions: 880000, clicks: 42000, leads: 1680, conversions: 210 },
    { channel: "WhatsApp", impressions: 42000, clicks: 5400, leads: 210, conversions: 32 },
    { channel: "SMS", impressions: 180000, clicks: 9600, leads: 380, conversions: 42 },
    { channel: "Social", impressions: 950000, clicks: 41000, leads: 1450, conversions: 165 },
  ]
  const landingPages = [
    { page: "Enterprise CRM Landing", visits: 18500, conversions: 412, rate: 2.2 },
    { page: "Free Trial Signup", visits: 12200, conversions: 580, rate: 4.8 },
    { page: "Pricing Page", visits: 9800, conversions: 245, rate: 2.5 },
    { page: "Product Demo", visits: 6400, conversions: 318, rate: 5.0 },
    { page: "Case Studies", visits: 4200, conversions: 84, rate: 2.0 },
  ]
  const websiteTraffic = [
    { day: "Mon", visitors: 3200, pageviews: 8400 },
    { day: "Tue", visitors: 3400, pageviews: 9100 },
    { day: "Wed", visitors: 3800, pageviews: 10200 },
    { day: "Thu", visitors: 3600, pageviews: 9800 },
    { day: "Fri", visitors: 3200, pageviews: 8500 },
    { day: "Sat", visitors: 1800, pageviews: 4200 },
    { day: "Sun", visitors: 1500, pageviews: 3800 },
  ]
  return { campaignPerformance, channelPerformance, landingPages, websiteTraffic }
}

// ---- Financial Dashboard ----
export function getFinancialAnalytics() {
  const cashFlow = [
    { month: "Jan", inflow: 4200000, outflow: 2800000, net: 1400000 },
    { month: "Feb", inflow: 4450000, outflow: 2950000, net: 1500000 },
    { month: "Mar", inflow: 4800000, outflow: 3100000, net: 1700000 },
    { month: "Apr", inflow: 4650000, outflow: 3050000, net: 1600000 },
    { month: "May", inflow: 5100000, outflow: 3300000, net: 1800000 },
    { month: "Jun", inflow: 5350000, outflow: 3450000, net: 1900000 },
    { month: "Jul", inflow: 5600000, outflow: 3600000, net: 2000000 },
    { month: "Aug", inflow: 5450000, outflow: 3550000, net: 1900000 },
    { month: "Sep", inflow: 5800000, outflow: 3750000, net: 2050000 },
    { month: "Oct", inflow: 6100000, outflow: 3900000, net: 2200000 },
    { month: "Nov", inflow: 6350000, outflow: 4000000, net: 2350000 },
    { month: "Dec", inflow: 6280000, outflow: 3950000, net: 2330000 },
  ]
  const paymentMethods = [
    { method: "Bank Transfer", value: 38, amount: 23800000, color: "oklch(0.62 0.15 162)" },
    { method: "UPI", value: 28, amount: 17600000, color: "oklch(0.75 0.16 80)" },
    { method: "Credit Card", value: 18, amount: 11300000, color: "oklch(0.6 0.18 300)" },
    { method: "Cheque", value: 10, amount: 6280000, color: "oklch(0.65 0.2 30)" },
    { method: "Cash", value: 6, amount: 3770000, color: "oklch(0.6 0.13 230)" },
  ]
  const outstanding = [
    { range: "Current", amount: 1850000, count: 12 },
    { range: "1-30 days", amount: 820000, count: 5 },
    { range: "31-60 days", amount: 380000, count: 3 },
    { range: "61-90 days", amount: 120000, count: 2 },
    { range: "90+ days", amount: 30000, count: 1 },
  ]
  return { cashFlow, paymentMethods, outstanding }
}

// ---- Support Analytics ----
export function getSupportAnalytics() {
  const ticketTrend = [
    { day: "Mon", opened: 8, closed: 6 },
    { day: "Tue", opened: 6, closed: 7 },
    { day: "Wed", opened: 5, closed: 5 },
    { day: "Thu", opened: 7, closed: 6 },
    { day: "Fri", opened: 9, closed: 8 },
    { day: "Sat", opened: 3, closed: 2 },
    { day: "Sun", opened: 1, closed: 1 },
  ]
  const categories = [
    { name: "Technical", value: 8, color: "oklch(0.62 0.15 162)" },
    { name: "Billing", value: 5, color: "oklch(0.75 0.16 80)" },
    { name: "General", value: 4, color: "oklch(0.6 0.18 300)" },
    { name: "Product", value: 3, color: "oklch(0.65 0.2 30)" },
    { name: "Service", value: 2, color: "oklch(0.6 0.13 230)" },
  ]
  const agentPerformance = [
    { name: "Priya Sharma", resolved: 42, avgTime: 2.1, satisfaction: 4.8 },
    { name: "Suresh Reddy", resolved: 38, avgTime: 2.8, satisfaction: 4.5 },
    { name: "Amit Singh", resolved: 35, avgTime: 3.2, satisfaction: 4.3 },
    { name: "Venkat Rao", resolved: 28, avgTime: 2.5, satisfaction: 4.6 },
  ]
  return { ticketTrend, categories, agentPerformance, slaCompliance: 92.5, avgResolutionTime: 2.8, firstResponseTime: 1.2 }
}

// ---- Team Performance ----
export function getTeamPerformance() {
  const leaderboard = [
    { name: "Sarah Chen", role: "Sales Director", revenue: 8500000, deals: 8, calls: 145, meetings: 42, emails: 380, followups: 68, goal: 100, score: 92 },
    { name: "Marcus Reed", role: "Account Executive", revenue: 6200000, deals: 6, calls: 128, meetings: 35, emails: 320, followups: 55, goal: 84, score: 85 },
    { name: "Priya Patel", role: "Sales Manager", revenue: 5800000, deals: 7, calls: 132, meetings: 38, emails: 340, followups: 62, goal: 78, score: 82 },
    { name: "Diego Torres", role: "SDR Lead", revenue: 4200000, deals: 5, calls: 185, meetings: 28, emails: 420, followups: 78, goal: 65, score: 75 },
    { name: "Aiko Tanaka", role: "Account Manager", revenue: 3800000, deals: 4, calls: 98, meetings: 32, emails: 290, followups: 48, goal: 58, score: 71 },
  ]
  const productivity = [
    { metric: "Calls", value: 688, target: 600 },
    { metric: "Meetings", value: 175, target: 180 },
    { metric: "Emails", value: 1750, target: 1500 },
    { metric: "Follow-ups", value: 311, target: 300 },
  ]
  return { leaderboard, productivity }
}

// ---- AI Business Intelligence ----
export function getAIInsights() {
  return {
    healthScore: 84,
    summary: "Business health is strong with 12.5% YoY revenue growth and 75% win rate. Pipeline value of ₹2.66Cr is healthy. Focus on converting 10 negotiation-stage deals (₹82.8L) to meet Q4 target. 3 customers show churn risk signals — schedule retention calls. Marketing ROI up 22% driven by LinkedIn ABM campaign.",
    forecasts: [
      { metric: "Q1 2025 Revenue", forecast: 68000000, confidence: 88, trend: "up" },
      { metric: "Pipeline Closure", forecast: 18500000, confidence: 76, trend: "up" },
      { metric: "New Customers", forecast: 12, confidence: 82, trend: "up" },
      { metric: "Churn Risk", forecast: 3, confidence: 71, trend: "down" },
    ],
    predictions: [
      { type: "revenue", icon: "TrendingUp", tone: "success", title: "Revenue Forecast: ₹6.8Cr Q1 2025", desc: "Based on current pipeline velocity (₹2.28L/week) and historical conversion rates, Q1 revenue projected at ₹6.8Cr — 8% above target.", confidence: 88 },
      { type: "churn", icon: "AlertTriangle", tone: "warning", title: "3 Customers at Churn Risk", desc: "Cobalt Manufacturing, Horizon Systems, and 1 other show declining engagement. Health scores dropped 15% in 30 days. Immediate retention action recommended.", confidence: 71 },
      { type: "pipeline", icon: "Target", tone: "brand", title: "10 Deals Likely to Close This Quarter", desc: "Negotiation-stage deals worth ₹82.8L have 72% close probability based on stage duration and engagement signals.", confidence: 76 },
      { type: "anomaly", icon: "Zap", tone: "info", title: "Sales Spike Detected: Wednesday Afternoons", desc: "Deal creation 35% higher on Wednesdays 2-4 PM. Consider scheduling outreach during this window for 18% higher conversion.", confidence: 82 },
      { type: "opportunity", icon: "Lightbulb", tone: "success", title: "Upsell Opportunity: ₹45L Potential", desc: "8 Enterprise customers have usage patterns indicating readiness for AI Add-on module. Estimated ₹45L incremental revenue.", confidence: 79 },
    ],
    nextActions: [
      { action: "Call 3 at-risk customers this week", priority: "High", impact: "Prevent ₹85L revenue loss" },
      { action: "Follow up on 10 negotiation-stage deals", priority: "High", impact: "Close ₹82.8L pipeline" },
      { action: "Launch AI Add-on upsell to 8 enterprise accounts", priority: "Medium", impact: "₹45L incremental revenue" },
      { action: "Schedule Wednesday afternoon outreach campaign", priority: "Medium", impact: "18% higher conversion" },
      { action: "Review Q4 marketing budget allocation", priority: "Low", impact: "Optimize ROI" },
    ],
  }
}

// ---- Product Analytics ----
export function getProductAnalytics() {
  const bestSellers = [
    { name: "Enterprise CRM License", units: 145, revenue: 18500000, margin: 72 },
    { name: "Marketplace Premium", units: 280, revenue: 12200000, margin: 68 },
    { name: "Inventory Module", units: 92, revenue: 9800000, margin: 65 },
    { name: "AI Insights Add-on", units: 180, revenue: 6500000, margin: 80 },
    { name: "Premium Support Plan", units: 65, revenue: 4200000, margin: 75 },
  ]
  const categoryRevenue = [
    { category: "Software", revenue: 24300000, products: 8 },
    { category: "Subscription", revenue: 18700000, products: 5 },
    { category: "Services", revenue: 7000000, products: 4 },
    { category: "Support", revenue: 4200000, products: 2 },
    { category: "Consulting", revenue: 2800000, products: 3 },
  ]
  return { bestSellers, categoryRevenue }
}

// ---- Geographic Dashboard ----
export function getGeographicData() {
  const regions = [
    { city: "Mumbai", state: "Maharashtra", revenue: 18500000, customers: 12, leads: 142, growth: 18 },
    { city: "Bengaluru", state: "Karnataka", revenue: 14200000, customers: 9, leads: 118, growth: 22 },
    { city: "Delhi NCR", state: "Delhi", revenue: 11800000, customers: 8, leads: 86, growth: 15 },
    { city: "Hyderabad", state: "Telangana", revenue: 6800000, customers: 5, leads: 52, growth: 12 },
    { city: "Pune", state: "Maharashtra", revenue: 5200000, customers: 4, leads: 42, growth: 25 },
    { city: "Chennai", state: "Tamil Nadu", revenue: 4100000, customers: 3, leads: 28, growth: 8 },
    { city: "Ahmedabad", state: "Gujarat", revenue: 1500000, customers: 2, leads: 18, growth: 14 },
    { city: "Others", state: "Various", revenue: 700000, customers: 9, leads: 94, growth: 5 },
  ]
  return { regions }
}

// ---- Filters ----
export const FILTER_OPTIONS = {
  dateRanges: ["Today", "This Week", "This Month", "This Quarter", "This Year", "Last 30 Days", "Last 90 Days", "Last 12 Months", "Custom"],
  salespersons: ["All", "Sarah Chen", "Marcus Reed", "Priya Patel", "Diego Torres", "Aiko Tanaka"],
  teams: ["All", "Sales", "Marketing", "Support", "Engineering"],
  branches: ["All", "Mumbai", "Bengaluru", "Delhi NCR", "Hyderabad", "Pune", "Chennai"],
  industries: ["All", "Technology", "Manufacturing", "Healthcare", "Finance", "Retail", "Logistics"],
  products: ["All", "CRM License", "Marketplace", "Inventory", "AI Add-on", "Support", "Onboarding"],
  dealStages: ["All", "Prospecting", "Qualification", "Proposal", "Negotiation", "Closed Won", "Closed Lost"],
}
