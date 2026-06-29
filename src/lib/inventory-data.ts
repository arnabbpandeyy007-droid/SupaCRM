// SupaBuyer Inventory — Enterprise Data Layer
// Comprehensive mock data for ERP-grade inventory management

export interface InventoryProduct {
  id: string
  sku: string
  barcode: string
  name: string
  category: string
  brand: string
  type: "Product" | "Service" | "Bundle"
  description: string
  cost: number // purchase cost
  price: number // selling price
  currency: string
  unit: string
  hsnCode: string
  gstRate: number
  weight: number // kg
  length: number; width: number; height: number // cm
  reorderLevel: number
  safetyStock: number
  totalStock: number
  reservedStock: number
  inTransit: number
  damaged: number
  status: "Active" | "Inactive" | "Discontinued"
  abcClass: "A" | "B" | "C"
  fsnClass: "F" | "S" | "N"
  xyzClass: "X" | "Y" | "Z"
  batchTracked: boolean
  serialTracked: boolean
  expiryTracked: boolean
  image: string
  supplierIds: string[]
  warehouseIds: string[]
}

export interface Warehouse {
  id: string
  code: string
  name: string
  location: string
  city: string
  capacity: number // total units
  utilized: number
  zones: number
  bins: number
  manager: string
  status: "Active" | "Maintenance" | "Full"
  temperature: string
  type: "Standard" | "Cold Storage" | "Hazmat" | "Bonded"
}

export interface Supplier {
  id: string
  name: string
  contactPerson: string
  email: string
  phone: string
  gstNumber: string
  rating: number
  leadTime: number // days
  onTimeRate: number // %
  qualityRate: number // %
  totalOrders: number
  totalValue: number
  status: "Active" | "Inactive" | "Blacklisted"
  city: string
  category: string
}

export interface PurchaseOrder {
  id: string
  number: string
  supplierId: string
  supplierName: string
  status: "Draft" | "Pending Approval" | "Approved" | "Sent" | "Partially Received" | "Received" | "Closed" | "Cancelled"
  orderDate: string
  expectedDate: string
  receivedDate: string | null
  items: { name: string; sku: string; qty: number; received: number; unitCost: number }[]
  subtotal: number
  tax: number
  total: number
  currency: string
  warehouseId: string
  approver: string
}

export interface StockMovement {
  id: string
  type: "Purchase" | "Sale" | "Transfer" | "Adjustment" | "Manufacturing" | "Consumption" | "Return" | "Damage" | "Loss" | "Shrinkage"
  productName: string
  sku: string
  qty: number
  fromWarehouse: string | null
  toWarehouse: string | null
  reference: string
  performedBy: string
  timestamp: string
  value: number
}

export interface Batch {
  id: string
  batchNumber: string
  productId: string
  productName: string
  sku: string
  manufacturingDate: string
  expiryDate: string
  quantity: number
  warehouseId: string
  status: "Active" | "Quarantine" | "Expired" | "Recalled"
}

export interface SerialNumber {
  id: string
  serial: string
  productId: string
  productName: string
  sku: string
  warrantyExpiry: string
  status: "In Stock" | "Sold" | "Returned" | "Damaged"
  warehouseId: string
}

export interface BOM {
  id: string
  name: string
  productId: string
  productName: string
  components: { name: string; qty: number; unitCost: number }[]
  totalCost: number
  productionTime: number // hours
  status: "Active" | "Inactive"
}

export interface ProductionOrder {
  id: string
  number: string
  bomId: string
  productName: string
  qty: number
  status: "Planned" | "In Progress" | "Completed" | "Cancelled"
  startDate: string
  endDate: string | null
  warehouseId: string
  cost: number
}

export interface QCInspection {
  id: string
  number: string
  productName: string
  batchNumber: string
  supplier: string
  qty: number
  passed: number
  failed: number
  status: "Pending" | "Passed" | "Failed" | "Quarantine"
  inspector: string
  date: string
  checklist: { item: string; result: "Pass" | "Fail" | "N/A" }[]
}

export interface StockAdjustment {
  id: string
  number: string
  productName: string
  warehouse: string
  type: "Quantity" | "Damage" | "Loss" | "Shrinkage" | "Opening Stock"
  oldQty: number
  newQty: number
  diff: number
  reason: string
  status: "Pending" | "Approved" | "Rejected"
  date: string
  approvedBy: string | null
}

// ---- Categories & Brands ----
export const CATEGORIES = [
  { id: "c1", name: "Electronics", count: 24, color: "bg-emerald-500" },
  { id: "c2", name: "Industrial Supplies", count: 18, color: "bg-amber-500" },
  { id: "c3", name: "Raw Materials", count: 15, color: "bg-violet-500" },
  { id: "c4", name: "Packaging", count: 12, color: "bg-rose-500" },
  { id: "c5", name: "Tools & Equipment", count: 20, color: "bg-teal-500" },
  { id: "c6", name: "Safety Gear", count: 14, color: "bg-cyan-500" },
  { id: "c7", name: "Office Supplies", count: 16, color: "bg-orange-500" },
  { id: "c8", name: "Consumables", count: 22, color: "bg-fuchsia-500" },
]

export const BRANDS = [
  { id: "b1", name: "SupaBuyer Pro", count: 28, revenue: 12500000 },
  { id: "b2", name: "TechCorp", count: 22, revenue: 9800000 },
  { id: "b3", name: "IndusSupply", count: 18, revenue: 6200000 },
  { id: "b4", name: "SafeGuard", count: 15, revenue: 4100000 },
  { id: "b5", name: "PackRight", count: 12, revenue: 2800000 },
  { id: "b6", name: "ToolMaster", count: 20, revenue: 7500000 },
]

export const UNITS = [
  { id: "u1", name: "Piece", symbol: "pcs", category: "Count" },
  { id: "u2", name: "Kilogram", symbol: "kg", category: "Weight" },
  { id: "u3", name: "Liter", symbol: "L", category: "Volume" },
  { id: "u4", name: "Meter", symbol: "m", category: "Length" },
  { id: "u5", name: "Box", symbol: "box", category: "Count" },
  { id: "u6", name: "Carton", symbol: "ctn", category: "Count" },
  { id: "u7", name: "Roll", symbol: "roll", category: "Count" },
  { id: "u8", name: "Set", symbol: "set", category: "Count" },
]

// ---- Warehouses ----
export const WAREHOUSES: Warehouse[] = [
  { id: "w1", code: "MUM-01", name: "Mumbai Central Warehouse", location: "Bhiwandi Logistics Park", city: "Mumbai", capacity: 50000, utilized: 38500, zones: 8, bins: 320, manager: "Rajesh Kumar", status: "Active", temperature: "Ambient", type: "Standard" },
  { id: "w2", code: "BLR-01", name: "Bengaluru Tech Warehouse", location: "Whitefield Industrial Area", city: "Bengaluru", capacity: 35000, utilized: 28200, zones: 6, bins: 240, manager: "Suresh Reddy", status: "Active", temperature: "Ambient", type: "Standard" },
  { id: "w3", code: "DEL-01", name: "Delhi NCR Distribution Center", location: "Bawana Industrial Area", city: "Delhi NCR", capacity: 60000, utilized: 45800, zones: 10, bins: 400, manager: "Amit Singh", status: "Active", temperature: "Ambient", type: "Standard" },
  { id: "w4", code: "COLD-01", name: "Cold Storage Facility", location: "Talegaon, Pune", city: "Pune", capacity: 15000, utilized: 11200, zones: 4, bins: 160, manager: "Priya Sharma", status: "Active", temperature: "2-8°C", type: "Cold Storage" },
  { id: "w5", code: "HYD-01", name: "Hyderabad Regional Hub", location: "Medchal Industrial Zone", city: "Hyderabad", capacity: 25000, utilized: 19500, zones: 5, bins: 200, manager: "Venkat Rao", status: "Active", temperature: "Ambient", type: "Standard" },
  { id: "w6", code: "CHN-01", name: "Chennai Port Warehouse", location: "Manali Express Highway", city: "Chennai", capacity: 30000, utilized: 24100, zones: 6, bins: 240, manager: "Lakshmi N.", status: "Maintenance", temperature: "Ambient", type: "Bonded" },
]

// ---- Suppliers ----
export const SUPPLIERS: Supplier[] = [
  { id: "s1", name: "TechCorp Industries", contactPerson: "Vivek Agarwal", email: "vivek@techcorp.com", phone: "+91 98765 43210", gstNumber: "27AABCT1234M1Z5", rating: 4.8, leadTime: 7, onTimeRate: 94, qualityRate: 96, totalOrders: 142, totalValue: 18500000, status: "Active", city: "Mumbai", category: "Electronics" },
  { id: "s2", name: "IndusSupply Ltd", contactPerson: "Meena Iyer", email: "meena@indussupply.com", phone: "+91 98765 43211", gstNumber: "29AABCI5678N1Z2", rating: 4.5, leadTime: 10, onTimeRate: 88, qualityRate: 92, totalOrders: 98, totalValue: 12200000, status: "Active", city: "Bengaluru", category: "Industrial Supplies" },
  { id: "s3", name: "SafeGuard Equipments", contactPerson: "Arvind Menon", email: "arvind@safeguard.com", phone: "+91 98765 43212", gstNumber: "33AABCS9012K1Z8", rating: 4.3, leadTime: 5, onTimeRate: 91, qualityRate: 89, totalOrders: 76, totalValue: 6800000, status: "Active", city: "Chennai", category: "Safety Gear" },
  { id: "s4", name: "PackRight Solutions", contactPerson: "Nisha Jain", email: "nisha@packright.com", phone: "+91 98765 43213", gstNumber: "07AACCP3456Q1Z3", rating: 4.1, leadTime: 4, onTimeRate: 85, qualityRate: 88, totalOrders: 65, totalValue: 4200000, status: "Active", city: "Delhi NCR", category: "Packaging" },
  { id: "s5", name: "ToolMaster Inc", contactPerson: "Sanjay Bhat", email: "sanjay@toolmaster.com", phone: "+91 98765 43214", gstNumber: "27AADCT7890R1Z9", rating: 4.6, leadTime: 8, onTimeRate: 92, qualityRate: 94, totalOrders: 88, totalValue: 9100000, status: "Active", city: "Pune", category: "Tools & Equipment" },
  { id: "s6", name: "RawMat Trading", contactPerson: "Deepak Verma", email: "deepak@rawmat.com", phone: "+91 98765 43215", gstNumber: "36AALCR1234T1Z6", rating: 4.0, leadTime: 12, onTimeRate: 82, qualityRate: 85, totalOrders: 54, totalValue: 8200000, status: "Active", city: "Hyderabad", category: "Raw Materials" },
  { id: "s7", name: "Global Imports Co", contactPerson: "Farah Khan", email: "farah@globalimports.com", phone: "+91 98765 43216", gstNumber: "27AABCG5678H1Z1", rating: 3.8, leadTime: 21, onTimeRate: 75, qualityRate: 82, totalOrders: 32, totalValue: 5600000, status: "Inactive", city: "Mumbai", category: "Electronics" },
]

// ---- Products ----
const productData = [
  { n: "SupaBuyer Pro License", cat: "Electronics", brand: "SupaBuyer Pro", cost: 2000, price: 8000, unit: "License", hsn: "998314", gst: 18, wt: 0, reorder: 50, safety: 20, abc: "A", fsn: "F", xyz: "X", batch: false, serial: false, expiry: false },
  { n: "Enterprise CRM Seat (Monthly)", cat: "Electronics", brand: "SupaBuyer Pro", cost: 1500, price: 5000, unit: "Seat", hsn: "998314", gst: 18, wt: 0, reorder: 100, safety: 40, abc: "A", fsn: "F", xyz: "X", batch: false, serial: false, expiry: false },
  { n: "AI Insights Add-on Module", cat: "Electronics", brand: "SupaBuyer Pro", cost: 800, price: 3000, unit: "License", hsn: "998314", gst: 18, wt: 0, reorder: 30, safety: 15, abc: "B", fsn: "S", xyz: "Y", batch: false, serial: false, expiry: false },
  { n: "Industrial Laptop Pro 16\"", cat: "Electronics", brand: "TechCorp", cost: 45000, price: 72000, unit: "Piece", hsn: "84713010", gst: 18, wt: 2.4, reorder: 25, safety: 10, abc: "A", fsn: "F", xyz: "X", batch: false, serial: true, expiry: false },
  { n: "Wireless Barcode Scanner", cat: "Electronics", brand: "TechCorp", cost: 3200, price: 6500, unit: "Piece", hsn: "84716060", gst: 18, wt: 0.3, reorder: 40, safety: 15, abc: "B", fsn: "F", xyz: "Y", batch: false, serial: true, expiry: false },
  { n: "RFID Reader (Long Range)", cat: "Electronics", brand: "TechCorp", cost: 8500, price: 18000, unit: "Piece", hsn: "85176290", gst: 18, wt: 0.8, reorder: 15, safety: 8, abc: "B", fsn: "S", xyz: "Y", batch: false, serial: true, expiry: false },
  { n: "Network Server Rack 42U", cat: "Industrial Supplies", brand: "IndusSupply", cost: 28000, price: 52000, unit: "Piece", hsn: "85371090", gst: 18, wt: 65, reorder: 10, safety: 5, abc: "A", fsn: "S", xyz: "Y", batch: false, serial: false, expiry: false },
  { n: "Industrial Power Cable 100m", cat: "Industrial Supplies", brand: "IndusSupply", cost: 4200, price: 8500, unit: "Roll", hsn: "85444919", gst: 18, wt: 45, reorder: 20, safety: 10, abc: "B", fsn: "F", xyz: "Z", batch: false, serial: false, expiry: false },
  { n: "Steel Rod (TMT 12mm)", cat: "Raw Materials", brand: "RawMat Trading", cost: 480, price: 720, unit: "Kilogram", hsn: "72142090", gst: 18, wt: 1, reorder: 5000, safety: 2000, abc: "A", fsn: "F", xyz: "X", batch: true, serial: false, expiry: false },
  { n: "Aluminum Sheet 2mm", cat: "Raw Materials", brand: "RawMat Trading", cost: 320, price: 580, unit: "Square Meter", hsn: "76061210", gst: 18, wt: 5.4, reorder: 2000, safety: 800, abc: "B", fsn: "F", xyz: "Y", batch: true, serial: false, expiry: false },
  { n: "Corrugated Box (Large)", cat: "Packaging", brand: "PackRight", cost: 28, price: 65, unit: "Piece", hsn: "48191000", gst: 12, wt: 0.4, reorder: 5000, safety: 2000, abc: "C", fsn: "F", xyz: "Z", batch: false, serial: false, expiry: false },
  { n: "Bubble Wrap Roll 100m", cat: "Packaging", brand: "PackRight", cost: 450, price: 980, unit: "Roll", hsn: "39201090", gst: 18, wt: 12, reorder: 200, safety: 80, abc: "C", fsn: "F", xyz: "Z", batch: false, serial: false, expiry: false },
  { n: "Stretch Film Roll", cat: "Packaging", brand: "PackRight", cost: 180, price: 420, unit: "Roll", hsn: "39209990", gst: 18, wt: 2.5, reorder: 300, safety: 100, abc: "C", fsn: "S", xyz: "Z", batch: false, serial: false, expiry: false },
  { n: "Safety Helmet (ISI Marked)", cat: "Safety Gear", brand: "SafeGuard", cost: 220, price: 480, unit: "Piece", hsn: "65061000", gst: 18, wt: 0.4, reorder: 500, safety: 200, abc: "B", fsn: "F", xyz: "Y", batch: false, serial: false, expiry: false },
  { n: "Safety Gloves (Industrial)", cat: "Safety Gear", brand: "SafeGuard", cost: 85, price: 195, unit: "Pair", hsn: "61161000", gst: 12, wt: 0.15, reorder: 1000, safety: 400, abc: "C", fsn: "F", xyz: "Z", batch: false, serial: false, expiry: false },
  { n: "Safety Goggles (Anti-fog)", cat: "Safety Gear", brand: "SafeGuard", cost: 65, price: 165, unit: "Piece", hsn: "90049090", gst: 18, wt: 0.1, reorder: 800, safety: 300, abc: "C", fsn: "F", xyz: "Z", batch: false, serial: false, expiry: false },
  { n: "Power Drill (Cordless 18V)", cat: "Tools & Equipment", brand: "ToolMaster", cost: 2800, price: 5500, unit: "Piece", hsn: "84672110", gst: 18, wt: 1.8, reorder: 100, safety: 40, abc: "A", fsn: "F", xyz: "X", batch: false, serial: true, expiry: false },
  { n: "Welding Machine (Inverter)", cat: "Tools & Equipment", brand: "ToolMaster", cost: 6500, price: 12500, unit: "Piece", hsn: "85153900", gst: 18, wt: 8.5, reorder: 30, safety: 12, abc: "B", fsn: "S", xyz: "Y", batch: false, serial: true, expiry: false },
  { n: "Industrial Tool Kit (120pc)", cat: "Tools & Equipment", brand: "ToolMaster", cost: 4200, price: 8800, unit: "Set", hsn: "82054000", gst: 18, wt: 5.2, reorder: 50, safety: 20, abc: "B", fsn: "F", xyz: "Y", batch: false, serial: false, expiry: false },
  { n: "A4 Paper Ream (500 sheets)", cat: "Office Supplies", brand: "SupaBuyer Pro", cost: 180, price: 320, unit: "Piece", hsn: "48025600", gst: 12, wt: 2.5, reorder: 2000, safety: 800, abc: "C", fsn: "F", xyz: "Z", batch: false, serial: false, expiry: false },
  { n: "Printer Ink Cartridge (Black)", cat: "Office Supplies", brand: "TechCorp", cost: 650, price: 1450, unit: "Piece", hsn: "32151100", gst: 18, wt: 0.05, reorder: 200, safety: 80, abc: "B", fsn: "S", xyz: "Y", batch: true, serial: false, expiry: true },
  { n: "Industrial Lubricant (5L)", cat: "Consumables", brand: "IndusSupply", cost: 480, price: 920, unit: "Liter", hsn: "27101980", gst: 18, wt: 5, reorder: 300, safety: 120, abc: "B", fsn: "F", xyz: "Y", batch: true, serial: false, expiry: true },
  { n: "Cleaning Solution (Industrial)", cat: "Consumables", brand: "IndusSupply", cost: 220, price: 480, unit: "Liter", hsn: "34024100", gst: 18, wt: 1, reorder: 500, safety: 200, abc: "C", fsn: "F", xyz: "Z", batch: true, serial: false, expiry: true },
  { n: "Adhesive (Industrial Grade)", cat: "Consumables", brand: "PackRight", cost: 180, price: 420, unit: "Liter", hsn: "35061000", gst: 18, wt: 1.2, reorder: 400, safety: 150, abc: "C", fsn: "S", xyz: "Z", batch: true, serial: false, expiry: true },
  { n: "Battery Pack (Lithium 12V)", cat: "Electronics", brand: "TechCorp", cost: 1800, price: 3800, unit: "Piece", hsn: "85076000", gst: 18, wt: 1.2, reorder: 150, safety: 60, abc: "A", fsn: "F", xyz: "X", batch: true, serial: true, expiry: true },
]

export const PRODUCTS: InventoryProduct[] = productData.map((p, i) => {
  const totalStock = Math.floor((p.reorder + p.safety) * (2 + (i % 4)))
  const reserved = Math.floor(totalStock * 0.15)
  const inTransit = Math.floor(p.reorder * 0.5)
  const damaged = i % 5 === 0 ? Math.floor(totalStock * 0.02) : 0
  return {
    id: `p${i + 1}`,
    sku: `SB-${p.n.slice(0, 3).toUpperCase().replace(/[^A-Z]/g, "X")}-${String(1000 + i * 37).slice(-4)}`,
    barcode: `890${String(1000000000 + i * 1234567).slice(0, 9)}`,
    name: p.n,
    category: p.cat,
    brand: p.brand,
    type: "Product" as const,
    description: `${p.n} — premium quality ${p.cat.toLowerCase()} from ${p.brand}. Includes warranty and SupaBuyer quality assurance.`,
    cost: p.cost,
    price: p.price,
    currency: "INR",
    unit: p.unit,
    hsnCode: p.hsn,
    gstRate: p.gst,
    weight: p.wt,
    length: 10 + (i % 30), width: 8 + (i % 20), height: 5 + (i % 15),
    reorderLevel: p.reorder,
    safetyStock: p.safety,
    totalStock,
    reservedStock: reserved,
    inTransit,
    damaged,
    status: (i % 11 === 0 ? "Inactive" : i % 17 === 0 ? "Discontinued" : "Active") as "Active" | "Inactive" | "Discontinued",
    abcClass: p.abc as "A" | "B" | "C",
    fsnClass: p.fsn as "F" | "S" | "N",
    xyzClass: p.xyz as "X" | "Y" | "Z",
    batchTracked: p.batch,
    serialTracked: p.serial,
    expiryTracked: p.expiry,
    image: "",
    supplierIds: [`s${(i % 7) + 1}`],
    warehouseIds: [`w${(i % 6) + 1}`, `w${((i + 2) % 6) + 1}`],
  }
})

// ---- Purchase Orders ----
export const PURCHASE_ORDERS: PurchaseOrder[] = Array.from({ length: 18 }).map((_, i) => {
  const supplier = SUPPLIERS[i % SUPPLIERS.length]
  const statuses: PurchaseOrder["status"][] = ["Draft", "Pending Approval", "Approved", "Sent", "Partially Received", "Received", "Closed", "Cancelled"]
  const status = i < 3 ? "Pending Approval" : i < 6 ? "Sent" : i < 9 ? "Partially Received" : i < 14 ? "Received" : statuses[i % statuses.length]
  const itemCount = 2 + (i % 4)
  const items = Array.from({ length: itemCount }).map((_, j) => {
    const prod = PRODUCTS[(i * 3 + j) % PRODUCTS.length]
    const qty = 50 + (i * 7 + j * 13) % 200
    const received = status === "Received" ? qty : status === "Partially Received" ? Math.floor(qty * 0.6) : 0
    return { name: prod.name, sku: prod.sku, qty, received, unitCost: prod.cost }
  })
  const subtotal = items.reduce((s, it) => s + it.qty * it.unitCost, 0)
  const tax = Math.round(subtotal * 0.18)
  const total = subtotal + tax
  const daysAgo = (n: number) => new Date(Date.now() - n * 86400000).toISOString().split("T")[0]
  const daysAhead = (n: number) => new Date(Date.now() + n * 86400000).toISOString().split("T")[0]
  return {
    id: `po${i + 1}`,
    number: `PO-2024-${String(5001 + i).padStart(4, "0")}`,
    supplierId: supplier.id,
    supplierName: supplier.name,
    status,
    orderDate: daysAgo(20 - i),
    expectedDate: daysAhead(supplier.leadTime - (i % 5)),
    receivedDate: status === "Received" || status === "Closed" ? daysAgo(5 - (i % 5)) : null,
    items,
    subtotal, tax, total,
    currency: "INR",
    warehouseId: WAREHOUSES[i % WAREHOUSES.length].id,
    approver: "Rohit Gupta",
  }
})

// ---- Stock Movements ----
const movementTypes: StockMovement["type"][] = ["Purchase", "Sale", "Transfer", "Adjustment", "Manufacturing", "Consumption", "Return", "Damage", "Loss", "Shrinkage"]
export const STOCK_MOVEMENTS: StockMovement[] = Array.from({ length: 60 }).map((_, i) => {
  const prod = PRODUCTS[i % PRODUCTS.length]
  const type = movementTypes[i % movementTypes.length]
  const qty = type === "Purchase" ? 100 + (i * 13) % 500 : type === "Sale" ? 5 + (i * 7) % 50 : 10 + (i * 11) % 100
  const wh = WAREHOUSES[i % WAREHOUSES.length]
  const wh2 = WAREHOUSES[(i + 3) % WAREHOUSES.length]
  return {
    id: `sm${i + 1}`,
    type,
    productName: prod.name,
    sku: prod.sku,
    qty,
    fromWarehouse: type === "Transfer" ? wh.name : type === "Sale" || type === "Damage" || type === "Loss" || type === "Consumption" || type === "Shrinkage" ? wh.name : null,
    toWarehouse: type === "Purchase" || type === "Return" || type === "Manufacturing" ? wh.name : type === "Transfer" ? wh2.name : null,
    reference: type === "Purchase" ? `PO-2024-${String(5001 + (i % 18)).padStart(4, "0")}` : type === "Sale" ? `SO-2024-${String(2001 + (i % 14)).padStart(4, "0")}` : type === "Transfer" ? `ST-${String(1001 + i).padStart(4, "0")}` : `ADJ-${String(1001 + i).padStart(4, "0")}`,
    performedBy: ["Rajesh Kumar", "Suresh Reddy", "Amit Singh", "Priya Sharma", "Venkat Rao"][i % 5],
    timestamp: new Date(Date.now() - i * 3600000 * 3).toISOString(),
    value: qty * prod.cost,
  }
})

// ---- Batches ----
export const BATCHES: Batch[] = PRODUCTS.filter(p => p.batchTracked).flatMap((p, idx) =>
  Array.from({ length: 2 }).map((_, j) => {
    const mfgDate = new Date(Date.now() - (idx * 30 + j * 15) * 86400000)
    const expiryDays = p.expiryTracked ? 365 : 730
    const expDate = new Date(mfgDate.getTime() + expiryDays * 86400000)
    const isExpired = expDate.getTime() < Date.now()
    const isExpiringSoon = !isExpired && expDate.getTime() - Date.now() < 30 * 86400000
    return {
      id: `batch-${idx}-${j}`,
      batchNumber: `BATCH-${p.sku.slice(-4)}-${j + 1}`,
      productId: p.id,
      productName: p.name,
      sku: p.sku,
      manufacturingDate: mfgDate.toISOString().split("T")[0],
      expiryDate: expDate.toISOString().split("T")[0],
      quantity: 100 + (idx * 17 + j * 23) % 500,
      warehouseId: p.warehouseIds[0],
      status: isExpired ? "Expired" : isExpiringSoon ? "Quarantine" : "Active",
    }
  })
)

// ---- Serial Numbers ----
export const SERIALS: SerialNumber[] = PRODUCTS.filter(p => p.serialTracked).flatMap((p, idx) =>
  Array.from({ length: 5 }).map((_, j) => ({
    id: `serial-${idx}-${j}`,
    serial: `SN-${p.sku.slice(-4)}-${String(j + 1).padStart(4, "0")}`,
    productId: p.id,
    productName: p.name,
    sku: p.sku,
    warrantyExpiry: new Date(Date.now() + (365 - j * 30) * 86400000).toISOString().split("T")[0],
    status: j === 0 ? "Sold" : j === 4 ? "Damaged" : "In Stock",
    warehouseId: p.warehouseIds[0],
  }))
)

// ---- BOMs ----
export const BOMS: BOM[] = [
  { id: "bom1", name: "CRM Package Assembly", productId: "p1", productName: "SupaBuyer Pro License", components: [{ name: "License Key", qty: 1, unitCost: 2000 }, { name: "Onboarding Kit", qty: 1, unitCost: 500 }, { name: "Documentation", qty: 1, unitCost: 100 }], totalCost: 2600, productionTime: 2, status: "Active" },
  { id: "bom2", name: "Workstation Setup", productId: "p4", productName: "Industrial Laptop Pro 16\"", components: [{ name: "Laptop Unit", qty: 1, unitCost: 42000 }, { name: "Power Adapter", qty: 1, unitCost: 1200 }, { name: "Carrying Case", qty: 1, unitCost: 800 }, { name: "Warranty Card", qty: 1, unitCost: 50 }], totalCost: 44050, productionTime: 1, status: "Active" },
  { id: "bom3", name: "Tool Kit Assembly", productId: "p19", productName: "Industrial Tool Kit (120pc)", components: [{ name: "Tool Box", qty: 1, unitCost: 500 }, { name: "Wrench Set", qty: 1, unitCost: 1500 }, { name: "Screwdriver Set", qty: 1, unitCost: 800 }, { name: "Pliers Set", qty: 1, unitCost: 600 }, { name: "Measuring Tape", qty: 1, unitCost: 200 }], totalCost: 3600, productionTime: 3, status: "Active" },
  { id: "bom4", name: "Safety Kit Bundle", productId: "p14", productName: "Safety Helmet (ISI Marked)", components: [{ name: "Helmet Shell", qty: 1, unitCost: 120 }, { name: "Harness", qty: 1, unitCost: 60 }, { name: "Chin Strap", qty: 1, unitCost: 25 }, { name: "Label", qty: 1, unitCost: 5 }], totalCost: 210, productionTime: 1, status: "Active" },
]

// ---- Production Orders ----
export const PRODUCTION_ORDERS: ProductionOrder[] = [
  { id: "prod1", number: "PROD-2024-0001", bomId: "bom2", productName: "Industrial Laptop Pro 16\"", qty: 50, status: "In Progress", startDate: "2024-12-15", endDate: null, warehouseId: "w2", cost: 2202500 },
  { id: "prod2", number: "PROD-2024-0002", bomId: "bom3", productName: "Industrial Tool Kit (120pc)", qty: 100, status: "Completed", startDate: "2024-12-10", endDate: "2024-12-14", warehouseId: "w1", cost: 360000 },
  { id: "prod3", number: "PROD-2024-0003", bomId: "bom4", productName: "Safety Helmet (ISI Marked)", qty: 500, status: "Planned", startDate: "2024-12-22", endDate: null, warehouseId: "w3", cost: 105000 },
  { id: "prod4", number: "PROD-2024-0004", bomId: "bom1", productName: "SupaBuyer Pro License", qty: 200, status: "Completed", startDate: "2024-12-08", endDate: "2024-12-09", warehouseId: "w2", cost: 520000 },
  { id: "prod5", number: "PROD-2024-0005", bomId: "bom2", productName: "Industrial Laptop Pro 16\"", qty: 30, status: "Cancelled", startDate: "2024-12-12", endDate: null, warehouseId: "w1", cost: 1321500 },
]

// ---- QC Inspections ----
export const QC_INSPECTIONS: QCInspection[] = [
  { id: "qc1", number: "QC-2024-0001", productName: "Industrial Laptop Pro 16\"", batchNumber: "BATCH-LAPT-1", supplier: "TechCorp Industries", qty: 50, passed: 48, failed: 2, status: "Passed", inspector: "Priya Sharma", date: "2024-12-16", checklist: [{ item: "Visual Inspection", result: "Pass" }, { item: "Power On Test", result: "Pass" }, { item: "Screen Quality", result: "Pass" }, { item: "Keyboard Test", result: "Pass" }, { item: "Battery Test", result: "Fail" }] },
  { id: "qc2", number: "QC-2024-0002", productName: "Safety Helmet (ISI Marked)", batchNumber: "BATCH-HELM-1", supplier: "SafeGuard Equipments", qty: 500, passed: 485, failed: 15, status: "Passed", inspector: "Amit Singh", date: "2024-12-15", checklist: [{ item: "ISI Mark Verification", result: "Pass" }, { item: "Shell Integrity", result: "Pass" }, { item: "Strap Strength", result: "Pass" }, { item: "Weight Check", result: "Pass" }] },
  { id: "qc3", number: "QC-2024-0003", productName: "Battery Pack (Lithium 12V)", batchNumber: "BATCH-BATT-1", supplier: "TechCorp Industries", qty: 150, passed: 132, failed: 18, status: "Quarantine", inspector: "Suresh Reddy", date: "2024-12-17", checklist: [{ item: "Voltage Test", result: "Pass" }, { item: "Capacity Test", result: "Fail" }, { item: "Temperature Test", result: "Pass" }, { item: "Safety Circuit", result: "Pass" }] },
  { id: "qc4", number: "QC-2024-0004", productName: "Wireless Barcode Scanner", batchNumber: "BATCH-SCAN-1", supplier: "TechCorp Industries", qty: 100, passed: 0, failed: 0, status: "Pending", inspector: "—", date: "2024-12-18", checklist: [{ item: "Visual Inspection", result: "N/A" }, { item: "Connectivity Test", result: "N/A" }, { item: "Scan Accuracy", result: "N/A" }] },
  { id: "qc5", number: "QC-2024-0005", productName: "Power Drill (Cordless 18V)", batchNumber: "BATCH-DRIL-1", supplier: "ToolMaster Inc", qty: 80, passed: 75, failed: 5, status: "Passed", inspector: "Venkat Rao", date: "2024-12-14", checklist: [{ item: "Motor Test", result: "Pass" }, { item: "Battery Test", result: "Pass" }, { item: "Chuck Test", result: "Pass" }, { item: "Torque Test", result: "Pass" }] },
  { id: "qc6", number: "QC-2024-0006", productName: "RFID Reader (Long Range)", batchNumber: "BATCH-RFID-1", supplier: "TechCorp Industries", qty: 30, passed: 22, failed: 8, status: "Failed", inspector: "Priya Sharma", date: "2024-12-13", checklist: [{ item: "Range Test", result: "Fail" }, { item: "Accuracy Test", result: "Pass" }, { item: "Connectivity", result: "Pass" }, { item: "Firmware Check", result: "Fail" }] },
]

// ---- Stock Adjustments ----
export const STOCK_ADJUSTMENTS: StockAdjustment[] = [
  { id: "adj1", number: "ADJ-2024-0001", productName: "Corrugated Box (Large)", warehouse: "Mumbai Central Warehouse", type: "Shrinkage", oldQty: 5200, newQty: 5180, diff: -20, reason: "Physical count discrepancy", status: "Approved", date: "2024-12-15", approvedBy: "Rajesh Kumar" },
  { id: "adj2", number: "ADJ-2024-0002", productName: "Safety Gloves (Industrial)", warehouse: "Bengaluru Tech Warehouse", type: "Damage", oldQty: 1150, newQty: 1120, diff: -30, reason: "Water damage during transit", status: "Approved", date: "2024-12-14", approvedBy: "Suresh Reddy" },
  { id: "adj3", number: "ADJ-2024-0003", productName: "A4 Paper Ream (500 sheets)", warehouse: "Delhi NCR Distribution Center", type: "Opening Stock", oldQty: 0, newQty: 2000, diff: 2000, reason: "Initial stock setup", status: "Approved", date: "2024-12-10", approvedBy: "Amit Singh" },
  { id: "adj4", number: "ADJ-2024-0004", productName: "Industrial Lubricant (5L)", warehouse: "Cold Storage Facility", type: "Loss", oldQty: 320, newQty: 305, diff: -15, reason: "Container leakage", status: "Pending", date: "2024-12-17", approvedBy: null },
  { id: "adj5", number: "ADJ-2024-0005", productName: "Steel Rod (TMT 12mm)", warehouse: "Hyderabad Regional Hub", type: "Quantity", oldQty: 8500, newQty: 8520, diff: 20, reason: "Recount correction", status: "Approved", date: "2024-12-12", approvedBy: "Venkat Rao" },
  { id: "adj6", number: "ADJ-2024-0006", productName: "Printer Ink Cartridge (Black)", warehouse: "Mumbai Central Warehouse", type: "Damage", oldQty: 220, newQty: 205, diff: -15, reason: "Expired stock disposal", status: "Rejected", date: "2024-12-11", approvedBy: null },
]

// ---- AI Insights ----
export function getInventoryAIInsights() {
  return [
    { type: "reorder", icon: "AlertTriangle", tone: "warning", title: "8 Products Need Reorder", desc: "Steel Rod, Aluminum Sheet, and 6 other products are below safety stock. Auto-PO recommended for ₹4.2L.", action: "Generate purchase orders" },
    { type: "deadstock", icon: "XCircle", tone: "danger", title: "₹12.5L Dead Stock Detected", desc: "14 products have zero movement in 90+ days. Consider clearance sale or write-off.", action: "View dead stock report" },
    { type: "slow", icon: "Clock", tone: "warning", title: "22 Slow-Moving Products", desc: "₹8.7L tied up in slow-moving inventory. Average days-to-sell: 145 days.", action: "View slow movers" },
    { type: "purchase", icon: "TrendingUp", tone: "success", title: "AI Purchase Recommendation", desc: "Order 500 units of Industrial Laptop from TechCorp — 15% bulk discount saves ₹3.2L.", action: "Review recommendation" },
    { type: "supplier", icon: "Users", tone: "info", title: "Supplier Performance Alert", desc: "Global Imports Co on-time rate dropped to 75%. Consider alternative suppliers for electronics.", action: "Compare suppliers" },
    { type: "price", icon: "DollarSign", tone: "brand", title: "Price Optimization Opportunity", desc: "Increasing Safety Helmet price by 8% could add ₹1.8L revenue with <2% demand drop.", action: "View pricing analysis" },
    { type: "warehouse", icon: "Building2", tone: "info", title: "Warehouse Optimization", desc: "Mumbai warehouse at 77% capacity. Transfer fast-moving items to Chennai (80% free).", action: "View warehouse map" },
    { type: "fraud", icon: "ShieldAlert", tone: "danger", title: "Potential Fraud Detected", desc: "Unusual pattern: 3 stock adjustments >5% at Delhi warehouse in 24hrs. Requires review.", action: "Investigate anomaly" },
    { type: "demand", icon: "Brain", tone: "brand", title: "Demand Forecast Updated", desc: "Q1 2025 demand for Electronics expected to rise 23%. Pre-order components now.", action: "View forecast" },
  ]
}

// ---- Executive KPIs ----
export function getInventoryKPIs() {
  const totalStock = PRODUCTS.reduce((s, p) => s + p.totalStock, 0)
  const inventoryValue = PRODUCTS.reduce((s, p) => s + p.totalStock * p.cost, 0)
  const inventoryCost = PRODUCTS.reduce((s, p) => s + p.totalStock * p.cost, 0)
  const inventoryProfit = PRODUCTS.reduce((s, p) => s + (p.price - p.cost) * p.totalStock, 0)
  const reservedStock = PRODUCTS.reduce((s, p) => s + p.reservedStock, 0)
  const inTransit = PRODUCTS.reduce((s, p) => s + p.inTransit, 0)
  const damaged = PRODUCTS.reduce((s, p) => s + p.damaged, 0)
  const expired = BATCHES.filter(b => b.status === "Expired").reduce((s, b) => s + b.quantity, 0)
  const lowStock = PRODUCTS.filter(p => p.totalStock <= p.reorderLevel).length
  const outOfStock = PRODUCTS.filter(p => p.totalStock === 0).length
  const negativeInventory = PRODUCTS.filter(p => p.totalStock < 0).length
  const pendingPOs = PURCHASE_ORDERS.filter(po => po.status === "Pending Approval" || po.status === "Sent").length
  const totalWarehouses = WAREHOUSES.length
  const warehouseCapacity = WAREHOUSES.reduce((s, w) => s + w.capacity, 0)
  const warehouseUtilized = WAREHOUSES.reduce((s, w) => s + w.utilized, 0)
  const warehouseUtilization = Math.round((warehouseUtilized / warehouseCapacity) * 100)
  const inventoryAccuracy = 96.8
  const inventoryTurnover = 4.2
  const dio = 87 // days inventory outstanding
  const avgHoldingCost = Math.round(inventoryValue * 0.22 / 12)
  const totalProducts = PRODUCTS.length
  const activeProducts = PRODUCTS.filter(p => p.status === "Active").length
  const fastMoving = PRODUCTS.filter(p => p.fsnClass === "F").length
  const slowMoving = PRODUCTS.filter(p => p.fsnClass === "S").length
  const deadStock = PRODUCTS.filter(p => p.fsnClass === "N").length
  const avgSupplierRating = (SUPPLIERS.reduce((s, sup) => s + sup.rating, 0) / SUPPLIERS.length).toFixed(1)
  const forecastAccuracy = 91.5

  return {
    totalStock, inventoryValue, inventoryCost, inventoryProfit, reservedStock, inTransit, damaged, expired,
    lowStock, outOfStock, negativeInventory, pendingPOs, totalWarehouses, warehouseUtilization,
    inventoryAccuracy, inventoryTurnover, dio, avgHoldingCost, totalProducts, activeProducts,
    fastMoving, slowMoving, deadStock, avgSupplierRating, forecastAccuracy,
    todaysOrders: 24, todaysDeliveries: 18, todaysPurchases: 12,
    pendingSOs: 8, avgPurchaseCost: Math.round(inventoryCost / totalProducts), avgSellingPrice: Math.round(PRODUCTS.reduce((s, p) => s + p.price, 0) / totalProducts),
  }
}

// ---- Chart data ----
export function getInventoryCharts() {
  // Inventory value trend (12 months)
  const valueTrend = [
    { month: "Jan", value: 42000000, cost: 28000000 },
    { month: "Feb", value: 44500000, cost: 29800000 },
    { month: "Mar", value: 46800000, cost: 31200000 },
    { month: "Apr", value: 45200000, cost: 30500000 },
    { month: "May", value: 48500000, cost: 32500000 },
    { month: "Jun", value: 51200000, cost: 34400000 },
    { month: "Jul", value: 53800000, cost: 36100000 },
    { month: "Aug", value: 52400000, cost: 35200000 },
    { month: "Sep", value: 55600000, cost: 37400000 },
    { month: "Oct", value: 58200000, cost: 39100000 },
    { month: "Nov", value: 60500000, cost: 40700000 },
    { month: "Dec", value: 62800000, cost: 42300000 },
  ]
  // Category distribution
  const categoryDist = CATEGORIES.map(c => ({ name: c.name, value: PRODUCTS.filter(p => p.category === c.name).length, color: c.color }))
  // Warehouse utilization
  const warehouseUtil = WAREHOUSES.map(w => ({ name: w.code, utilized: Math.round((w.utilized / w.capacity) * 100), capacity: w.capacity }))
  // Stock movement (last 7 days)
  const movementTrend = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day, i) => ({
    day, inbound: 320 + i * 45, outbound: 280 + i * 38, transfer: 40 + i * 12,
  }))
  // ABC analysis
  const abcAnalysis = [
    { class: "A", count: PRODUCTS.filter(p => p.abcClass === "A").length, value: PRODUCTS.filter(p => p.abcClass === "A").reduce((s, p) => s + p.totalStock * p.cost, 0) },
    { class: "B", count: PRODUCTS.filter(p => p.abcClass === "B").length, value: PRODUCTS.filter(p => p.abcClass === "B").reduce((s, p) => s + p.totalStock * p.cost, 0) },
    { class: "C", count: PRODUCTS.filter(p => p.abcClass === "C").length, value: PRODUCTS.filter(p => p.abcClass === "C").reduce((s, p) => s + p.totalStock * p.cost, 0) },
  ]
  // FSN analysis
  const fsnAnalysis = [
    { class: "F (Fast)", count: PRODUCTS.filter(p => p.fsnClass === "F").length, color: "oklch(0.62 0.15 162)" },
    { class: "S (Slow)", count: PRODUCTS.filter(p => p.fsnClass === "S").length, color: "oklch(0.75 0.16 80)" },
    { class: "N (Non-moving)", count: PRODUCTS.filter(p => p.fsnClass === "N").length, color: "oklch(0.65 0.2 30)" },
  ]
  // Inventory aging
  const aging = [
    { range: "0-30 days", count: 45, value: 18500000 },
    { range: "31-60 days", count: 28, value: 12400000 },
    { range: "61-90 days", count: 18, value: 8200000 },
    { range: "90+ days", count: 14, value: 12500000 },
  ]
  // Supplier performance
  const supplierPerf = SUPPLIERS.filter(s => s.status === "Active").map(s => ({ name: s.name.split(" ")[0], onTime: s.onTimeRate, quality: s.qualityRate, rating: s.rating }))
  // Purchase trend (6 months)
  const purchaseTrend = [
    { month: "Jul", count: 28, value: 4200000 },
    { month: "Aug", count: 32, value: 5100000 },
    { month: "Sep", count: 35, value: 5800000 },
    { month: "Oct", count: 30, value: 4900000 },
    { month: "Nov", count: 38, value: 6200000 },
    { month: "Dec", count: 42, value: 7100000 },
  ]
  return { valueTrend, categoryDist, warehouseUtil, movementTrend, abcAnalysis, fsnAnalysis, aging, supplierPerf, purchaseTrend }
}
