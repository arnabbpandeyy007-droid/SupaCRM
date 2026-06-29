import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const data: Record<string, unknown> = {};
  if (body.status !== undefined) data.status = body.status;
  if (body.customerId !== undefined) data.customerId = body.customerId || null;
  if (body.subtotal !== undefined) data.subtotal = Number(body.subtotal);
  if (body.tax !== undefined) data.tax = Number(body.tax);
  if (body.total !== undefined) data.total = Number(body.total);
  if (body.deliveryDate !== undefined) data.deliveryDate = body.deliveryDate;
  if (body.items !== undefined) data.items = body.items;
  try {
    const order = await db.salesOrder.update({
      where: { id },
      data,
      include: { customer: true },
    });
    return NextResponse.json(order);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update sales order";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    await db.salesOrder.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to delete sales order";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
