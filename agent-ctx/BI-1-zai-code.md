# Task BI-1 — Enterprise Business Intelligence & Analytics Dashboard

**Agent:** Z.ai Code (single-agent execution)
**Task ID:** BI-1
**Scope:** Completely rewrite `src/modules/analytics.tsx` as a world-class BI dashboard with 10 sub-tab dashboards, matching the premium quality of `src/modules/inventory/inventory-dashboard.tsx`.

## Context reviewed (from previous agents)
- `/home/z/my-project/worklog.md` — project history (foundation, 25 CRM modules, 14 inventory tabs, 9 HRMS tabs, audit fixes).
- `src/lib/bi-data.ts` — comprehensive BI data layer (12 exports: getExecutiveKPIs, getRevenueTrends, getSalesAnalytics, getLeadAnalytics, getCustomerAnalytics, getMarketingAnalytics, getFinancialAnalytics, getSupportAnalytics, getTeamPerformance, getAIInsights, getProductAnalytics, getGeographicData, FILTER_OPTIONS).
- `src/modules/inventory/inventory-dashboard.tsx` — style reference (hero gradient-brand banner, StatCards, recharts, AI insights card).
- `src/modules/dashboard.tsx` — main CRM dashboard style.
- Shared components: `src/components/ui/stat-card.tsx` (gradients: brand/amber/violet/rose/teal/info/none), `status-badge.tsx` (tones: success/warning/danger/info/neutral/brand), `page-header.tsx`.
- shadcn/ui available: Card, Button, Badge, Select, Tabs, Table, DropdownMenu, Avatar, Progress, Skeleton, ScrollArea.

## Files written (12 files, ~2,667 lines)

### `src/modules/analytics.tsx` (8 lines)
Re-exports `AnalyticsModule` from `./analytics/index` — keeps the existing import path in `module-router.tsx` working (`import { AnalyticsModule } from "@/modules/analytics"`).

### `src/modules/analytics/shared.tsx` (126 lines)
- Chart palette: `PIE_COLORS` (8 oklch colors, NO indigo/blue), `CHART_COLORS` object (emerald/amber/violet/coral/teal/sky/pink).
- `GRID_STROKE`, `AXIS_STROKE`, `TOOLTIP_STYLE` constants.
- `inrTickFormatter(v)` — ₹X.Cr / ₹XL / ₹XK for Y-axis.
- `inrTooltipFormatter(v)` — formatCurrency(v, "INR", true).
- `compactTickFormatter(v)` — M/K for large numbers.
- `heatColor(value)` — oklch emerald ramp (0-100 → pale→deep) for heatmap cells.
- `ChartCard` — motion.div + Card wrapper with title/description/action.
- `BISkeleton` — 3-row skeleton (hero + 4 KPIs + 2 charts + 3 charts).
- `legendDot(color)` — inline span helper.

### `src/modules/analytics/index.tsx` (266 lines) — main `AnalyticsModule`
- **PageHeader**: "Business Intelligence" with BarChart3 icon, "AI-Powered ERP" gradient-brand badge, date-range Select (FILTER_OPTIONS.dateRanges), Export DropdownMenu (PDF/Excel/CSV → sonner toast).
- **Sticky global filter bar** (top-16, backdrop-blur): Date Range, Salesperson, Team, Branch, Industry — all Selects from FILTER_OPTIONS + Reset button.
- **Sub-tab navigation** (Tabs, sticky top-[8.5rem], horizontally scrollable): 10 dashboards — Executive, Sales, Leads, Customers, Marketing, Products, Team, Support, Financial, AI Intelligence.
- **400ms simulated load** with `BISkeleton` + `framer-motion AnimatePresence` (mode="wait") on tab switch.
- `renderTab(tab)` switch + `FilterSelect` helper component.

### `src/modules/analytics/executive.tsx` (262 lines) — ExecutiveDashboard (default)
- Hero gradient-brand banner (glassmorphism): FY2024 label, revenue summary, MRR/ARR/NPS/CSAT chips, **Business Health Score circular SVG gauge** (84/100).
- **12 premium StatCards** (varied gradients): Total Revenue ₹6.28Cr, Monthly Revenue ₹58L, Sales Growth 12.5%, Gross Profit ₹3.84Cr, Pipeline Value ₹2.66Cr, Win Rate 75%, Avg Deal Size ₹24L, Lead Conversion 18.5%, CLV ₹8.5L, MRR ₹42L, NPS 68, Active Customers 32.
- Revenue vs Target AreaChart (12 months, dual gradient fills, dashed target).
- Win/Loss/Open donut PieChart + legend with %.
- Quarterly Performance BarChart (dual Y-axis: revenue + deals).
- Yearly Revenue Trend LineChart (5-year, gradient dot).
- Key Metrics Summary grid (6 tiles: Net Profit, ARR, CAC, Churn, Avg Response, Outstanding).

### `src/modules/analytics/sales.tsx` (311 lines) — SalesAnalytics
- 4 StatCards: Open Deals, Won Deals, Win Rate, Avg Sales Cycle.
- **Sales Funnel**: custom horizontal bars (decreasing widths, gradient fills, step conversion %).
- **Salesperson Leaderboard**: ranked cards with avatar, revenue, deals, target, attainment progress bar.
- Deal Stage Analysis BarChart (colored cells).
- Revenue by Product horizontal BarChart.
- Revenue by Industry donut PieChart + legend.
- Revenue by Region BarChart.
- Deal Aging BarChart (coral for 60+ days).
- Sales Velocity AreaChart (12-month, violet gradient).
- **Sales Heatmap**: 7×24 CSS grid with oklch intensity colors, hover scale, peak window callout, avg activity stat.

### `src/modules/analytics/leads.tsx` (253 lines) — LeadAnalytics
- 4 StatCards: Total Leads, Qualified, Conversion Rate, Hot Leads.
- Lead Sources PieChart with Legend.
- **Lead Funnel**: custom horizontal bars with gradients + step conversion.
- Lead Aging BarChart (dual Y-axis: count + pct).
- Lead Geography table (city, leads, qualified, conv % with progress bar).
- Campaign ROI table (spend, revenue, ROI badge — color by tier).
- **AI Lead Prioritization card** (gradient overlay): 3 priority leads with score badge, value, reason, action button, model accuracy footer.

### `src/modules/analytics/customers.tsx` (253 lines) — CustomerAnalytics
- 4 StatCards: Active Customers, New (Month), CLV, Churn Rate.
- Customer Growth ComposedChart (Area new + Bar churned + Line total, 12 months).
- Customer Segmentation donut PieChart + legend.
- Health Score Distribution horizontal BarChart (color by bucket).
- Top Customers table (avatar, LTV, health progress + badge, segment badge).
- Purchase Frequency BarChart.
- **Churn Prediction card** (amber gradient): 3 risk tiles (High/Medium/Healthy) + 3 at-risk customer rows with risk badge + action.

### `src/modules/analytics/marketing.tsx` (186 lines) — MarketingAnalytics
- 4 StatCards: Email Open Rate, Click Rate, Conversion Rate, Cost Per Lead.
- Campaign Performance: 5 gauge-style cards (value vs target with progress bar + On track/Below badge).
- Channel Performance grouped BarChart (4 series: impressions/clicks/leads/conversions).
- Website Traffic AreaChart (visitors vs pageviews, dual gradient, 7 days).
- Landing Page Performance table (visits, conversions, rate badge, funnel progress).

### `src/modules/analytics/products.tsx` (190 lines) — ProductAnalytics
- 4 StatCards: Top Product, Total Revenue, Avg Margin, Cross-sell Opps.
- Best Selling Products table (rank, units, revenue, margin progress + badge).
- Revenue by Category donut PieChart + legend.
- Product Profitability BarChart (color by margin tier).
- **Cross-sell Opportunities card**: 4 account cards with product, potential, confidence, progress.

### `src/modules/analytics/team.tsx` (182 lines) — TeamPerformance
- 4 StatCards: Top Performer, Total Revenue, Avg Goal Attainment, Productivity Score.
- **Employee Leaderboard table** (rank, avatar+role, revenue, deals, calls/meetings/emails/follow-ups icons, goal % progress, score badge with star).
- Productivity vs Target grouped BarChart (actual vs target).
- 4 productivity summary tiles (calls/meetings/emails/follow-ups with achievement %).

### `src/modules/analytics/support.tsx` (191 lines) — SupportAnalytics
- 4 StatCards: Open Tickets, SLA Compliance, Avg Resolution, CSAT.
- Ticket Trend AreaChart (opened vs closed, 7 days, dual gradient).
- Ticket Categories donut PieChart + legend with %.
- Agent Performance table (rank, avatar, resolved, avg time color-coded, satisfaction progress, 5-star rating).
- 4 summary tiles (First Response, Backlog, Resolution Rate, Reopened).

### `src/modules/analytics/financial.tsx` (160 lines) — FinancialDashboard
- 4 StatCards: Total Revenue, Total Expenses, Net Profit, Outstanding.
- **Cash Flow ComposedChart** (inflow bar + outflow bar + net line, 12 months, dual gradient).
- Payment Methods donut PieChart (value% + amount in tooltip) + legend grid.
- Outstanding by Aging BarChart (color by bucket) + breakdown list.
- 4 summary tiles (Gross Margin, Net Margin, Operating Exp, Cash on Hand) with arrow icons.

### `src/modules/analytics/ai-intelligence.tsx` (279 lines) — AIIntelligence
- Hero gradient-brand banner: "AI Business Intelligence" with GPT-5.5 + ML Active badges, 5/4/5 chips, **Business Health Score circular SVG gauge** (84/100).
- **AI Executive Summary card** (gradient overlay): full summary text from getAIInsights().summary, confidence + signals footer.
- **AI Forecasts grid**: 4 cards (Q1 Revenue, Pipeline Closure, New Customers, Churn Risk) with metric, forecast value (INR compact), trend arrow, confidence %, progress bar.
- **AI Predictions grid**: 5 cards (revenue/churn/pipeline/anomaly/upsell) each with icon (TrendingUp/AlertTriangle/Target/Zap/Lightbulb), title, description, confidence badge, take-action button — color-toned by type.
- **Recommended Next Actions list**: 5 prioritized actions with priority badge (High=danger/Medium=warning/Low=info), impact description, number badge, chevron.
- AI Model Performance card: 8 ML models with accuracy progress + status indicator (Active/Training).

## Chart conventions
- recharts: Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend, ComposedChart.
- oklch palette (NO indigo/blue): emerald oklch(0.62 0.15 162), amber oklch(0.75 0.16 80), violet oklch(0.6 0.18 300), coral oklch(0.65 0.2 30), teal oklch(0.6 0.13 230), sky oklch(0.7 0.17 195), pink oklch(0.72 0.21 350).
- INR Y-axis tick formatter: `v >= 10000000 ? ₹${(v/10000000).toFixed(1)}Cr : v >= 100000 ? ₹${(v/100000).toFixed(0)}L : ₹${v}`.
- Tooltip formatter: `formatCurrency(v, "INR", true)`.
- All charts in ResponsiveContainer (height 180-300px).
- defs linearGradient for area fills.
- CartesianGrid strokeDasharray "3 3", axisLine=false, tickLine=false.

## UI/UX
- Power BI-inspired premium design matching inventory-dashboard style.
- Glassmorphism on hero banners (gradient-brand + radial overlay + amber/emerald blur accents).
- Sticky filter bar (top-16) + sticky sub-tab nav (top-[8.5rem]).
- All KPI cards use StatCard with varied gradients (brand/amber/violet/teal/info/rose).
- Skeleton loaders during 400ms simulated load.
- framer-motion entrance animations (staggered delays, AnimatePresence mode="wait" on tab switch).
- Fully responsive: grids 2-col mobile → 4-col desktop, charts stack, tables horizontally scroll.
- Dark mode compatible (oklch colors, no hardcoded hex).
- Export dropdown with PDF/Excel/CSV — sonner toast on click.
- StatusBadge tones (success/warning/danger/info/brand/neutral) throughout.
- Custom horizontal funnel visualizations with gradient bars + step conversion %.
- Circular SVG gauges for Business Health Score (executive + AI tabs).

## Lint & build verification
- `bun run lint` → 0 errors, 0 warnings (exit 0).
- `bunx tsc --noEmit` → 0 errors in `modules/analytics/*` (pre-existing errors in examples/prisma/skills/inventory-data are out of scope and unrelated).
- Dev server: `GET / 200` compiles cleanly. AnalyticsModule is bundled via static import in `src/components/layout/module-router.tsx` (`import { AnalyticsModule } from "@/modules/analytics"`).
- Reachable via sidebar "Analytics" nav item (route id "analytics" in `src/lib/nav.ts` + mapped in module-router).

## Data dependencies (all from existing `src/lib/bi-data.ts`)
- `getExecutiveKPIs()` — used in executive, sales, leads, customers, support, financial.
- `getRevenueTrends()` — used in executive, financial.
- `getSalesAnalytics()` — used in executive (win/loss), sales (all).
- `getLeadAnalytics()` — used in leads.
- `getCustomerAnalytics()` — used in customers.
- `getMarketingAnalytics()` — used in marketing.
- `getFinancialAnalytics()` — used in financial.
- `getSupportAnalytics()` — used in support.
- `getTeamPerformance()` — used in team.
- `getAIInsights()` — used in executive (health score), ai-intelligence (all).
- `getProductAnalytics()` — used in products.
- `FILTER_OPTIONS` — used in index (filter bar + header date range).
- No new data layer changes; no API routes added (all client-side mock data).
