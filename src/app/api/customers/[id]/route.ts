import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// PATCH /api/customers/[id] — update customer fields
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const customer = await db.customer.update({
    where: { id },
    data: {
      ...(body.name !== undefined && { name: body.name }),
      ...(body.type !== undefined && { type: body.type }),
      ...(body.email !== undefined && { email: body.email }),
      ...(body.phone !== undefined && { phone: body.phone }),
      ...(body.website !== undefined && { website: body.website }),
      ...(body.industry !== undefined && { industry: body.industry }),
      ...(body.employees !== undefined && { employees: body.employees ? Number(body.employees) : null }),
      ...(body.annualRevenue !== undefined && { annualRevenue: body.annualRevenue ? Number(body.annualRevenue) : null }),
      ...(body.country !== undefined && { country: body.country }),
      ...(body.city !== undefined && { city: body.city }),
      ...(body.segment !== undefined && { segment: body.segment }),
      ...(body.status !== undefined && { status: body.status }),
      ...(body.healthScore !== undefined && { healthScore: Number(body.healthScore) }),
      ...(body.lifetimeValue !== undefined && { lifetimeValue: Number(body.lifetimeValue) }),
      ...(body.notes !== undefined && { notes: body.notes }),
      ...(body.tags !== undefined && { tags: body.tags }),
      ...(body.ownerId !== undefined && { ownerId: body.ownerId }),
      ...(body.gstNumber !== undefined && { gstNumber: body.gstNumber }),
      ...(body.billingAddress !== undefined && { billingAddress: body.billingAddress }),
      ...(body.shippingAddress !== undefined && { shippingAddress: body.shippingAddress }),
    },
  });
  return NextResponse.json(customer);
}

// DELETE /api/customers/[id]
export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await db.customer.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
