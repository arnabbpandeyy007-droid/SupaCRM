import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const campaign = await db.campaign.update({
    where: { id },
    data: {
      ...(body.name !== undefined && { name: body.name }),
      ...(body.type !== undefined && { type: body.type }),
      ...(body.channel !== undefined && { channel: body.channel }),
      ...(body.status !== undefined && { status: body.status }),
      ...(body.objective !== undefined && { objective: body.objective }),
      ...(body.budget !== undefined && { budget: Number(body.budget) }),
      ...(body.spent !== undefined && { spent: Number(body.spent) }),
      ...(body.impressions !== undefined && { impressions: Number(body.impressions) }),
      ...(body.clicks !== undefined && { clicks: Number(body.clicks) }),
      ...(body.leads !== undefined && { leads: Number(body.leads) }),
      ...(body.conversions !== undefined && { conversions: Number(body.conversions) }),
      ...(body.revenue !== undefined && { revenue: Number(body.revenue) }),
      ...(body.startDate !== undefined && { startDate: body.startDate ? new Date(body.startDate) : null }),
      ...(body.endDate !== undefined && { endDate: body.endDate ? new Date(body.endDate) : null }),
      ...(body.ownerId !== undefined && { ownerId: body.ownerId }),
    },
  });
  return NextResponse.json(campaign);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await db.campaign.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
