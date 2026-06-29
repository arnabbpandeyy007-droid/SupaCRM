import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// PATCH /api/contacts/[id] — update contact fields
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const contact = await db.contact.update({
    where: { id },
    data: {
      ...(body.firstName !== undefined && { firstName: body.firstName }),
      ...(body.lastName !== undefined && { lastName: body.lastName }),
      ...(body.email !== undefined && { email: body.email }),
      ...(body.phone !== undefined && { phone: body.phone }),
      ...(body.mobile !== undefined && { mobile: body.mobile }),
      ...(body.title !== undefined && { title: body.title }),
      ...(body.department !== undefined && { department: body.department }),
      ...(body.customerId !== undefined && { customerId: body.customerId || null }),
      ...(body.isPrimary !== undefined && { isPrimary: body.isPrimary }),
      ...(body.linkedin !== undefined && { linkedin: body.linkedin }),
      ...(body.notes !== undefined && { notes: body.notes }),
    },
    include: { customer: true },
  });
  return NextResponse.json(contact);
}

// DELETE /api/contacts/[id]
export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await db.contact.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
