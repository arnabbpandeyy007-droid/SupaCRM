import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const data: Record<string, unknown> = {};
  if (body.status !== undefined) data.status = body.status;
  if (body.subject !== undefined) data.subject = body.subject;
  if (body.customerId !== undefined) data.customerId = body.customerId || null;
  if (body.subtotal !== undefined) data.subtotal = Number(body.subtotal);
  if (body.discount !== undefined) data.discount = Number(body.discount);
  if (body.tax !== undefined) data.tax = Number(body.tax);
  if (body.total !== undefined) data.total = Number(body.total);
  if (body.validUntil !== undefined) data.validUntil = body.validUntil;
  if (body.terms !== undefined) data.terms = body.terms;
  if (body.notes !== undefined) data.notes = body.notes;
  if (body.items !== undefined) data.items = body.items;
  try {
    const quote = await db.quotation.update({
      where: { id },
      data,
      include: { customer: true },
    });
    return NextResponse.json(quote);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update quotation";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    await db.quotation.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to delete quotation";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
