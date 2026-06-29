import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();

  const data: Record<string, unknown> = {};
  if (body.status !== undefined) {
    data.status = body.status;
    if (body.status === "Resolved" || body.status === "Closed") {
      data.resolvedAt = new Date();
      if (body.resolution) data.resolution = body.resolution;
    }
  }
  if (body.priority !== undefined) data.priority = body.priority;
  if (body.category !== undefined) data.category = body.category;
  if (body.channel !== undefined) data.channel = body.channel;
  if (body.assigneeId !== undefined) data.assigneeId = body.assigneeId;
  if (body.resolution !== undefined) data.resolution = body.resolution;
  if (body.firstResponseAt !== undefined) data.firstResponseAt = body.firstResponseAt ? new Date(body.firstResponseAt) : null;
  if (body.slaDue !== undefined) data.slaDue = body.slaDue ? new Date(body.slaDue) : null;
  if (body.customerId !== undefined) data.customerId = body.customerId || null;

  const ticket = await db.ticket.update({
    where: { id },
    data,
    include: {
      customer: { select: { id: true, name: true, email: true, phone: true } },
    },
  });
  return NextResponse.json(ticket);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await db.ticket.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
