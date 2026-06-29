import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const data: Record<string, unknown> = {};
  if (body.stage !== undefined) {
    data.stage = body.stage;
    if (body.stage === "Closed Won") {
      data.probability = 100;
      data.wonAt = new Date();
    } else if (body.stage === "Closed Lost") {
      data.probability = 0;
    }
  }
  if (body.probability !== undefined) data.probability = body.probability;
  if (body.value !== undefined) data.value = body.value;
  if (body.title !== undefined) data.title = body.title;
  if (body.expectedClose !== undefined) data.expectedClose = body.expectedClose;
  if (body.ownerId !== undefined) data.ownerId = body.ownerId;
  if (body.type !== undefined) data.type = body.type;
  if (body.lostReason !== undefined) data.lostReason = body.lostReason;
  if (body.customerId !== undefined) data.customerId = body.customerId || null;
  if (body.source !== undefined) data.source = body.source || null;
  if (body.competitors !== undefined) data.competitors = body.competitors || null;
  const opp = await db.opportunity.update({ where: { id }, data });
  return NextResponse.json(opp);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await db.opportunity.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
