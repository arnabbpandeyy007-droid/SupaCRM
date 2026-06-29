import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
  const [
    leads,
    customers,
    opportunities,
    tasks,
    activities,
    tickets,
    campaigns,
    quotations,
    orders,
    products,
  ] = await Promise.all([
    db.lead.findMany(),
    db.customer.findMany(),
    db.opportunity.findMany(),
    db.task.findMany(),
    db.activity.findMany({ orderBy: { occurredAt: "desc" }, take: 12 }),
    db.ticket.findMany(),
    db.campaign.findMany(),
    db.quotation.findMany(),
    db.salesOrder.findMany(),
    db.product.findMany(),
  ]);

  const totalRevenue = opportunities
    .filter((o) => o.stage === "Closed Won")
    .reduce((s, o) => s + o.value, 0);
  const pipelineValue = opportunities
    .filter((o) => !o.stage.startsWith("Closed"))
    .reduce((s, o) => s + o.value, 0);
  const wonDeals = opportunities.filter((o) => o.stage === "Closed Won").length;
  const totalDeals = opportunities.length;
  const winRate = totalDeals > 0 ? Math.round((wonDeals / totalDeals) * 100) : 0;
  const newLeads = leads.filter((l) => l.status === "New").length;
  const qualifiedLeads = leads.filter((l) => l.status === "Qualified").length;
  const activeCustomers = customers.filter((c) => c.status === "Active").length;
  const openTickets = tickets.filter((t) => t.status === "Open" || t.status === "In Progress").length;
  const openTasks = tasks.filter((t) => t.status === "Open" || t.status === "In Progress").length;
  const avgLeadScore = leads.length > 0 ? Math.round(leads.reduce((s, l) => s + l.score, 0) / leads.length) : 0;

  const months: { label: string; revenue: number; target: number; deals: number }[] = [];
  const now = new Date();
  for (let i = 7; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const label = d.toLocaleString("en-US", { month: "short" });
    const monthWon = opportunities.filter((o) => {
      if (o.stage !== "Closed Won" || !o.wonAt) return false;
      const wd = new Date(o.wonAt);
      return wd.getMonth() === d.getMonth() && wd.getFullYear() === d.getFullYear();
    });
    const revenue = monthWon.reduce((s, o) => s + o.value, 0);
    const target = 35000000 + Math.round(Math.random() * 5000000);
    months.push({ label, revenue, target, deals: monthWon.length });
  }

  const funnel = [
    { stage: "Leads", count: leads.length, value: leads.reduce((s, l) => s + l.estimatedValue, 0) },
    { stage: "Contacted", count: leads.filter((l) => l.status === "Contacted").length, value: 0 },
    { stage: "Qualified", count: qualifiedLeads, value: 0 },
    { stage: "Proposal", count: leads.filter((l) => l.status === "Proposal").length, value: 0 },
    { stage: "Won", count: wonDeals, value: totalRevenue },
  ];

  const stages = ["Prospecting", "Qualification", "Proposal", "Negotiation", "Closed Won", "Closed Lost"];
  const pipelineByStage = stages.map((stage) => {
    const stageDeals = opportunities.filter((o) => o.stage === stage);
    return { stage, count: stageDeals.length, value: stageDeals.reduce((s, o) => s + o.value, 0) };
  });

  const sourceMap: Record<string, number> = {};
  leads.forEach((l) => { sourceMap[l.source] = (sourceMap[l.source] || 0) + 1; });
  const leadsBySource = Object.entries(sourceMap).map(([name, value]) => ({ name, value }));

  const segmentMap: Record<string, number> = {};
  customers.forEach((c) => { const seg = c.segment || "Other"; segmentMap[seg] = (segmentMap[seg] || 0) + 1; });
  const customersBySegment = Object.entries(segmentMap).map(([name, value]) => ({ name, value }));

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
    return { ...o, deals: ownerOpps.length, wonDeals: won.length, revenue, quota, attainment: quota > 0 ? Math.round((revenue / quota) * 100) : 0 };
  });

  const monthlyTarget = 40000000;
  const monthRevenue = months[months.length - 1].revenue;
  const monthlyAttainment = Math.round((monthRevenue / monthlyTarget) * 100);

  const upcomingTasks = tasks
    .filter((t) => t.status !== "Completed" && t.status !== "Cancelled" && t.dueDate)
    .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime())
    .slice(0, 6);

  const activeCampaigns = campaigns.filter((c) => c.status === "Active");
  const campaignROI = campaigns.reduce((s, c) => s + (c.revenue - c.spent), 0);

  const lowStockProducts = products.filter((p) => p.stock <= p.reorderLevel);

  return NextResponse.json({
    kpis: {
      totalRevenue, pipelineValue, winRate, wonDeals, totalDeals,
      newLeads, qualifiedLeads, activeCustomers, openTickets, openTasks,
      avgLeadScore, monthlyAttainment, monthlyTarget, monthRevenue, campaignROI,
    },
    revenueTrend: months,
    funnel,
    pipelineByStage,
    leadsBySource,
    customersBySegment,
    teamPerformance,
    activities: activities.map((a) => ({
      id: a.id, type: a.type, title: a.title, description: a.description,
      performedBy: a.performedBy, occurredAt: a.occurredAt, direction: a.direction,
    })),
    upcomingTasks: upcomingTasks.map((t) => ({
      id: t.id, title: t.title, priority: t.priority, dueDate: t.dueDate, type: t.type, status: t.status,
    })),
    activeCampaigns: activeCampaigns.length,
    lowStockCount: lowStockProducts.length,
  });
  } catch (error) {
    console.error("Dashboard API error:", error);
    return NextResponse.json({ error: "Failed to load dashboard data" }, { status: 500 });
  }
}
