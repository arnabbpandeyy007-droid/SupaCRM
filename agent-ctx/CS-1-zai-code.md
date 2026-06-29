# Task CS-1 — Customer Success Module

**Agent:** zai-code
**Task ID:** CS-1
**Scope:** Rewrite `src/modules/customer-success.tsx` as a premium Customer Success module matching the Inventory dashboard quality bar.

## What was built

### File structure (split for clarity, mirrors inventory/ pattern)
- `src/modules/customer-success.tsx` — main entry, re-exports `CustomerSuccessModule`. Sticky sub-tab navigation (7 tabs), PageHeader with "AI-Powered" badge + "Ask AI" button (uses `useUIStore.setAiOpen(true)`).
- `src/modules/customer-success/cs-shared.tsx` — shared helpers/constants: PIE_COLORS (OKLCH), AI_ICON_MAP, AI_TONE_MAP, RiskBadge, Avatar, ScorePill, riskTone, csStatusTone, segmentTone, influenceTone, relationshipTone, INFLUENCE_ICON_MAP, daysToRenewal, renewalAction, healthProgressClass, CHART_TOOLTIP_STYLE, AXIS_STROKE, GRID_STROKE, ChartSkeleton.
- `src/modules/customer-success/cs-dashboard.tsx` — Dashboard tab.
- `src/modules/customer-success/cs-onboarding.tsx` — Onboarding tab.
- `src/modules/customer-success/cs-renewals.tsx` — Renewals tab.
- `src/modules/customer-success/cs-adoption.tsx` — Adoption tab.
- `src/modules/customer-success/cs-relationships.tsx` — Relationships tab.
- `src/modules/customer-success/cs-accounts.tsx` — Accounts tab.
- `src/modules/customer-success/cs-insights.tsx` — Insights tab.

### 1. Dashboard tab
- Hero `gradient-brand` banner: "Customer Success Center" + MRR + ARR + avg health + NPS, plus 3 inline metric tiles (Active / At Risk / Churn Risk).
- 8 StatCards: Total Accounts, Active, At Risk, Onboarding, Total MRR, Total ARR, Avg Health Score, Avg NPS — staggered delays + brand/teal/rose/info/violet/amber gradients.
- Charts:
  - Adoption & Health Trend (AreaChart — dual gradient area for adoption+health, 6-month view).
  - Health Score Distribution (PieChart — 5 bands with OKLCH colors from getCSCharts().healthDist).
  - Feature Adoption (horizontal BarChart, color-coded by adoption band).
  - Segment Distribution (PieChart with legend).
  - Renewal Timeline (ComposedChart — bars for renewals count, line for value, dual Y axes).
- At-Risk Accounts list (ScrollArea): cards with health progress, renewal risk badge, MRR, NPS, CS owner, action button.
- AI Insights card (6 cards from getCSInsights) with Brain icon, GPT-5.5 badge, "Ask AI" button.

### 2. Onboarding tab
- 4 StatCards: In Onboarding, Avg Progress, Completed (Month), Avg Time to Onboard.
- Onboarding Kanban (KanbanBoard component) with 6 columns matching ONBOARDING_STAGES (Kickoff → Setup → Training → Go-Live → Adoption → Complete). Each card: customer name, segment badge, progress bar, CS owner avatar, MRR. Drag-drop between stages updates local state + auto-adjusts progress + sonner toast.
- Onboarding progress table: customer + avatar, stage with colored dot, progress bar, CS owner, contract end (absolute + relative), MRR.

### 3. Renewals tab
- 4 StatCards: Due in 90 days, Due in 30 days, At-Risk Renewals, Renewal Value (90d) in ₹.
- Renewal pipeline Kanban with 4 buckets ("Due <30 days", "Due 30-90 days", "Due 90-180 days", "Beyond 180 days"). Each card: customer, MRR, contract end date, days-left indicator (color-coded), risk badge, health score dot. Column header shows total MRR + count. Drag-drop updates contract date + toast.
- Renewal Value by Month (BarChart — color-coded red for first 2 months due-soon, emerald after).
- Renewal Risk Analysis table: sorted by risk severity then days-to-renewal, shows recommended action per account (renewalAction helper).

### 4. Adoption tab
- 4 StatCards: Avg Adoption Score, High Adoption (>75%), Low Adoption (<40%), Feature Adoption Rate.
- Customer Adoption Score table (sorted desc): adoption progress bar, maturity ScorePill, features-used count.
- Customer Maturity Score (RadialBarChart gauge) for top 6 accounts, with legend list.
- Feature Adoption Analytics (vertical BarChart, color-coded by band, tilted X-axis labels).
- Product Usage Tracking table: aggregated across all accounts (avg adoption, active accounts, last used date, engagement pill).

### 5. Relationships tab
- 4 StatCards: Avg Relationship Score, Strong Relationships, Weak Relationships, Decision Makers Mapped.
- Relationship Strength Score table (sorted desc): relationship progress bar, stakeholder count, DM count.
- Decision Maker Mapping (cards for top 3 accounts by relationship): each shows all stakeholders with influence icon badge (Decision Maker=Crown/brand, Influencer=Star/warning, Champion=ThumbsUp/success, User=User/info, Blocker=Ban/danger) + relationship badge.
- Stakeholder Hierarchy (tree visualization): account root → decision maker → other stakeholders with indented border-l tree lines.
- Buying Committee Management (list of accounts with decision makers + champions as compact pills showing engagement score).
- Competitor Tracking table: customers with competitors (Salesforce, HubSpot, Zoho) as rose badges + at-risk/monitoring status.
- Account Hierarchy (parent/child tree): for accounts with parentCompany or childCompanies, shows parent card + child cards with hierarchy footer showing MRR + segment.

### 6. Accounts tab
- 4 StatCards: Total Accounts, Active, Total MRR, Avg NPS.
- Full accounts table with search (name/industry/CS owner/segment) + 3 Select filters (Segment, Status, Risk).
- 11 columns: Customer (avatar+name+industry), Segment (badge), Health (progress+score), Adoption (progress+score), Status (badge+dot), MRR, CS Owner (avatar), Contract End (date + days), NPS (color-coded), Renewal Risk (badge), chevron.
- Row click → detail Dialog showing: 4 score cards (Health/Adoption/Maturity/Relationship with progress), revenue grid (MRR/ARR/NPS/Referrals), status/journey/onboarding/risk grid, contract card with recommended action, competitors card, stakeholders list with influence+relationship badges, usage metrics with progress bars, account hierarchy footer if applicable.

### 7. Insights tab
- AI-Powered Insights (6 cards from getCSInsights, same pattern as dashboard but on its own tab).
- Customer Journey Mapping (funnel viz): 6 stages (Awareness→Evaluation→Onboarding→Adoption→Expansion→Renewal) with animated horizontal bars showing customer counts + % distribution.
- Renewal Risk Alerts (high-priority list, Critical+High only): each card shows health/MRR/days + recommended action.
- Churn Prediction (ML-scored table): composite probability (health + adoption + NPS + relationship + renewal-proximity factors), color-coded progress bar (rose ≥70% / amber ≥40% / emerald <40%), risk factors as badges, ARR-at-risk column.
- Referral Tracking table: promoters (NPS 9+) + accounts with existing referrals + potential referrals calculated from NPS.
- Partner Relationship Management (PRM): 3 summary tiles (Partners/Referrals/Revenue) + 5 mock partners (TechFlow/CloudEdge/Innovate/Sigma/BrightPath) with tier badges (Platinum=brand, Gold=warning, Silver=neutral), type, referrals, deals, revenue.

## Conventions followed
- `"use client"` on every tab file.
- All data imported from `@/lib/cs-data` (CUSTOMER_ACCOUNTS, ONBOARDING_STAGES, getCSKPIs, getCSCharts, getCSInsights).
- `formatCurrency(value, "INR", true)` for compact ₹ (L/K/Cr) via `inrCompact()` wrapper.
- `gradient-brand`, `shadow-brand` for hero + primary CTAs. No indigo/blue.
- `StatusBadge` with tones (healthTone for health scores via healthProgressClass mapping).
- recharts with OKLCH palette only.
- Skeleton loaders during 300ms mock-load (ChartSkeleton for charts, row skeletons for tables).
- Toast (sonner) for drag-drop moves on both Kanban boards.
- framer-motion: hero scale-in, StatCards y-translate staggered, AI insight cards staggered, journey funnel bars width-animate, tab content opacity+y transition.
- Fully responsive: 2-col → 4-col StatCards grid on sm/lg, tables in ScrollArea, Kanban cards 85vw on mobile.
- shadcn imports from `@/components/ui/*`.
- React Compiler compliant: static icon maps (AI_ICON_MAP, INFLUENCE_ICON_MAP, TYPE_ICON_MAP pattern), no empty interfaces, no useMemo that breaks compiler preservation (removed useMemo in cs-accounts.tsx filter).

## Lint
`bun run lint` — 0 errors, 0 warnings across all 9 files.

## Dev server
- `/` returns 200, no application errors.
- All 7 tabs compile cleanly on first render.
