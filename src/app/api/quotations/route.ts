import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const customerId = searchParams.get("customerId");

    const quotations = await db.quotation.findMany({
      where: {
        ...(customerId ? { customerId } : {}),
      },
      include: { customer: true },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(quotations);
  } catch (error) {
    console.error("Quotations GET error:", error);
    return NextResponse.json({ error: "Failed to load quotations" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  try {
    const quote = await db.quotation.create({
      data: {
        number: body.number,
        customerId: body.customerId || null,
        opportunityId: body.opportunityId || null,
        subject: body.subject,
        status: body.status || "Draft",
        subtotal: Number(body.subtotal) || 0,
        discount: Number(body.discount) || 0,
        tax: Number(body.tax) || 0,
        total: Number(body.total) || 0,
        currency: body.currency || "INR",
        validUntil: body.validUntil || null,
        terms: body.terms || null,
        notes: body.notes || null,
        items: body.items || "[]",
        ownerId: body.ownerId || "u1",
      },
      include: { customer: true },
    });
    return NextResponse.json(quote, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create quotation";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
