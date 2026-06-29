import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const lead = await db.lead.update({
    where: { id },
    data: {
      ...(body.status !== undefined && { status: body.status }),
      ...(body.score !== undefined && { score: body.score }),
      ...(body.firstName !== undefined && { firstName: body.firstName }),
      ...(body.lastName !== undefined && { lastName: body.lastName }),
      ...(body.email !== undefined && { email: body.email }),
      ...(body.phone !== undefined && { phone: body.phone }),
      ...(body.company !== undefined && { company: body.company }),
      ...(body.title !== undefined && { title: body.title }),
      ...(body.source !== undefined && { source: body.source }),
      ...(body.industry !== undefined && { industry: body.industry }),
      ...(body.estimatedValue !== undefined && { estimatedValue: body.estimatedValue }),
      ...(body.notes !== undefined && { notes: body.notes }),
      ...(body.ownerId !== undefined && { ownerId: body.ownerId }),
      ...(body.lastContacted !== undefined && { lastContacted: body.lastContacted }),
      ...(body.country !== undefined && { country: body.country }),
      ...(body.city !== undefined && { city: body.city }),
      ...(body.tags !== undefined && { tags: body.tags }),
    },
  });
  return NextResponse.json(lead);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await db.lead.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
