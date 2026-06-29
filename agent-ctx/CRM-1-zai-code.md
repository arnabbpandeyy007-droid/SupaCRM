# Task ID: CRM-1 — Leads Module Fixes

**Agent:** zai-code
**Target file:** `src/modules/leads.tsx`
**Status:** ✅ Complete

## Context gathered
- Read `worklog.md` — foundation complete, 30 API routes, 25 modules.
- Read existing `src/modules/leads.tsx` (337 lines) — had Kanban + Table + Create dialog. Missing: View/Edit/Convert/Import/Export/Bulk/Duplicate-detection.
- API surface confirmed:
  - `/api/leads` GET, POST (firstName, lastName, email, phone, company, title, source, status, score, estimatedValue, industry, country, city, notes, ownerId, tags)
  - `/api/leads/[id]` PATCH (status, score, firstName, lastName, email, phone, company, title, source, industry, estimatedValue, notes, ownerId, lastContacted), DELETE
  - `/api/customers` POST (name, type, email, phone, industry, country, city, segment, status, ownerId, lifetimeValue, …)
  - `/api/contacts` POST (firstName, lastName, email, phone, title, customerId, isPrimary, …)
  - `/api/opportunities` POST (title, customerId, value, stage, probability, source, type, ownerId, …)
  - `/api/activities` GET (?type, ?q), POST (type, title, description, leadId, customerId, opportunityId, occurredAt, …)
- UI store: `useUIStore.setRoute("customers")` from `@/lib/store`.
- `DataTable` column `header: string` (cannot embed Select-all checkbox in header). Managed selection externally via `Set<string>` + a floating BulkActionBar.
- `KanbanBoard` PointerSensor has 6px activation distance — clicks on card buttons fire normally.

## What was delivered
1. **Edit functionality** — `EditLeadDialog` reusing shared `LeadFormFields`, prefilled via `useEffect`, PATCH on save. Wired into table row dropdown AND Kanban card dropdown.
2. **View Details Dialog** — `ViewLeadDialog` with two info cards (Contact + Company), tags row, notes card, activity timeline (fetches `/api/activities` filtered by `leadId`, falls back to 3 mock activities), meta footer. Action buttons: Edit, Convert, Log Call, Send Email, Delete. Dead "View details" item now wired.
3. **Lead Conversion** — `ConvertConfirmDialog` (AlertDialog) → POST customer → POST contact (with customerId) → POST opportunity (with customerId) → PATCH lead status to "Won" → success toast → `setRoute("customers")` after 700ms.
4. **Export/Import** — PageHeader Import + Export buttons. Export builds RFC-4180-quoted CSV from leads array, triggers download via Blob. Import dialog supports click + drag-and-drop, parses CSV with quoted-field parser, POSTs each row with progress bar, includes "Download CSV template" helper.
5. **Bulk Actions** — Checkbox column (table view only) backed by `Set<string>`. Animated bulk action bar with Select all/Clear, Change status dropdown (7 statuses), Export selected, Delete selected (AlertDialog confirmation). Promise.all for parallel requests, optimistic updates with rollback.
6. **Duplicate Detection** — `CreateLeadDialog` checks email (case-insensitive) against `knownLeads`. On duplicate: `toast.warning` with description + "View existing" action button that opens the View dialog for the existing lead.

## Code quality verification
- `bun run lint` → **0 errors** (ran twice, once before and once after import cleanup).
- Dev server: `✓ Compiled in 68ms` (latest entry in `dev.log`).
- No `console.log` (only `console.error` in catch blocks).
- All async operations have try-catch with rollback.
- TypeScript strict: all props typed.
- Reuses existing shadcn/ui + shared CRM components (DataTable, KanbanBoard, PageHeader, ModuleContainer, StatusBadge, AlertDialog, ScrollArea, Checkbox).
- All API integrations use relative paths only.

## Files modified
- `src/modules/leads.tsx` — full rewrite (337 → ~880 lines)
- `/home/z/my-project/worklog.md` — appended CRM-1 entry

## Notes for downstream agents
- The `LeadFormFields` component is now shared between Create and Edit dialogs — extend it once to update both forms.
- The CSV parser (`parseCSV`) handles quoted fields, escaped quotes, and \r\n line endings. Reusable for other modules.
- The `downloadFile` helper and `leadsToCSV` builder are local to this module; consider extracting to `src/lib/csv.ts` if other modules need CSV.
- Bulk selection pattern (Set<string> + animated bar) can be lifted into a hook for reuse in customers/contacts/opportunities.
- The activity timeline falls back to mock activities when none exist in DB — replace `mockActivitiesForLead` with real seeded activities if needed.
