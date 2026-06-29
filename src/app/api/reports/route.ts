import { NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/reports?range=30|90|365
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const range = searchParams.get("range") || "365";

  const [leads, customers, opportunities, campaigns, products, orders, tickets] =
    await Promise.all([
      db.lead.findMany(),
      db.customer.findMany(),
      db.opportunity.findMany(),
      db.campaign.findMany(),
      db.product.findMany(),
      db.salesOrder.findMany(),
      db.ticket.findMany(),
    ]);

  const now = new Date();

  // -------- Revenue by month (12 months) --------
  const revenueByMonth: { label: string; revenue: number; target: number; deals: number }[] = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthWon = opportunities.filter((o) => {
      if (o.stage !== "Closed Won" || !o.wonAt) return false;
      const wd = new Date(o.wonAt);
      return wd.getMonth() === d.getMonth() && wd.getFullYear() === d.getFullYear();
    });
    revenueByMonth.push({
      label: d.toLocaleString("en-US", { month: "short", year: "2-digit" }),
      revenue: monthWon.reduce((s, o) => s + o.value, 0),
      target: 35000000 + Math.round(Math.random() * 5000000),
      deals: monthWon.length,
    });
  }

  // -------- Sales by rep --------
  const owners = [
    { id: "u1", name: "Sarah Chen", role: "Sales Director" },
    { id: "u2", name: "Marcus Reed", role: "Account Executive" },
    { id: "u3", name: "Priya Patel", role: "Sales Manager" },
    { id: "u4", name: "Diego Torres", role: "SDR Lead" },
    { id: "u5", name: "Aiko Tanaka", role: "Account Manager" },
  ];
  const salesByRep = owners.map((o) => {
    const ownerOpps = opportunities.filter((op) => op.ownerId === o.id);
    const won = ownerOpps.filter((op) => op.stage === "Closed Won");
    const lost = ownerOpps.filter((op) => op.stage === "Closed Lost");
    return {
      id: o.id,
      name: o.name,
      role: o.role,
      deals: ownerOpps.length,
      wonDeals: won.length,
      lostDeals: lost.length,
      pipeline: ownerOpps.filter((op) => !op.stage.startsWith("Closed")).reduce((s, op) => s + op.value, 0),
      revenue: won.reduce((s, op) => s + op.value, 0),
      quota: 500000,
      winRate: ownerOpps.length > 0 ? Math.round((won.length / ownerOpps.length) * 100) : 0,
    };
  });

  // -------- Lead conversion --------
  const stages = ["New", "Contacted", "Qualified", "Proposal", "Negotiation", "Won", "Lost"];
  const leadConversion = stages.map((stage) => ({
    stage,
    count: leads.filter((l) => l.status === stage).length,
  }));
  const totalLeads = leads.length;
  const wonLeads = leads.filter((l) => l.status === "Won").length;
  const lostLeads = leads.filter((l) => l.status === "Lost").length;
  const conversionSummary = {
    total: totalLeads,
    won: wonLeads,
    lost: lostLeads,
    open: totalLeads - wonLeads - lostLeads,
    conversionRate: totalLeads > 0 ? Number(((wonLeads / totalLeads) * 100).toFixed(1)) : 0,
  };

  // -------- Customer growth --------
  const customerGrowth: { label: string; new: number; total: number; churned: number }[] = [];
  let cumulative = Math.max(0, customers.length - 12);
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const next = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
    const newC = customers.filter((c) => {
      const cd = new Date(c.createdAt);
      return cd >= d && cd < next;
    }).length;
    const churned = customers.filter(
      (c) => c.status === "Churned" && c.updatedAt >= d && c.updatedAt < next
    ).length;
    cumulative += newC - churned;
    customerGrowth.push({
      label: d.toLocaleString("en-US", { month: "short", year: "2-digit" }),
      new: newC,
      total: cumulative,
      churned,
    });
  }

  // -------- Product sales --------
  const productSales = products.slice(0, 10).map((p) => {
    const sold = Math.floor(15 + Math.random() * 220);
    return {
      id: p.id,
      name: p.name,
      sku: p.sku,
      category: p.category,
      price: p.price,
      unitsSold: sold,
      revenue: sold * p.price,
      stock: p.stock,
    };
  });
  productSales.sort((a, b) => b.revenue - a.revenue);

  // -------- Marketing ROI --------
  const marketingROI = campaigns.map((c) => ({
    id: c.id,
    name: c.name,
    type: c.type,
    status: c.status,
    budget: c.budget,
    spent: c.spent,
    revenue: c.revenue,
    roi: c.spent > 0 ? Math.round(((c.revenue - c.spent) / c.spent) * 100) : 0,
    leads: c.leads,
    conversions: c.conversions,
    ctr: c.impressions > 0 ? Number(((c.clicks / c.impressions) * 100).toFixed(1)) : 0,
    cac: c.conversions > 0 ? Math.round(c.spent / c.conversions) : 0,
  }));
  marketingROI.sort((a, b) => b.roi - a.roi);

  // -------- Recent reports (mock list) --------
  const recentReports = [
    { id: "r1", name: "Q3 Revenue Report", type: "Revenue Report", generatedBy: "Sarah Chen", date: new Date(now.getTime() - 86400000 * 2).toISOString(), format: "PDF", status: "Ready" },
    { id: "r2", name: "Sales Performance — October", type: "Sales Performance", generatedBy: "Marcus Reed", date: new Date(now.getTime() - 86400000 * 5).toISOString(), format: "Excel", status: "Ready" },
    { id: "r3", name: "Lead Conversion Analysis", type: "Lead Conversion", generatedBy: "Priya Patel", date: new Date(now.getTime() - 86400000 * 7).toISOString(), format: "PDF", status: "Ready" },
    { id: "r4", name: "Customer Growth Q3", type: "Customer Growth", generatedBy: "Aiko Tanaka", date: new Date(now.getTime() - 86400000 * 10).toISOString(), format: "CSV", status: "Ready" },
    { id: "r5", name: "Product Sales — Electronics", type: "Product Sales", generatedBy: "Diego Torres", date: new Date(now.getTime() - 86400000 * 14).toISOString(), format: "Excel", status: "Ready" },
    { id: "r6", name: "Marketing ROI — Email Channel", type: "Marketing ROI", generatedBy: "Sarah Chen", date: new Date(now.getTime() - 86400000 * 18).toISOString(), format: "PDF", status: "Ready" },
    { id: "r7", name: "Forecast Report Q4", type: "Forecast Report", generatedBy: "Marcus Reed", date: new Date(now.getTime() - 86400000 * 21).toISOString(), format: "PDF", status: "Ready" },
    { id: "r8", name: "Team Performance — September", type: "Team Performance", generatedBy: "Priya Patel", date: new Date(now.getTime() - 86400000 * 28).toISOString(), format: "Excel", status: "Ready" },
    { id: "r9", name: "Q3 Pipeline Health", type: "Forecast Report", generatedBy: "System", date: new Date(now.getTime() - 86400000 * 30).toISOString(), format: "CSV", status: "Archived" },
  ];

  // -------- Report templates --------
  const templates = [
    { id: "t1", name: "Revenue Report", description: "Monthly revenue breakdown with targets vs actuals", icon: "DollarSign", lastGenerated: new Date(now.getTime() - 86400000 * 2).toISOString() },
    { id: "t2", name: "Sales Performance", description: "Individual rep performance, deals closed, win rates", icon: "Trophy", lastGenerated: new Date(now.getTime() - 86400000 * 5).toISOString() },
    { id: "t3", name: "Lead Conversion", description: "Funnel conversion rates by source and stage", icon: "Filter", lastGenerated: new Date(now.getTime() - 86400000 * 7).toISOString() },
    { id: "t4", name: "Customer Growth", description: "New vs churned customers and net growth", icon: "TrendingUp", lastGenerated: new Date(now.getTime() - 86400000 * 10).toISOString() },
    { id: "t5", name: "Product Sales", description: "Top products by revenue, units, and category", icon: "Package", lastGenerated: new Date(now.getTime() - 86400000 * 14).toISOString() },
    { id: "t6", name: "Marketing ROI", description: "Campaign spend, revenue, ROI, CAC, and CTR", icon: "Megaphone", lastGenerated: new Date(now.getTime() - 86400000 * 18).toISOString() },
    { id: "t7", name: "Forecast Report", description: "Pipeline forecast and weighted revenue projection", icon: "LineChart", lastGenerated: new Date(now.getTime() - 86400000 * 21).toISOString() },
    { id: "t8", name: "Team Performance", description: "Team attainment, leaderboard, and quota tracking", icon: "Users", lastGenerated: new Date(now.getTime() - 86400000 * 28).toISOString() },
  ];

  return NextResponse.json({
    range,
    revenueByMonth,
    salesByRep,
    leadConversion,
    conversionSummary,
    customerGrowth,
    productSales,
    marketingROI,
    recentReports,
    templates,
    stats: {
      reportsGenerated: recentReports.length + 142,
      scheduled: 8,
      shared: 23,
    },
  });
}
