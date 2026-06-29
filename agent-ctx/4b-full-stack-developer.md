# Task 4b — Inventory Procurement + Quality Control tabs

## Agent
full-stack-developer

## Task
Build two inventory ERP tabs that match the dashboard's production-quality bar:
1. **Procurement** (`src/modules/inventory/inventory-procurement.tsx`) — POs management + Suppliers toggle view
2. **Quality Control** (`src/modules/inventory/inventory-quality.tsx`) — QC inspections module

## Files Read (context gathering)
- `/home/z/my-project/worklog.md` — project context, prior task patterns
- `src/lib/inventory-data.ts` — data types (PurchaseOrder, Supplier, QCInspection) + exports (PURCHASE_ORDERS, SUPPLIERS, QC_INSPECTIONS, WAREHOUSES)
- `src/modules/inventory/inventory-dashboard.tsx` — STYLE REFERENCE (gradient-brand hero, oklch palette, StatCard grid, ComposedChart/PieChart styling, framer-motion)
- `src/components/ui/stat-card.tsx` — gradient prop, delay, change/changeLabel
- `src/components/ui/status-badge.tsx` — 6 tones × 3 sizes + dot prop
- `src/components/crm/data-table.tsx` — Column<T> shape (sortable/sortValue/width/className/cell), searchKeys, onRowClick, rowActions
- `src/components/ui/empty-state.tsx`
- `src/lib/format.ts` — formatCurrency INR (compact lakh/crore), formatDate, colorFromString, initials

## Files Written
1. `src/modules/inventory/inventory-procurement.tsx` (~580 lines, replaced stub)
2. `src/modules/inventory/inventory-quality.tsx` (~470 lines, replaced stub)

## Inventory Procurement — features delivered
- Top-level Tabs toggle: "Purchase Orders" | "Suppliers"
- PO view:
  - 4 StatCards: Total POs, Pending Approval, Partially Received, Total Value (with change%)
  - Purchase trend ComposedChart (6-month mock data: Bar=count + Line=value, dual Y-axis with ₹L/₹Cr formatter)
  - 7 filter tabs (All / Pending Approval / Approved / Sent / Partially Received / Received / Closed) with per-status count chips
  - DataTable: PO Number (badge+eye link), Supplier (avatar), Status (dot badge), Order Date, Expected Date, Items count badge, Total (right-aligned compact INR), Warehouse code
  - Inline "Approve" button in row actions for pending POs (optimistic state update + toast.success)
  - "New PO" button (toast)
  - PO detail dialog: status header, 4 meta tiles (Order/Expected/Received dates + Approver), supplier card (avatar+contact+email+phone+category), warehouse card (code+location+type+temperature+manager), receipt progress bar (gradient-brand fill based on received/qty), full items table (name/SKU/qty/received w/ color-coded partial/unit cost/line total), subtotal/tax(18%)/total breakdown, Export PDF + Approve actions
- Suppliers view:
  - 4 StatCards: Total Suppliers, Avg Rating, Total Spend (change%), Avg On-Time
  - Horizontal BarChart comparing on-time vs quality rate per supplier (grouped bars primary+amber)
  - Responsive supplier cards grid: avatar+name+contact, star rating row + category badge, 2x2 metric grid (on-time/quality/lead-time/orders with color-coded thresholds), footer with city + total value + View button (toast)
  - "Add Supplier" button (toast)

## Inventory Quality Control — features delivered
- Header row: gradient-brand ShieldCheck icon + "New Inspection" button (toast)
- 4 StatCards: Total Inspections, Passed, Failed, Quarantined (with computed pass rate %)
- Charts row:
  - PieChart donut (Passed/Failed/Quarantine/Pending with oklch colors + legend grid showing counts)
  - Inspector performance stacked BarChart (passed vs failed units per inspector)
- 5 filter tabs (All / Pending / Passed / Failed / Quarantine) with per-status count chips
- DataTable: QC Number (badge+eye link), Product (Package icon), Batch badge, Supplier (avatar), Qty, Passed (green), Failed (red), Status (dot badge), Inspector, Date — search across all key fields
- QC detail dialog: pass-rate hero (color-coded by status with Progress bar showing checklist pass ratio), 4 meta tiles (Date/Inspector/Quantity/Batch), supplier card (avatar+contact+email+phone+rating/quality), full checklist table with Pass/Fail/N/A StatusBadges + colored icons (CheckCircle2/XCircle/AlertTriangle), Export Report + conditional Mark Passed/Mark Failed actions for pending inspections (toast feedback)

## Conventions Matched
- `"use client"` directive
- INR currency (formatCurrency with compact=true for KPIs, full format for line items)
- `gradient-brand` for hero banner + primary CTAs
- StatusBadge with appropriate tones (success/warning/danger/info/neutral/brand)
- recharts with oklch() palette + custom gradients
- Skeleton loaders during 400ms mock load
- Sonner toasts (toast.success/toast.info/toast.error)
- Framer-motion subtle entrance animations
- Mobile-first responsive (grid-cols-2 → lg:grid-cols-4, overflow-x-auto filter tabs, truncated text)
- NO indigo/blue colors anywhere
- Shared DataTable component (consistent with leads/support/marketing modules)
- Row click → detail dialog pattern

## Lint Status
- `bun run lint` on my 2 files: **0 errors** (verified with `npx eslint` scoped to my files)
- 3 pre-existing errors remain in `inventory-warehouses.tsx` (Task 4a's file — "Cannot create components during render" from `const Icon = typeIcon(w.type)` function-call pattern); outside this task's scope.

## Dev Server
- dev.log confirms both modules compiled successfully ("✓ Compiled in XXXms" with no errors after my file writes).
- No runtime errors in my modules.

## Notes for Future Agents
- PO status tone mapper lives inline in `inventory-procurement.tsx` as `PO_STATUS_TONE` — can be extracted to `src/lib/format.ts` if more modules need it.
- Mock 6-month purchase trend data is inline (`PURCHASE_TREND` const) — replace with real API when backend is ready.
- `approvePO()` does optimistic state update on local `orders` state — replace with API PATCH when backend is ready.
- Suppliers view performance chart uses horizontal BarChart (per spec — bar chart was preferred over radar for cleaner comparison).
- QC detail dialog's pass-rate hero uses status-tinted background — pattern can be reused for other verdict-style dialogs.
EOF
