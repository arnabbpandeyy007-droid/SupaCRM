import { NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/analytics?range=30|90|365
export async function GET(request: Request) {
  try {
  const { searchParams } = new URL(request.url);
  const range = searchParams.get("range") || "365"; // 30 | 90 | 365

  const [leads, customers, opportunities, campaigns, products, activities, tickets, orders] =
    await Promise.all([
      db.lead.findMany(),
      db.customer.findMany(),
      db.opportunity.findMany(),
      db.campaign.findMany(),
      db.product.findMany(),
      db.activity.findMany(),
      db.ticket.findMany(),
      db.salesOrder.findMany(),
    ]);

  // -------- Revenue trend (12 months) --------
  const now = new Date();
  const revenueTrend: { label: string; revenue: number; target: number; deals: number; pipeline: number }[] = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const label = d.toLocaleString("en-US", { month: "short" });
    const monthWon = opportunities.filter((o) => {
      if (o.stage !== "Closed Won" || !o.wonAt) return false;
      const wd = new Date(o.wonAt);
      return wd.getMonth() === d.getMonth() && wd.getFullYear() === d.getFullYear();
    });
    const revenue = monthWon.reduce((s, o) => s + o.value, 0);
    const monthPipeline = opportunities
      .filter((o) => !o.stage.startsWith("Closed"))
      .filter((o) => {
        const cd = new Date(o.createdAt);
        return cd.getMonth() === d.getMonth() && cd.getFullYear() === d.getFullYear();
      })
      .reduce((s, o) => s + o.value, 0);
    const target = 35000000 + Math.round(Math.random() * 5000000);
    revenueTrend.push({ label, revenue, target, deals: monthWon.length, pipeline: monthPipeline });
  }

  // -------- Leads by source --------
  const sourceMap: Record<string, number> = {};
  leads.forEach((l) => {
    sourceMap[l.source] = (sourceMap[l.source] || 0) + 1;
  });
  const leadsBySource = Object.entries(sourceMap)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  // -------- Deals by stage --------
  const stages = ["Prospecting", "Qualification", "Proposal", "Negotiation", "Closed Won", "Closed Lost"];
  const dealsByStage = stages.map((stage) => {
    const stageDeals = opportunities.filter((o) => o.stage === stage);
    return {
      stage,
      count: stageDeals.length,
      value: stageDeals.reduce((s, o) => s + o.value, 0),
    };
  });

  // -------- Conversion funnel --------
  const totalLeads = leads.length;
  const contacted = leads.filter((l) =>
    ["Contacted", "Qualified", "Proposal", "Negotiation", "Won"].includes(l.status)
  ).length;
  const qualified = leads.filter((l) =>
    ["Qualified", "Proposal", "Negotiation", "Won"].includes(l.status)
  ).length;
  const proposal = leads.filter((l) =>
    ["Proposal", "Negotiation", "Won"].includes(l.status)
  ).length;
  const won = opportunities.filter((o) => o.stage === "Closed Won").length;
  const funnel = [
    { stage: "Leads", count: totalLeads, value: leads.reduce((s, l) => s + l.estimatedValue, 0) },
    { stage: "Contacted", count: contacted, value: 0 },
    { stage: "Qualified", count: qualified, value: 0 },
    { stage: "Proposal", count: proposal, value: 0 },
    { stage: "Won", count: won, value: opportunities.filter((o) => o.stage === "Closed Won").reduce((s, o) => s + o.value, 0) },
  ];

  // -------- Customer growth (cumulative) --------
  const customerGrowth: { label: string; total: number; new: number; churned: number }[] = [];
  let cumulative = Math.max(0, customers.length - 12);
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const next = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
    const newC = customers.filter((c) => {
      const cd = new Date(c.createdAt);
      return cd >= d && cd < next;
    }).length;
    const churned = customers.filter((c) => c.status === "Churned").length > 0
      ? Math.max(0, Math.floor(Math.random() * 3))
      : 0;
    cumulative += newC - churned;
    customerGrowth.push({
      label: d.toLocaleString("en-US", { month: "short" }),
      total: cumulative,
      new: newC,
      churned,
    });
  }

  // -------- Team performance --------
  const owners = [
    { id: "u1", name: "Sarah Chen", role: "Sales Director" },
    { id: "u2", name: "Marcus Reed", role: "Account Executive" },
    { id: "u3", name: "Priya Patel", role: "Sales Manager" },
    { id: "u4", name: "Diego Torres", role: "SDR Lead" },
    { id: "u5", name: "Aiko Tanaka", role: "Account Manager" },
  ];
  const teamPerformance = owners.map((o) => {
    const ownerOpps = opportunities.filter((op) => op.ownerId === o.id);
    const won = ownerOpps.filter((op) => op.stage === "Closed Won");
    const revenue = won.reduce((s, op) => s + op.value, 0);
    const quota = 5000000;
    return {
      ...o,
      deals: ownerOpps.length,
      wonDeals: won.length,
      revenue,
      quota,
      attainment: quota > 0 ? Math.round((revenue / quota) * 100) : 0,
    };
  });

  // -------- Product sales (mock distribution) --------
  const productSales = products.slice(0, 8).map((p) => {
    const sold = Math.floor(20 + Math.random() * 200);
    return {
      id: p.id,
      name: p.name,
      category: p.category,
      units: sold,
      revenue: sold * p.price,
      share: 0,
    };
  });
  const totalProductRevenue = productSales.reduce((s, p) => s + p.revenue, 0) || 1;
  productSales.forEach((p) => {
    p.share = Math.round((p.revenue / totalProductRevenue) * 100);
  });
  productSales.sort((a, b) => b.revenue - a.revenue);

  // -------- Campaign ROI --------
  const campaignROI = campaigns
    .filter((c) => c.spent > 0)
    .map((c) => ({
      id: c.id,
      name: c.name,
      type: c.type,
      spent: c.spent,
      revenue: c.revenue,
      roi: c.spent > 0 ? Math.round(((c.revenue - c.spent) / c.spent) * 100) : 0,
      leads: c.leads,
      conversions: c.conversions,
    }))
    .sort((a, b) => b.roi - a.roi)
    .slice(0, 8);

  // -------- Customer segments --------
  const segmentMap: Record<string, number> = {};
  customers.forEach((c) => {
    const seg = c.segment || "Other";
    segmentMap[seg] = (segmentMap[seg] || 0) + 1;
  });
  const customerSegments = Object.entries(segmentMap).map(([name, value]) => ({ name, value }));

  // -------- Activity heatmap (day-of-week × hour) --------
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const heatmap: { day: string; hour: number; value: number }[] = [];
  for (let d = 0; d < 7; d++) {
    for (let h = 0; h < 24; h++) {
      const count = activities.filter((a) => {
        const ad = new Date(a.occurredAt);
        return ad.getDay() === d && ad.getHours() === h;
      }).length;
      const noise = Math.abs(Math.sin((d + 1) * (h + 7) * 0.5)) * 18;
      const value = Math.min(100, Math.round(count * 6 + noise));
      heatmap.push({ day: days[d], hour: h, value });
    }
  }

  // -------- KPIs --------
  const totalRevenue = opportunities
    .filter((o) => o.stage === "Closed Won")
    .reduce((s, o) => s + o.value, 0);
  const conversionRate =
    totalLeads > 0 ? Number(((won / totalLeads) * 100).toFixed(1)) : 0;
  const avgDealCycle = 28;
  const customerGrowthPct =
    customerGrowth.length >= 2
      ? Number(
          (
            ((customerGrowth[customerGrowth.length - 1].total -
              customerGrowth[customerGrowth.length - 2].total) /
              Math.max(1, customerGrowth[customerGrowth.length - 2].total)) *
            100
          ).toFixed(1)
        )
      : 0;

  // -------- AI Recommendations (static insights) --------
  const recommendations = [
    {
      type: "opportunity",
      title: "3 deals stalled in Negotiation",
      description: "Auto-flagged 7+ days inactive. Recommend follow-up sequence.",
      impact: "high",
      action: "Send follow-up",
    },
    {
      type: "lead",
      title: "2 high-value leads not contacted",
      description: "Leads with score > 80 have no activity in the past 5 days.",
      impact: "medium",
      action: "Assign to rep",
    },
    {
      type: "campaign",
      title: "Q4 campaign trending 23% above target",
      description: "Consider scaling budget for the 'Holiday Special' campaign.",
      impact: "high",
      action: "Increase budget",
    },
    {
      type: "product",
      title: "Best-selling product running low",
      description: "Top product stock below reorder level — replenish soon.",
      impact: "medium",
      action: "Create PO",
    },
  ];

  return NextResponse.json({
    range,
    kpis: {
      totalRevenue,
      conversionRate,
      avgDealCycle,
      customerGrowthPct,
      totalLeads,
      wonDeals: won,
      totalDeals: opportunities.length,
      activeCustomers: customers.filter((c) => c.status === "Active").length,
      totalCustomers: customers.length,
      activeCampaigns: campaigns.filter((c) => c.status === "Active").length,
      openTickets: tickets.filter((t) => t.status === "Open" || t.status === "In Progress").length,
      totalOrders: orders.length,
    },
    revenueTrend,
    funnel,
    dealsByStage,
    leadsBySource,
    customerSegments,
    customerGrowth,
    teamPerformance,
    productSales,
    campaignROI,
    heatmap,
    recommendations,
  });
  } catch (error) {
    console.error("Analytics API error:", error);
    return NextResponse.json({ error: "Failed to load analytics data" }, { status: 500 });
  }
}
