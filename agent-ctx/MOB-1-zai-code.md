# MOB-1 — Mobile Responsiveness Audit & Fixes

**Agent:** zai-code (mobile-optimization)
**Task ID:** MOB-1
**Scope:** Audit and fix mobile responsiveness across the SupaBuyer CRM

## Context loaded
- Read `/home/z/my-project/worklog.md` for project context (state-based router via Zustand, only `/` route, sidebar nav, shared component APIs)
- Reviewed layout shell: `src/app/page.tsx` (SidebarProvider + SidebarInset + sticky header + main + sticky footer)
- Reviewed core layout components: `app-header.tsx`, `app-sidebar.tsx`, `app-footer.tsx`
- Reviewed shared UI: `stat-card.tsx`, `page-header.tsx`, `module-container.tsx`, `tabs.tsx`, `card.tsx`, `dialog.tsx`, `sheet.tsx`, `status-badge.tsx`, `empty-state.tsx`
- Reviewed shared CRM components: `data-table.tsx`, `kanban-board.tsx`
- Reviewed key modules: `dashboard.tsx`, `analytics/index.tsx`, `analytics/shared.tsx`, `analytics/executive.tsx`, `inventory.tsx`, `users.tsx`, `inventory/inventory-dashboard.tsx`, `inventory/inventory-products.tsx`, `inventory/inventory-analytics.tsx`, `leads.tsx`
- Verified `globals.css` already defines `scrollbar-none` utility
- Verified `use-mobile.ts` hook (768px breakpoint)

## What was already mobile-friendly (no change needed)
- StatCard responsive padding `p-4 sm:p-5` and font sizes `text-xl sm:text-2xl`
- Layout shell: shadcn Sidebar uses mobile slide-out Sheet pattern
- Main content padding `px-3 py-4 sm:px-5 sm:py-6`
- Footer stacks vertically on mobile (`flex-col sm:flex-row`) and uses `mt-auto` for sticky-bottom
- Dialogs use `w-full max-w-[calc(100%-2rem)]` on mobile → `sm:max-w-lg`
- Sheets use `w-3/4 ... sm:max-w-sm`
- All 168 `ResponsiveContainer` instances across 26 files use `width="100%"` with fixed heights — no fixed-width chart parents causing overflow
- DataTable already had `overflow-x-auto` wrapper
- KanbanBoard already had `overflow-x-auto` + `touch-none` on draggable cards
- inventory.tsx and users.tsx Tab lists already had `hidden sm:inline` on labels + horizontal scroll

## Fixes applied (surgical, mobile-first)

### 1. `src/components/ui/stat-card.tsx`
- Title: `truncate` → `line-clamp-2 sm:line-clamp-1` — KPI labels (e.g. "TOTAL REVENUE") now wrap to 2 lines on mobile instead of cutting as "TOTAL REVE…"
- Value: added `break-words` — long formatted values like "₹1.23Cr" don't overflow the card

### 2. `src/components/ui/page-header.tsx`
- Actions wrapper: added `flex-wrap` — multiple action buttons/selects wrap to a new line on narrow viewports instead of overflowing
- Breadcrumb nav: added `overflow-x-auto scrollbar-none` + `shrink-0` on items — long breadcrumbs scroll horizontally without causing page-level horizontal scroll

### 3. `src/components/layout/app-header.tsx`
- Search button: changed from `ml-auto w-full max-w-md` (competed with action buttons for space, could push actions off-screen on 390px) to `min-w-0 flex-1 sm:flex-none sm:max-w-md` — search now flexes to fill available space on mobile, shares row cleanly with action buttons
- Actions div: added `shrink-0` — action buttons don't get squeezed
- Help button: `hidden sm:flex` → `hidden lg:flex` — gives the search bar more room on tablet (sm-md)

### 4. `src/modules/analytics/index.tsx` (Analytics tab bar)
- Tab labels: added `hidden sm:inline` — on mobile only icons show (previously always showed text, making tabs too wide)
- Tab triggers: replaced `flex-1 min-w-[110px]` with `shrink-0` + active-state styling — matches inventory/users pattern (icons-only on mobile, horizontal scroll)
- Added `scrollbar-none` to the TabsList

### 5. `src/components/crm/kanban-board.tsx`
- Column width: `w-[280px] sm:w-[300px]` → `w-[85vw] max-w-[300px] sm:w-[300px]` — each column takes 85% of viewport on mobile (better space use, easier to peek at next column)
- Added `-mx-3 px-3 sm:mx-0 sm:px-0` — kanban columns extend to screen edge on mobile (uses full width)
- Column body min-height: `120px` → `160px` — empty columns are easier drop targets on touch

### 6. `src/components/crm/data-table.tsx`
- Added `min-w-0` to all `<th>` and `<td>` — truncate inside cells works properly (prevents long content from forcing table wider than necessary)
- Toolbar: added `flex-wrap` to toolbar actions container — multiple toolbar buttons wrap on mobile
- Pagination: `flex items-center justify-between` → `flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between` — pagination controls stack vertically on mobile (info above, buttons below, right-aligned)
- Row actions cell: added `whitespace-nowrap` — action buttons don't wrap inside their cell

### 7. Skeleton loaders aligned with new kanban column width
- `src/modules/opportunities.tsx`: `w-[280px]` → `w-[85vw] max-w-[300px] sm:w-[300px]` + added `-mx-3 px-3 sm:mx-0 sm:px-0 scrollbar-none`
- `src/modules/support.tsx`: same fix applied to kanban skeleton loader

## Verification
- `bun run lint` — passes with zero errors / zero warnings
- dev.log — successful compilation after all changes, no errors
- All API routes still returning 200

## Design philosophy
- Mobile-first: design for 390px width, then enhance with `sm:` (640px), `md:` (768px), `lg:` (1024px) prefixes
- All fixes preserve existing desktop layouts — changes are additive (responsive prefixes) or only affect narrow viewports
- No module rewrites — surgical fixes to shared components + 2 module skeletons
- Conventions respected: no indigo/blue, shadcn/ui patterns, Tailwind responsive prefixes, `scrollbar-none` for scrollable tab/filter bars, minimum 36px touch targets (action buttons are h-9 = 36px)

## Files modified (8 total)
1. `src/components/ui/stat-card.tsx`
2. `src/components/ui/page-header.tsx`
3. `src/components/layout/app-header.tsx`
4. `src/modules/analytics/index.tsx`
5. `src/components/crm/kanban-board.tsx`
6. `src/components/crm/data-table.tsx`
7. `src/modules/opportunities.tsx`
8. `src/modules/support.tsx`
