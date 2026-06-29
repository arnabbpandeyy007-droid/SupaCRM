# Task ID: CRM-2 — Opportunities & Customers Module Fixes

**Agent:** zai-code
**Target files:**
- `src/modules/opportunities.tsx`
- `src/modules/customers.tsx`
**Status:** ✅ Complete

## Context gathered
- Read `/home/z/my-project/worklog.md` (1201 lines) — foundation complete (Task 1), 25+ modules, 30+ API routes, Leads module pattern (CRM-1) with Edit/View/Convert/Import/Export/Bulk/Duplicate-detection.
- Read `src/modules/leads.tsx` (1410 lines) — reference pattern for `EditLeadDialog` (uses shared `LeadFormFields` + `useEffect` prefill), `ViewLeadDialog` (two info cards + tags + notes + activity timeline + action buttons), `ConvertConfirmDialog` (AlertDialog with chained POSTs), `ImportLeadDialog` (CSV parser with progress), bulk actions (Set<string> + animated bar), duplicate detection (toast.warning with "View existing" action). Mock activity fallback pattern (`mockActivitiesForLead`).
- Read `src/modules/opportunities.tsx` (1136 lines) — already had: `CreateEditDealDialog` (title, customer select, value, stage, probability slider, expectedClose, type, source, ownerId), View Deal Dialog (Edit/Create Quotation/Log Activity/Delete actions), Export CSV button, Kanban + Table with Edit wired into both. Found gap: ViewDealDialog had no mock fallback for activities (per spec "activity timeline (mock)").
- Read `src/modules/customers.tsx` (1610 lines) — already had: `editing` state + `CreateEditCustomerDialog` (PATCH on save), 360° `Customer360Sheet` with 7 tabs (Overview, Contacts, Deals, Activities, Quotations, Tasks, Timeline — fetches `/api/contacts`, `/api/opportunities`, `/api/activities`, `/api/quotations`, `/api/tasks` filtered client-side by customerId), Export CSV button, action bar with Edit/New Deal/New Quotation/Log Activity/New Task. Found gaps: Edit form missing `healthScore`, `lifetimeValue`, `billingAddress`, `shippingAddress`, `gstNumber` fields (PATCH API supports them all); tab rows were not clickable for navigation to related modules.
- Read API surface: `/api/opportunities` (GET, POST), `/api/opportunities/[id]` (PATCH, DELETE — supports stage, probability, value, title, expectedClose, ownerId, type, lostReason), `/api/customers` (GET with `?light=1` for dropdowns, POST), `/api/customers/[id]` (PATCH supports all fields including healthScore, lifetimeValue, billingAddress, shippingAddress, gstNumber, DELETE).
- Read `src/lib/format.ts` — `formatCurrency(value, "INR", true)` returns compact ₹ with lakh/crore notation, `formatDate`, `formatDateTime`, `formatRelative`, `initials`, `colorFromString`, tone mappers.
- UI store: `useUIStore.setRoute("customers" | "opportunities" | "contacts" | "quotations" | "tasks")` from `@/lib/store`.
- Verified dev.log: API routes all returning 200 (`/api/customers?light=1` 200, `/api/opportunities` 200, `/api/customers` 200, `/api/contacts` 200, `/api/activities` 200, `/api/tasks` 200, `/api/quotations` 200).

## What was delivered

### Task A: Opportunities module — verified + enhanced
1. **CreateEditDealDialog** (verified working) — All required fields present:
   - title (text), customerId (Select from `/api/customers?light=1`), value (₹ number), stage (Select: Prospecting/Qualification/Proposal/Negotiation/Closed Won/Closed Lost), probability (Slider 0-100 step 5), expectedClose (date input), type (Select: New Business/Expansion/Renewal/Upsell), source (Select: 10 options), ownerId (Select: 5 owners).
   - "New Deal" button opens dialog in create mode (POST `/api/opportunities`).
   - "Edit Deal" wired into both Kanban card dropdown (DealCard component) AND table row dropdown (`rowActions` prop on DataTable).
   - Edit mode pre-fills form via `useEffect` keyed on `[open, deal]`, saves via PATCH `/api/opportunities/${deal.id}`.
   - Form validation: title required, value > 0.
2. **ViewDealDialog** (verified working, enhanced with mock fallback):
   - Shows: deal title + status badge, value hero (Deal Value / Probability / Weighted), 6-field details grid (Expected Close, Type, Source, Owner, Created, Won At), customer info card (avatar + name + email + phone + segment), lost reason alert (red), competitors section, activity timeline.
   - Action buttons: Edit (gradient-brand), Create Quotation (navigates to quotations module via `setRoute`), Log Activity (opens inline `LogActivityDialog`), Delete (red, calls `deleteOpp`).
   - **NEW**: Added `mockActivitiesForDeal(deal)` fallback — when no real activities exist for the deal, generates 3-4 contextual mock activities: "Deal created" (Note), "Discovery call with {customer}" (Meeting, 45min), "Proposal follow-up sent" (Email). For Closed Won deals, prepends a "Deal closed — Won!" celebration activity; for Closed Lost deals with a reason, prepends a "Deal closed — Lost" activity with the reason. All sorted newest-first. Mirrors the pattern used in `mockActivitiesForLead` from leads.tsx.
3. **Export** (verified working) — Export CSV button in PageHeader. Builds RFC-4180-quoted CSV with 12 columns (Title, Customer, Stage, Value, Probability, Type, Source, Owner, Expected Close, Won At, Lost Reason, Created), downloads via Blob + temporary `<a>` element. Toast confirms count.
4. **LogActivityDialog** (inline) — Already present: type select (7 types), performedBy select (5 owners), title, description, outcome. POSTs to `/api/activities` with `opportunityId`. After logging, re-fetches activities and falls back to mock if still empty.

### Task B: Customers module — verified + enhanced
1. **Edit functionality** (verified working + enhanced form):
   - `editing` state + `CreateEditCustomerDialog` with `isEdit = !!customer` flag.
   - Pre-fills form via `useEffect` keyed on `[open, customer]`, PATCHes to `/api/customers/${customer.id}`.
   - "Edit" button wired into customer cards dropdown (CustomerCard component) AND in 360° sheet header dropdown AND in 360° sheet bottom action bar.
   - **NEW**: Added 5 previously-missing fields to the Edit form:
     - `healthScore` (number 0-100, defaults 75) — was randomly generated on create, not editable.
     - `lifetimeValue` (₹ number, defaults 0) — was randomly generated on create, not editable.
     - `gstNumber` (text, e.g. "29ABCDE1234F1Z5") — was missing entirely (PATCH API supports it).
     - `billingAddress` (textarea) — was missing from form (displayed in OverviewTab if set via seed).
     - `shippingAddress` (textarea) — was missing from form.
   - Removed the random `healthScore`/`lifetimeValue` generation on create; now uses form values (default 75 / 0). Edit mode preserves existing values.
   - Form validation: name required.
2. **360° Customer Profile** (verified working + enhanced navigation):
   - Sheet opens on customer card click (`onClick={() => setSelected(c)}`).
   - 7 tabs with count badges: Overview, Contacts, Deals, Activities, Quotations, Tasks, Timeline.
   - **Overview**: customer info (email, phone, website, location, employees, annual revenue), addresses (billing + shipping), health bar with progress + tone badge, 4 StatMini cards (LTV, Segment, Status, Owner), tags, notes, meta (customer since, owner), _count cards (contacts/deals/tickets), Email/Call quick action buttons.
   - **Contacts** — fetches `/api/contacts`, filters by `customerId`. **NEW**: Each contact row is now clickable — navigates to contacts module (closes sheet, `setRoute("contacts")`). mailto/tel links stop propagation. ChevronRight affordance.
   - **Deals** — fetches `/api/opportunities`, filters by `customerId`. 3 StatMini (Total Deals, Total Value, Won Value). **NEW**: Each deal row is now clickable — navigates to opportunities module. Shows stage badge, value (with won/lost color treatment), type badge, close date + probability.
   - **Activities** — fetches `/api/activities`, filters by `customerId`. Each activity has colored type icon (Call/Email/Meeting/Note/Task/Visit/WhatsApp), title, description, relative time, performedBy, outcome.
   - **Quotations** — fetches `/api/quotations`, filters by `customerId`. 3 StatMini (Total Quotes, Quoted, Accepted). **NEW**: Each quotation row is now clickable — navigates to quotations module. Shows quote number (mono), subject, status badge, total (₹), created date + validUntil.
   - **Tasks** — fetches `/api/tasks`, filters by `customerId`. 3 StatMini (Total, Open, Done). **NEW**: Each task row is now clickable — navigates to tasks module. Shows title, status badge, description, priority badge, type badge, due date.
   - **Timeline** — combines all activities, deals (wonAt || createdAt), quotations (createdAt), tasks (completedAt || dueDate || createdAt) into one sorted (newest-first) chronological list with kind-specific icons and colors (activity=sky, deal=primary, quotation=violet, task=amber) on a vertical line with ring-2 markers.
   - **Action buttons** (bottom bar + header dropdown): Edit (gradient-brand), New Deal (→ opportunities), New Quotation (→ quotations), Log Activity (inline `LogActivityDialog`), New Task (→ tasks). All close the sheet before navigation.
   - Sheet header: gradient-brand hero with avatar (16x16 with white border), name + industry, 3 quick metrics (LTV, Health, Revenue) in glassmorphism tiles.
3. **Export** (verified working) — Export CSV button in PageHeader. Builds RFC-4180-quoted CSV with 15 columns (Name, Type, Email, Phone, Industry, Segment, Status, Health, LTV, Revenue, Employees, Country, City, Owner, Created), downloads via Blob. Exports the currently filtered list (respects search + segment + status filters). Toast confirms count.

## Code quality verification
- `bun run lint` → **0 errors, 0 warnings** (exit 0).
- `npx tsc --noEmit` → 0 errors in `src/` (only pre-existing errors in `examples/`, `prisma/seed.ts`, `skills/` which are out of scope).
- Dev server: `GET / 200 in 552ms`, `GET /api/opportunities 200`, `GET /api/customers 200`, `GET /api/customers?light=1 200`, `GET /api/contacts 200`, `GET /api/activities 200`, `GET /api/tasks 200`, `GET /api/quotations 200` — all clean.
- `PATCH /api/opportunities/[id] 200` and `PATCH /api/leads/[id] 200` confirmed working in dev.log.
- No `console.log` (only `console.error` in catch blocks for error logging, following leads.tsx pattern).
- All async operations have try-catch with rollback on failure (optimistic updates).
- TypeScript strict: all props typed, no `any` (except where it's an external type from Prisma).
- React hooks: useEffect dependencies correctly include `[open, deal]` and `[open, customer]`. useMemo for timeline computation has correct deps.
- Reuses existing shadcn/ui + shared CRM components (DataTable, KanbanBoard, PageHeader, ModuleContainer, StatusBadge, StatCard, EmptyState, ScrollArea, Sheet, Tabs, Slider, AlertDialog-equivalent patterns).
- All API integrations use relative paths only (no absolute URLs, no port numbers — Caddy gateway handles routing).
- Conventions followed: `"use client"` at top, `gradient-brand` for primary buttons, `formatCurrency(v, "INR", true)` for compact ₹, `toast` from "sonner", Skeleton loaders, framer-motion animations, fully responsive (mobile-first 2-col → 4-col grids, dialogs scroll on mobile, kanban 85vw on mobile).

## Files modified
1. `src/modules/opportunities.tsx` (1136 → 1188 lines)
   - Added `mockActivitiesForDeal(deal)` helper function (lines 1140-1185).
   - Updated ViewDealDialog's `useEffect` to fall back to `mockActivitiesForDeal` when no real activities match (instead of showing empty state).
   - Updated inline `LogActivityDialog`'s `onLogged` callback to also fall back to mock activities after re-fetch.
2. `src/modules/customers.tsx` (1610 → 1648 lines)
   - Extended `CreateEditCustomerDialog` form state with `healthScore`, `lifetimeValue`, `billingAddress`, `shippingAddress`, `gstNumber` fields (init + edit-prefill + create-reset).
   - Updated `submit()` payload to always send all 5 new fields (removed the conditional random generation that only ran on create).
   - Added 5 new form inputs in the dialog UI: Health Score (number 0-100), Lifetime Value (₹ number), GST Number (text), Billing Address (textarea), Shipping Address (textarea).
   - Added `onOpenContact` / `onOpenDeal` / `onOpenQuote` / `onOpenTask` callback props to ContactsTab / DealsTab / QuotationsTab / TasksTab.
   - Made each row in those tabs clickable (closes the 360° sheet + `setRoute(...)` to the relevant module). mailto/tel links in ContactsTab stop propagation so they don't trigger row navigation.
   - Added `ChevronRight` affordance icon to contact rows.
   - Added `validUntil` display to quotation rows.
   - Enhanced row hover states (`hover:bg-primary/5`) for clickable rows.

## Notes for downstream agents
- The `mockActivitiesForDeal(deal)` pattern in opportunities.tsx mirrors `mockActivitiesForLead(lead)` in leads.tsx. If you add a similar View dialog for another entity (quotations, tasks, etc.), follow the same pattern: fetch from `/api/activities` filtered by the relevant `xxxId`, fall back to 3-4 contextual mock activities if empty.
- The customer Edit form now supports ALL fields the PATCH API accepts. If you add new customer fields to the Prisma schema, update both the PATCH API and the `CreateEditCustomerDialog` form state + UI.
- The 360° sheet's tab rows navigate via `setRoute` — they don't deep-link to specific records (e.g. clicking a deal row goes to the Pipeline module generally, not to that specific deal). If deep-linking is needed later, the `useUIStore` would need to accept a "focused record id" parameter, or you'd use URL search params (but the app is state-based with only `/` route, so setRoute is the only navigation mechanism).
- The `TimelineTab` uses `React.useMemo` with deps `[activities, deals, quotations, tasks]` — it recomputes whenever any of those arrays change (e.g. after logging a new activity).
- The customer Export CSV exports the `filtered` array (after search/segment/status filters), not all customers — this matches user expectation ("export what I see").
