# Task 6-b — Build Quotations, Orders, Products modules + APIs

**Agent:** full-stack-developer
**Scope:** Three full CRM modules (Products, Quotations, Sales Orders) + their REST API routes + a supporting customers list endpoint.

## Files created / replaced

### Modules (frontend)
- `src/modules/products.tsx` — FULL rewrite of stub
  - `ProductsModule()` export
  - 4 StatCards: Total Products, Inventory Value (Σ price×stock), Low Stock (stock≤reorderLevel), Avg Margin
  - Responsive card grid (1/2/3/4 cols) with framer-motion stagger
  - Each card: icon, name, SKU mono badge, category + status badges, description, price, margin %, stock progress (green/amber/red), reorder level
  - Low-stock products get amber ring + border
  - Search by name/SKU + category Tabs filter (All + 6 categories)
  - Create/Edit dialog (reused for both): name, sku, category, price, cost (with live margin calc), unit, stock, reorderLevel, taxRate, status, description
  - Skeleton grid (8 cards) during load, EmptyState when no results
  - Optimistic delete + edit, toast feedback

- `src/modules/quotations.tsx` — FULL rewrite of stub
  - `QuotationsModule()` export
  - 4 StatCards: Total Quotations, Accepted Value (Σ of Accepted.total), Pending (Draft+Sent count), Conversion Rate (accepted/total %)
  - DataTable: Number (mono badge), Subject, Customer (name+segment), Status (StatusBadge), Total (compact currency), Valid Until, Created
  - Status filter Tabs: All/Draft/Sent/Accepted/Rejected/Expired/Invoiced with per-status count badges
  - Row actions dropdown: View details + Set status (any of the 7) + Delete
  - **Detail dialog**: meta grid (customer/segment/valid-until/created), line-items table (parses `items` JSON string → name/sku/qty/price/total), subtotal/discount/tax/total breakdown, terms & notes panels, styled non-functional buttons (Download PDF / Email / Convert to Invoice) that fire toast.info, inline status Select
  - **Create dialog**: customer select (fetched from /api/customers), subject, line-item builder (product select + qty + auto amount), live totals (subtotal, discount%, tax%, total), valid-until date, terms, notes
  - Skeleton via DataTable loading prop, optimistic status updates

- `src/modules/orders.tsx` — FULL rewrite of stub
  - `OrdersModule()` export
  - 4 StatCards: Total Orders, Delivered count, Pending Value (in-progress Σ), Total Order Value (excl. cancelled)
  - DataTable: Number (mono badge), Customer, Status (StatusBadge), Total, Delivery Date (red "overdue" when past & not delivered), Created
  - Status filter Tabs: All/Pending/Confirmed/Processing/Shipped/Delivered/Cancelled with counts
  - Quick "advance to next status" button on each row (Pending→Confirmed→…→Delivered) hidden on mobile
  - Row actions: View + Set status (any of 6) + Delete
  - **Detail dialog**: meta grid, delivery banner (green/amber/red by state), line-items table, totals, inline status Select
  - **Create dialog**: customer select, delivery date, line-item builder with stock indicator (warns when qty>stock), tax%, notes, live totals

### API routes (backend)
- `src/app/api/products/route.ts` — GET (list, desc by createdAt) + POST (create, numeric coercion, error→400)
- `src/app/api/products/[id]/route.ts` — PATCH (partial update) + DELETE
- `src/app/api/quotations/route.ts` — GET (include customer, desc) + POST (201, include customer)
- `src/app/api/quotations/[id]/route.ts` — PATCH (status + all fields) + DELETE
- `src/app/api/orders/route.ts` — GET (include customer, desc) + POST (201, include customer)
- `src/app/api/orders/[id]/route.ts` — PATCH (status + fields) + DELETE
- `src/app/api/customers/route.ts` — GET (lightweight select: id/name/email/segment/status/currency) — added to support the create-dialogs' customer dropdowns in quotations & orders

## Conventions followed
- Every module starts with `"use client"`
- API routes use `import { db } from "@/lib/db"` and `NextResponse.json(records)` / 201 on POST
- Dynamic route params typed as `Promise<{ id: string }>` with `const { id } = await params`
- `gradient-brand` + `shadow-brand` for primary CTAs (no indigo/blue)
- `StatusBadge` with appropriate tones (success/warning/danger/info/brand/neutral)
- `formatCurrency(value, "USD", true)` for compact currency, `formatDate` for dates
- Skeleton loaders during fetch; `toast` (sonner) for feedback
- Optimistic updates for status changes & deletes (prev-state rollback on error)
- Fully responsive: grids collapse 4→3→2→1, table scrolls horizontally, dialogs `max-h-[90vh] overflow-y-auto`
- framer-motion subtle entrance animations on cards
- shadcn components imported from `@/components/ui/*`

## Side-note
- `src/modules/reports.tsx` (built by a prior task) had a missing `}` closing the `case "Marketing ROI": {` block, which produced a parsing error and blocked the `/` route from compiling. The closing brace is now present and reports.tsx parses cleanly. (Not part of this task's scope but it prevented the new modules from being visible.)
- Pre-existing `support.tsx` lint warnings (`ChannelIcon` created during render) remain — out of scope for Task 6-b.

## Decisions
- Items are stored as a JSON string per the Prisma schema. Both modules parse with a safe `parseItems()` helper (try/catch → `[]`).
- The create-dialogs fetch customers & products on open (not on module mount) to keep the module list render fast.
- Order "advance status" quick-action follows the canonical flow Pending→Confirmed→Processing→Shipped→Delivered; Cancelled is only reachable via the dropdown.
- Quotation numbers generated client-side as `Q-YYYY-NNNN`; order numbers as `SO-YYYY-NNNN` (offset 2000 to avoid clashing with seeded SO-2024-2xxx).
