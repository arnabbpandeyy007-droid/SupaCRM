import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const priority = searchParams.get("priority");

  const where: { status?: string; priority?: string } = {};
  if (status && status !== "All") where.status = status;
  if (priority && priority !== "All") where.priority = priority;

  const tickets = await db.ticket.findMany({
    where,
    include: {
      customer: { select: { id: true, name: true, email: true, phone: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(tickets);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const count = await db.ticket.count();
  const number = `TKT-${String(4000 + count).padStart(4, "0")}`;
  // SLA: 24h for Urgent, 48h for High, 72h for Medium, 120h for Low
  const slaHours: Record<string, number> = { Urgent: 24, High: 48, Medium: 72, Low: 120 };
  const hours = slaHours[body.priority] || 72;
  const slaDue = new Date(Date.now() + hours * 3600 * 1000);

  const ticket = await db.ticket.create({
    data: {
      number,
      subject: body.subject,
      description: body.description || null,
      customerId: body.customerId || null,
      priority: body.priority || "Medium",
      status: "Open",
      category: body.category || "General",
      channel: body.channel || "Email",
      slaDue,
      assigneeId: body.assigneeId || "u1",
    },
    include: {
      customer: { select: { id: true, name: true, email: true, phone: true } },
    },
  });
  return NextResponse.json(ticket, { status: 201 });
}
