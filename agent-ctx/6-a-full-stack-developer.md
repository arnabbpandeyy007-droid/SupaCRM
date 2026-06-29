# Task 6-a — Build Customers, Contacts, Companies modules + APIs

**Agent:** full-stack-developer
**Scope:** Three full CRM modules (Customers, Contacts, Companies) + their REST API routes. Matched style of `leads.tsx` and `dashboard.tsx` exactly.

## Files created / replaced

### API routes (backend)
- `src/app/api/customers/route.ts` — GET (list with `?type=`, `?segment=`, `?status=` filters + `?light=1` lightweight mode + `_count` includes by default; ordered by `createdAt desc`) + POST (create with full field set + 201)
- `src/app/api/customers/[id]/route.ts` — PATCH (partial field updates with numeric coercion for `employees`/`annualRevenue`/`healthScore`/`lifetimeValue`) + DELETE
- `src/app/api/contacts/route.ts` — GET (list with `include: { customer: true }`) + POST (create with `include: { customer: true }` so response is ready for the table)
- `src/app/api/contacts/[id]/route.ts` — PATCH (partial updates with `customerId || null` handling) + DELETE

### Modules (frontend)
- `src/modules/customers.tsx` — FULL rewrite of stub
  - `CustomersModule()` export
  - PageHeader with `UserCircle` icon, gradient-brand "New Customer" button
  - 4 StatCards: Active Customers, Total LTV, Avg Health Score, At-Risk count (with brand/amber/teal/rose gradients)
  - Filter card: search input + segment Tabs (All/Enterprise/SMB/Startup/VIP) + status Select
  - **Customer card grid** (1/2/3 cols mobile→desktop) with framer-motion stagger entrance
    - Each card: avatar (initials+colorFromString), name+Building2 icon for companies, industry subtitle, segment+status badges, colorized health Progress bar (emerald/amber/red via `[&>[data-slot=progress-indicator]]` override), LTV+employees metric tiles, owner avatar, contact/opportunity counts, tags
    - Top accent bar colored by health score
    - Hover lift + dropdown menu (View details / Delete)
  - **Detail Sheet** (right side, full-height, scrollable) with gradient-brand hero header showing avatar, name, industry, badges, and 3 quick metric tiles (LTV/Health/Revenue); body has health Progress, contact info grid (email/phone/website/location/employees/revenue), addresses, tags, notes, meta (created date, owner), counts (contacts/deals/tickets), and action buttons (Email/Call/Delete)
  - Create dialog with all 13 fields (name, type, industry, email, phone, website, employees, annualRevenue, segment, status, country, city, notes) — random `healthScore`/`lifetimeValue`/`ownerId` assigned on create
  - Skeleton grid (6 cards) while loading, EmptyState when no results
  - Optimistic delete with prev-state rollback

- `src/modules/contacts.tsx` — FULL rewrite of stub
  - `ContactsModule()` export
  - PageHeader with `Users` icon, gradient-brand "New Contact" button
  - 4 StatCards: Total Contacts, Primary Contacts, Linked to Company, With LinkedIn
  - **DataTable** with columns: Contact (avatar+star badge for primary+name+email), Company (Building2 icon+name+industry), Title, Department badge, Phone (with mobile below), Primary badge
  - Search by firstName/lastName/email/title; sortable columns; 12 per page
  - **View dialog** with gradient-brand hero (avatar with primary star badge, name, title, company), department+primary badges, info rows (email/phone/mobile/company/linkedin) as clickable cards, notes panel, "added X ago" timestamp
  - **Create dialog** with 11 fields (firstName, lastName, email, phone, mobile, title, department select, customerId select with up to 50 customers, linkedin, notes, isPrimary checkbox styled with star)
  - Row actions dropdown: View details, Send email, Call, LinkedIn, Delete
  - Skeleton rows during load, optimistic delete

- `src/modules/companies.tsx` — FULL rewrite of stub
  - `CompaniesModule()` export
  - Fetches `/api/customers?type=Company` (reuses customers API)
  - PageHeader with `Building2` icon, gradient-brand "New Company" button
  - 4 StatCards: Total Companies, Industries count, Total Employees (compact format), Total Revenue (compact currency with change indicator)
  - **Layout**: 2/3 + 1/3 grid — DataTable on left, Industry Distribution pie chart card on right
  - **DataTable** columns: Company (logo avatar + name + clickable website link), Industry badge, Employees (compact number), Annual Revenue (compact currency, emerald), Location (city, country), Status badge, Segment badge
  - Industry filter Select in toolbar (All Industries + 10 industries)
  - Search by name/industry/country/city; 10 per page
  - Row actions: Visit website, Email, Delete
  - **Industry Distribution card**: recharts PieChart (donut) with custom oklch colors, percentage legend list with scrollable max-height, count + percent per industry
  - Create dialog with 12 fields (auto-sets type="Company")
  - Skeleton rows + chart skeleton during load

## Conventions followed
- Every module starts with `"use client"`
- API routes use `import { db } from "@/lib/db"` and `NextResponse.json(records)` / 201 on POST
- Dynamic route params typed as `Promise<{ id: string }>` with `const { id } = await params`
- `gradient-brand` + `shadow-brand` for primary CTAs (NO indigo/blue)
- `StatusBadge` with appropriate tones: `customerStatusTone`/`companyStatusTone` (Active=success, Prospect=info, Inactive=warning, Churned=danger), `segmentTone` (Enterprise=brand, VIP=warning, SMB=info, Startup=success), `healthTone` for health scores
- `formatCurrency(value, "USD", true)` for compact currency, `formatRelative` for dates, `initials` + `colorFromString` for avatars
- Skeleton loaders during fetch: grid skeletons (`h-56 rounded-xl`), table row skeletons, chart skeletons
- `toast` (sonner) feedback: success on create/delete, error on failures
- Optimistic updates for deletes (prev-state rollback on error)
- Fully responsive: card grids 1→2→3 cols, DataTable scrolls horizontally, dialogs `max-h-[90vh] overflow-y-auto`, Sheet `w-full sm:max-w-lg`
- framer-motion: stagger entrance on customer card grid, motion.div on individual cards
- shadcn components from `@/components/ui/*`

## Cross-agent reconciliation (Task 6-b conflict)
- `src/app/api/customers/route.ts` was overwritten by Task 6-b to a lightweight 6-field version (id/name/email/segment/status/currency) for use in their quotations/orders create-dialog dropdowns.
- Reconciled by merging both behaviors: default GET now returns full records with `_count` includes (my customers module needs this) ordered by `createdAt desc`; `?light=1` returns the lightweight 6-field version ordered by `name asc` (preserves Task 6-b's contract).
- Updated `contacts.tsx` to fetch `/api/customers?light=1` for its customer dropdown so it doesn't pull unnecessary data.
- All three modules now work without breaking Task 6-b's modules.

## Side-fixes (out of scope but blocking)
- Fixed pre-existing parse error in `src/modules/ai-assistant.tsx` line 461: bare `>` in JSX text content (`Negotiation > 7 days`) — replaced with `&gt;`. This was blocking the entire app from compiling.
- Confirmed `src/modules/reports.tsx` switch-statement brace structure is correct (the `case "Marketing ROI": { ... }` block needs its closing `}` before the next case).
- Cleared corrupted turbopack SST cache (`.next` directory) — the cache was returning misleading "Can't resolve 'next.server'" errors for ALL api routes (including pre-existing ones like `/api/leads` and `/api/dashboard`). After clearing, all routes return 200 cleanly.

## Verification
- `bunx eslint` on all 7 created files → no errors, no warnings
- `GET /api/customers` → 200, returns 32 customers with all 26 fields + `_count` (contacts/opportunities/tickets)
- `GET /api/customers?light=1` → 200, returns 32 customers with 6 fields (Task 6-b compatibility)
- `GET /api/customers?type=Company` → 200, returns 32 (all customers happen to be type=Company in seed)
- `GET /api/contacts` → 200, returns 82 contacts with `customer` relation included
- `POST /api/customers` → 201, creates successfully with all fields
- `POST /api/contacts` → 201, creates successfully with customer included
- `DELETE /api/customers/[id]` → 200, `{ success: true }`
- `DELETE /api/contacts/[id]` → 200, `{ success: true }`
- Homepage `GET /` → 200 (full app compiles and renders)
