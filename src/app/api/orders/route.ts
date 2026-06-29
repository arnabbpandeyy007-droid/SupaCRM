import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  const orders = await db.salesOrder.findMany({
    include: { customer: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(orders);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  try {
    const order = await db.salesOrder.create({
      data: {
        number: body.number,
        customerId: body.customerId || null,
        opportunityId: body.opportunityId || null,
        quotationId: body.quotationId || null,
        status: body.status || "Pending",
        subtotal: Number(body.subtotal) || 0,
        tax: Number(body.tax) || 0,
        total: Number(body.total) || 0,
        currency: body.currency || "INR",
        deliveryDate: body.deliveryDate || null,
        items: body.items || "[]",
        ownerId: body.ownerId || "u1",
      },
      include: { customer: true },
    });
    return NextResponse.json(order, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create sales order";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
