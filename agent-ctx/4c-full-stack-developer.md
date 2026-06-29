# Task 4c — Inventory Tracking, Manufacturing & Planning Tabs

## Agent
full-stack-developer

## Task
Build 3 inventory module tabs (Batch & Serial Tracking, Manufacturing, Demand Planning) for the SupaBuyer Enterprise Inventory ERP. Replace existing stub files with production-quality, chart-heavy, fully-responsive React components matching the dashboard.tsx style.

## Files Modified

### 1. `src/modules/inventory/inventory-tracking.tsx` — Batch & Serial Tracking
- Exported `InventoryTracking()` function
- Hero banner with `gradient-brand` showing batch/serial/expiry summary stats
- 4 StatCards (Active Batches, Expiring Soon, Expired, Tracked Serials) with brand/amber/rose/violet gradients
- 3-way Tabs toggle: Batches / Serial Numbers / Expiry Management
- **Batches view**: Card-wrapped DataTable with columns (Batch #, Product, Mfg Date, Expiry Date with day-count tone, Qty, Warehouse code, Status badge). Status tone mapping: Active=success, Quarantine=warning, Expired=danger, Recalled=danger. Expiry cell text colors red for expired, amber for <30 days. Legend strip beneath.
- **Serials view**: DataTable with serial#, product, warranty expiry (with day-count tone), warehouse, status (In Stock=success, Sold=info, Returned=warning, Damaged=danger). Below-table grid summarizing 4 status counts with colored bars.
- **Expiry Management view**: 
  - Urgency distribution PieChart (Critical<7d / High<30d / Healthy>30d / Expired) using oklch colors
  - Value-at-Risk card showing 3 tiers (Expired, Critical<7d, High<30d) with formatCurrency(INR) values, plus total exposed value footer
  - Expiry Timeline list — batches sorted ascending by expiry date, each row color-coded by tier (rose for expired/critical, amber for high, default for healthy) with left accent bar, motion-animated entry, batch#, product name, qty, value, expiry date, day count badge
  - "Run Clearance" button with toast
- Skeleton loaders, toast feedback (sonner), framer-motion entrance animations, responsive (lg:grid-cols-3 stacks on mobile)

### 2. `src/modules/inventory/inventory-manufacturing.tsx` — Manufacturing
- Exported `InventoryManufacturing()` function
- Hero banner with BOM/order counts and yield/cycle metrics
- 4 StatCards (Active BOMs, In Progress Orders, Completed Month, Total Production Cost)
- 2-way Tabs toggle: Production Orders / Bill of Materials
- **Production Orders view**: 
  - Card with DataTable (Order #, Product, Qty, Status with tone Planned=neutral/In Progress=warning/Completed=success/Cancelled=danger, Start, End with "In production" indicator for null endDate, Cost with strikethrough on cancelled)
  - Production Status PieChart donut with 4 status colors and count legend grid
  - Row actions: View + Play (start production for Planned orders)
  - "New Production Order" button
- **BOM view**: 
  - Grid of BOM cards showing BOM name, product, status badge, top 4 components preview (name, qty, line cost) with "+N more" indicator, unit cost, production time, View Details / Start Production buttons
  - Dashed "Create New BOM" placeholder card
  - "New BOM" button in toolbar (context-aware label switch)
- **BOM Detail Dialog**: 
  - Header with gradient-brand icon + BOM name + product
  - 3-column stat grid (Status, Components count, Production time)
  - Full component breakdown table (Component name, Qty, Line Cost) with monospace alignment
  - Total Cost per Unit footer highlighted in primary color
  - Footer buttons: Close, Duplicate, Create Production Order
- Skeleton loaders, toast feedback, motion animations, responsive

### 3. `src/modules/inventory/inventory-planning.tsx` — Demand Planning
- Exported `InventoryPlanning()` function
- Hero banner with reorder counts, safety alerts, forecast accuracy, avg lead time + Service Level / Stockout Risk tiles
- 4 StatCards (Forecast Accuracy, Products to Reorder, Safety Stock Alerts, Avg Lead Time with negative change arrow)
- Top action bar: Export, Refresh, Auto-Generate POs button
- **Demand Forecast AreaChart** (12 months):
  - Actual line (emerald) + Forecast line (amber, dashed) + Confidence band (bandHigh/bandLow areas)
  - Custom gradients, legend chips, oklch color scheme
- **Reorder Recommendations Table**: Card with DataTable (Product+SKU, Current stock, Reorder Level, Safety Stock — red when below threshold, Suggested Order qty with INR value, Supplier + lead time, Urgency badge Critical/High/Medium/Low). Per-row "Generate PO" button (default variant for Critical, outline for others) with toast. "Generate All POs" button in header. Search by name/sku/supplier.
- **Seasonal Trends LineChart**: 12-month demand pattern for top 4 products with 4 distinct oklch colors and legend
- **EOQ Optimization Card**:
  - Formula display `EOQ = √(2 × D × S) / H` in monospace with primary highlight
  - 3 mini cards explaining D/S/H variables
  - Top 3 EOQ recommendations with calculated values per product (D, S=₹500, H=10% of unit cost)
  - Total optimization potential footer with primary color
- **AI Forecast Insights**: Card with primary-tinted gradient overlay, Brain icon with gradient-brand background, "GPT-5.5" badge, 6 insight cards in md:grid-cols-2 lg:grid-cols-3 layout. Each card has Lucide icon, title, description, action button with toast.
  - Insights: Q1 demand spike, Steel Rod stockout risk, Seasonal pattern, Supplier lead improvement, Order consolidation, Demand variance alert
- Skeleton loaders, toast feedback, motion animations, fully responsive

## Conventions Followed
- `"use client"` directive at top of each module
- INR currency via `formatCurrency(value, "INR", true)` for compact (₹X.XXL / Cr)
- `gradient-brand` + `shadow-brand` classes for hero banners
- StatusBadge with `tone` (success/warning/danger/info/neutral/brand) and `dot` and `size="sm"`
- StatCard with `gradient` prop (brand/amber/violet/rose/teal) and `delay` for staggered motion
- recharts (Area, AreaChart, Line, LineChart, Pie, PieChart, Cell, Legend, Tooltip, ResponsiveContainer, CartesianGrid, XAxis, YAxis)
- Chart colors using oklch values matching dashboard palette (no indigo/blue)
- DataTable with `Column<T>[]`, `searchKeys`, `pageSize`, `rowActions`, `onRowClick`
- `formatDate`, `formatCurrency`, `formatNumber` from `@/lib/format`
- Skeleton loaders during simulated 600ms loading state
- Toast notifications via `sonner`
- framer-motion entrance animations (opacity, y, scale, delay)
- shadcn/ui components: Card, CardHeader, CardTitle, CardDescription, CardContent, Button, Badge, Skeleton, Tabs, Dialog, ScrollArea
- Fully responsive: grid-cols-2 sm:gap-4 lg:grid-cols-4 for KPI rows, lg:grid-cols-3 for chart rows that stack on mobile
- Lucide icons throughout (Boxes, Hash, CalendarClock, AlertTriangle, Factory, ClipboardList, Brain, ShoppingCart, Target, Clock, etc.)

## Data Sources
- `BATCHES`, `SERIALS`, `WAREHOUSES`, `PRODUCTS` from `@/lib/inventory-data` for tracking
- `BOMS`, `PRODUCTION_ORDERS`, `WAREHOUSES` for manufacturing
- `PRODUCTS`, `SUPPLIERS` for planning (reorder analysis, EOQ calculations, supplier lead times)

## Lint Status
All 3 modules pass `bun run lint` cleanly with zero errors or warnings.

## Dev Server Notes
- Dev server running on port 3000, serving HTTP 200 for `/`
- All modules compile cleanly (no TypeScript errors, no runtime errors)
- Lint passes with no warnings related to these files
