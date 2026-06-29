// SupaBuyer CRM — Navigation configuration
import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  Users,
  UserCircle,
  Building2,
  Target,
  FileText,
  ShoppingCart,
  Package,
  ListTodo,
  CalendarDays,
  Activity,
  Megaphone,
  LifeBuoy,
  BarChart3,
  Settings,
  Sparkles,
  Bell,
  ScrollText,
  FolderOpen,
  Mail,
  Workflow,
  Boxes,
  HeartHandshake,
} from "lucide-react";

export type RouteId =
  | "dashboard"
  | "leads"
  | "customers"
  | "contacts"
  | "companies"
  | "opportunities"
  | "quotations"
  | "orders"
  | "products"
  | "inventory"
  | "tasks"
  | "calendar"
  | "activities"
  | "email"
  | "marketing"
  | "support"
  | "customer-success"
  | "documents"
  | "reports"
  | "analytics"
  | "automation"
  | "ai-assistant"
  | "notifications"
  | "users"
  | "audit"
  | "settings";

export interface NavItem {
  id: RouteId;
  label: string;
  icon: LucideIcon;
  badge?: string;
  description: string;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    label: "Overview",
    items: [
      { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, description: "Executive overview & KPIs" },
      { id: "analytics", label: "Analytics", icon: BarChart3, description: "Deep-dive analytics & forecasting" },
      { id: "ai-assistant", label: "AI Assistant", icon: Sparkles, description: "AI-powered insights & chat", badge: "AI" },
    ],
  },
  {
    label: "Sales",
    items: [
      { id: "leads", label: "Leads", icon: Users, description: "Lead management & scoring" },
      { id: "opportunities", label: "Pipeline", icon: Target, description: "Sales pipeline & deals" },
      { id: "customers", label: "Customers", icon: UserCircle, description: "Customer accounts & health" },
      { id: "contacts", label: "Contacts", icon: Users, description: "Contact directory" },
      { id: "companies", label: "Companies", icon: Building2, description: "Company database" },
      { id: "quotations", label: "Quotations", icon: FileText, description: "Quotes & proposals" },
      { id: "orders", label: "Sales Orders", icon: ShoppingCart, description: "Order management" },
      { id: "products", label: "Products", icon: Package, description: "Products & price list" },
      { id: "inventory", label: "Inventory", icon: Boxes, description: "Enterprise inventory ERP", badge: "ERP" },
    ],
  },
  {
    label: "Productivity",
    items: [
      { id: "tasks", label: "Tasks", icon: ListTodo, description: "Tasks & to-dos" },
      { id: "calendar", label: "Calendar", icon: CalendarDays, description: "Meetings & events" },
      { id: "activities", label: "Activities", icon: Activity, description: "Calls, emails & timeline" },
      { id: "email", label: "Email", icon: Mail, description: "Email integration" },
      { id: "documents", label: "Documents", icon: FolderOpen, description: "File & document manager" },
    ],
  },
  {
    label: "Marketing & Support",
    items: [
      { id: "marketing", label: "Campaigns", icon: Megaphone, description: "Marketing campaigns" },
      { id: "support", label: "Support", icon: LifeBuoy, description: "Tickets & helpdesk" },
      { id: "customer-success", label: "Customer Success", icon: HeartHandshake, description: "Onboarding, renewals & adoption" },
      { id: "automation", label: "Automation", icon: Workflow, description: "Workflows & rules" },
    ],
  },
  {
    label: "Insights & Admin",
    items: [
      { id: "reports", label: "Reports", icon: BarChart3, description: "Custom reports & exports" },
      { id: "notifications", label: "Notifications", icon: Bell, description: "Alerts & inbox" },
      { id: "users", label: "Team & Roles", icon: Users, description: "User management & RBAC" },
      { id: "audit", label: "Audit Logs", icon: ScrollText, description: "Security & activity logs" },
      { id: "settings", label: "Settings", icon: Settings, description: "Workspace settings" },
    ],
  },
];

export const ALL_NAV_ITEMS: NavItem[] = NAV_GROUPS.flatMap((g) => g.items);

export function getNavItem(id: RouteId): NavItem | undefined {
  return ALL_NAV_ITEMS.find((i) => i.id === id);
}
