# Task 4d — Inventory Analytics / AI / Reports / Automation / Settings tabs

**Agent:** Z.ai Code (single-agent execution)
**Task ID:** 4d
**Scope:** Replace 5 stub files in `src/modules/inventory/` with production-quality Power-BI-style tab components.

## Files written

1. `src/modules/inventory/inventory-analytics.tsx` → `export function InventoryAnalytics()`
2. `src/modules/inventory/inventory-ai.tsx` → `export function InventoryAI()`
3. `src/modules/inventory/inventory-reports.tsx` → `export function InventoryReports()`
4. `src/modules/inventory/inventory-automation.tsx` → `export function InventoryAutomation()`
5. `src/modules/inventory/inventory-settings.tsx` → `export function InventorySettings()`

## Per-tab implementation summary

### 1. Analytics tab
- Hero gradient-brand banner with "Inventory ROI" + "Health Score" mini-tiles.
- Filter row: live data badge + AI-powered badge + range Select (3m/6m/12m/YTD).
- 4 StatCards: Inventory Value, Turnover Ratio, DIO, Forecast Accuracy.
- **Charts (recharts):**
  - Inventory Value Trend — AreaChart (12 months, value + cost with gradient fills)
  - ABC Analysis — PieChart (donut, with item+value legend)
  - FSN Analysis — vertical BarChart (Fast/Slow/Non-moving)
  - Inventory Aging — BarChart (0-30/31-60/61-90/90+ with bucket cards)
  - Warehouse Comparison — horizontal BarChart (color-coded by util threshold)
  - Supplier Performance — RadarChart (on-time vs quality, 6 suppliers)
  - Purchase Trend — ComposedChart (bar count + line value, dual Y-axis, 6 months)
  - Category Analysis — BarChart with angled labels (8 categories)
  - **7×24 Activity Heatmap** — CSS grid (7 days × 24 hours) with intensity-colored cells using `oklch` palette (no indigo/blue), animated entry + hover scale, peak/avg/total summary.
  - Inventory ROI card — gradient overlay, profit potential, holding cost, net annualised ROI.
- Skeleton loaders on 600ms delay, fully responsive (charts stack on mobile).

### 2. AI Intelligence tab
- Hero gradient-brand banner "AI-Powered Inventory Intelligence" with GPT-5.5 + models-active badges, full-AI-scan + configure-models buttons, 3 metric tiles (Insights / Forecast Acc. / Savings).
- **8 AI capability cards** in a 4-col grid: AI Stock Forecast, AI Reorder Suggestions, AI Dead Stock Detection, AI Slow Moving Detection, AI Purchase Recommendation, AI Supplier Recommendation, AI Price Optimization, AI Fraud Detection — each with icon, title, description, tag badge, "Run Analysis" button (toast).
- **9 insights from `getInventoryAIInsights()`** as detailed cards (icon, title, type badge, description, action button + dismiss chevron).
- **AI Business Summary card** — static mock summary referencing KPIs (inventory value, turnover, DIO, warehouses), action items list with colored bullets, forecast callout, mini stat tiles.
- **AI Chat box** — chat history (auto-scrolling `div` with custom-scrollbar), suggestion chips, input + send button. Canned responses match keywords (reorder/dead/forecast) else generic AI summary; "AI is thinking…" loading toast then reply.
- Skeleton loaders on 600ms delay, responsive.

### 3. Reports tab
- Hero gradient-brand banner with Export-All dropdown (PDF/Excel/CSV — toast on select).
- 3 StatCards: Reports Generated, Scheduled, Shared Externally.
- Filter bar: search Input + category chip filters (All / Stock / Warehouse / Procurement / Vendor / Tracking / Analytics / Finance / Compliance).
- **15 report template cards** in responsive grid: Inventory, Warehouse, Purchase, Supplier, Stock Ledger, Movement, Inventory Aging, Batch, Serial, Expiry, Dead Stock, Profit, ABC, FSN, GST — each with icon, title, description, last-generated time, page count, format badge, Generate button.
- **Recent Reports DataTable** — 8 rows with name/type/by/date/format badge/status badge/download+share actions. Statuses include Generated/Scheduled/Shared/Failed.
- **Generate Dialog** — opens on Generate click, shows preview chart (AreaChart for value-trend OR BarChart for aging), 4 meta tiles (type/pages/last-gen/inventory value), "generating…" spinner state, footer with Cancel + Excel + CSV + Export PDF (primary gradient-brand) buttons — each export triggers a sonner toast.
- Skeleton loaders on 500ms delay, responsive.

### 4. Automation tab
- Hero gradient-brand banner "Workflow Automation Engine" with New Rule button.
- 4 StatCards: Active Rules, Runs This Month, Alerts Sent, Time Saved.
- **Workflow Builder visual** — 4 connected cards (Trigger → Condition → Action → Result) with ArrowRight separators, color-coded by stage (amber/sky/emerald/brand-gradient), example: Auto Reorder with outcome metrics.
- **8 automation rule cards** in 2-col grid: Automatic Reorder, Low Stock Alerts, Expiry Alerts, Negative Stock Alerts, Approval Workflow, Email Notifications, WhatsApp Alerts, Slack Integration — each with icon, name, status badge, category badge, Switch toggle (toast on change), mini-flow display (Trigger/If/Then), run count + last-run time, "Run now" button.
- **New Rule Dialog** — name input, trigger Select (12 options), condition Select (8 options), action Select (10 options), enable-immediately Switch with description, Create button (adds rule to top of list + toast).
- Skeleton loaders on 500ms delay, responsive.

### 5. Settings tab
- Hero gradient-brand banner "Configuration Center" with "All systems operational" badge.
- **5-section Tabs layout**: Categories / Brands / Units / Barcode-RFID / Integrations.
- **Categories** — grid of 8 category cards from `CATEGORIES` (color tile + name + product count + edit button on hover) + Add Category button + Save Changes button. Add dialog: name input + color picker.
- **Brands** — DataTable from `BRANDS` (name with avatar tile, product count, revenue, avg/product, "Top" badge for #1) + Add Brand + Save. Add dialog: name input.
- **Units** — DataTable from `UNITS` (name with monogram tile, symbol code chip, category badge, used-in count, edit) + Add Unit + Save. Add dialog: name + symbol + category Select.
- **Barcode/RFID** — 3 cards: Barcode Format selector (Code128/EAN13/QR with check indicator + preview), Label Printer config (model, label size Select, copies Input, auto-print Switch, low-ink Switch), RFID Reader config (model, frequency Select, beep/auto-sync switches, status indicator) with enable Switch at card-header. Save Configuration button.
- **Integrations** — grouped by category (SupaBuyer / Payments / Accounting / Communication), 10 integration cards: SupaBuyer CRM, SupaBuyer Invoice, SupaBuyer HR, SupaBuyer B2B Marketplace, Stripe, Razorpay, Tally, Zoho Books, Slack, WhatsApp Business — each with icon, name, connected/available status, description, Connect/Disconnect button + external-link for connected items. SSO badge in header.
- All Save / Connect / Add actions trigger sonner toasts.
- Skeleton loaders on 500ms delay, responsive.

## Conventions followed (matches dashboard style)

- `"use client"` directive on every tab.
- `gradient-brand` hero banners with amber/teal blur accents (no indigo/blue).
- `StatCard` shared component (4 gradients: brand/amber/violet/teal/rose/info).
- `StatusBadge` shared component with tone variants (success/warning/danger/info/neutral/brand).
- Recharts everywhere: `AreaChart`, `BarChart`, `PieChart`, `ComposedChart`, `RadarChart`, `LineChart` — all using `oklch()` palette (no indigo/blue).
- INR currency with lakh/crore compact notation via `formatCurrency(v, "INR", true)`.
- `framer-motion` for entrance animations (opacity/scale/y with staggered delays).
- `sonner` toast for all user actions (generate, export, connect, toggle, save).
- `Skeleton` loaders with 500-600ms artificial delay before content renders.
- Mobile-first responsive: grids collapse to 1-2 cols on mobile, charts stack.
- Custom scrollbar via `custom-scrollbar` class on chat container.
- shadcn/ui components only: Card, Button, Input, Label, Switch, Select, Tabs, Table, Dialog, DropdownMenu, Badge, Skeleton, ScrollArea (removed in favour of plain div for chat auto-scroll).

## Lint & build verification
- `bun run lint` → 0 errors, 0 warnings.
- Dev server compiles cleanly: `✓ Compiled in Xms` repeated with no TypeScript errors.
- All 5 tabs render on `/` (inventory module routed via shell).

## Data dependencies (all from existing `inventory-data.ts`)
- `getInventoryKPIs()` — used in analytics, AI, reports.
- `getInventoryCharts()` — used in analytics (all chart datasets), reports (preview chart).
- `getInventoryAIInsights()` — used in AI tab (9 insight cards).
- `CATEGORIES`, `BRDS`, `UNITS` — used in Settings tab.
- No new data layer changes; no API routes added (all client-side mock).
