import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  const { message } = await req.json();

  if (!message) {
    return NextResponse.json({ error: "Message is required" }, { status: 400 });
  }

  const [leads, opportunities, customers, tasks, activities] = await Promise.all([
    db.lead.findMany({ take: 20, orderBy: { createdAt: "desc" } }),
    db.opportunity.findMany({ take: 20, orderBy: { createdAt: "desc" } }),
    db.customer.findMany({ take: 20 }),
    db.task.findMany({ take: 20, orderBy: { dueDate: "asc" } }),
    db.activity.findMany({ take: 15, orderBy: { occurredAt: "desc" } }),
  ]);

  const totalRevenue = opportunities
    .filter((o) => o.stage === "Closed Won")
    .reduce((s, o) => s + o.value, 0);
  const pipelineValue = opportunities
    .filter((o) => !o.stage.startsWith("Closed"))
    .reduce((s, o) => s + o.value, 0);

  const crmContext = `
SupaBuyer CRM Live Context:
- Total Leads: ${leads.length} (New: ${leads.filter((l) => l.status === "New").length}, Qualified: ${leads.filter((l) => l.status === "Qualified").length})
- Open Opportunities: ${opportunities.filter((o) => !o.stage.startsWith("Closed")).length}
- Pipeline Value: ₹${pipelineValue.toLocaleString("en-IN")}
- Revenue (won): ₹${totalRevenue.toLocaleString("en-IN")}
- Active Customers: ${customers.filter((c) => c.status === "Active").length}
- Open Tasks: ${tasks.filter((t) => t.status === "Open" || t.status === "In Progress").length}
- Recent Activities: ${activities.slice(0, 5).map((a) => `${a.type}: ${a.title}`).join("; ")}

Top 5 open deals:
${opportunities
  .filter((o) => !o.stage.startsWith("Closed"))
  .sort((a, b) => b.value - a.value)
  .slice(0, 5)
  .map((o, i) => `${i + 1}. ${o.title} — ₹${o.value.toLocaleString("en-IN")} (${o.stage}, ${o.probability}% probability)`)
  .join("\n")}
`.trim();

  try {
    const ZAI = (await import("z-ai-web-dev-sdk")).default;
    const zai = await ZAI.create();

    const completion = await zai.chat.completions.create({
      messages: [
        {
          role: "assistant",
          content: `You are SupaBuyer AI, an intelligent sales assistant embedded in the SupaBuyer CRM platform. You help sales teams with deal summaries, email drafting, pipeline analysis, lead insights, next-best-action recommendations, and customer intelligence.

Be concise, actionable, and professional. Use bullet points and clear structure. When referencing data, use the live CRM context provided. If asked to draft emails or messages, provide ready-to-send content.

${crmContext}`,
        },
        { role: "user", content: message },
      ],
      thinking: { type: "disabled" },
    });

    const reply = completion.choices[0]?.message?.content;
    return NextResponse.json({ reply });
  } catch (error) {
    console.error("AI chat error:", error);
    const fallback = generateFallback(message, { leads, opportunities, customers, tasks, totalRevenue, pipelineValue });
    return NextResponse.json({ reply: fallback });
  }
}

function generateFallback(
  message: string,
  ctx: {
    leads: any[];
    opportunities: any[];
    customers: any[];
    tasks: any[];
    totalRevenue: number;
    pipelineValue: number;
  }
): string {
  const msg = message.toLowerCase();
  if (msg.includes("pipeline") || msg.includes("deal")) {
    const open = ctx.opportunities.filter((o) => !o.stage.startsWith("Closed"));
    return `Here's your current pipeline snapshot:\n\n• Open Deals: ${open.length}\n• Pipeline Value: ₹${ctx.pipelineValue.toLocaleString("en-IN")}\n• Revenue Won: ₹${ctx.totalRevenue.toLocaleString("en-IN")}\n\nTop deals by value:\n${open
      .sort((a, b) => b.value - a.value)
      .slice(0, 3)
      .map((o, i) => `${i + 1}. ${o.title} — ₹${o.value.toLocaleString("en-IN")} (${o.stage})`)
      .join("\n")}\n\nFocus on moving Negotiation-stage deals to closure this week.`;
  }
  if (msg.includes("task") || msg.includes("today") || msg.includes("action")) {
    const openTasks = ctx.tasks.filter((t) => t.status !== "Completed");
    return `Your next best actions:\n\n${openTasks
      .slice(0, 5)
      .map((t, i) => `${i + 1}. ${t.title} (${t.priority} priority)`)
      .join("\n")}\n\nStart with the highest-priority items and clear overdue tasks first.`;
  }
  if (msg.includes("email") || msg.includes("draft")) {
    return `Here's a follow-up email draft:\n\nSubject: Following up on our conversation\n\nHi [Name],\n\nI hope this message finds you well. I wanted to follow up on our recent discussion about how SupaBuyer CRM can streamline your sales operations.\n\nBased on your requirements, I've prepared a tailored proposal that I'd be happy to walk you through. Would you have 30 minutes this week for a quick call?\n\nLooking forward to your response.\n\nBest regards,\nSarah Chen\nSales Director, SupaBuyer`;
  }
  return `I'm here to help with your CRM! I can assist with:\n\n• Pipeline analysis and deal insights\n• Drafting emails and follow-ups\n• Lead scoring and qualification\n• Next-best-action recommendations\n• Customer health and segmentation\n\nYour current stats: ${ctx.leads.length} leads, ${ctx.opportunities.length} opportunities, ₹${ctx.pipelineValue.toLocaleString("en-IN")} in pipeline. What would you like to explore?`;
}
