import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/customers
// - ?light=1              → lightweight list (id/name/email/segment/status/currency) ordered by name asc — used by create-dialogs
// - ?type=Company         → filter by type (e.g. Company)
// - ?segment=Enterprise   → filter by segment
// - ?status=Active        → filter by status
// Default (no params): returns full records with _count includes, ordered by createdAt desc
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const light = searchParams.get("light") === "1";
  const type = searchParams.get("type");
  const segment = searchParams.get("segment");
  const status = searchParams.get("status");

  const where: Record<string, string> = {};
  if (type) where.type = type;
  if (segment) where.segment = segment;
  if (status) where.status = status;

  if (light) {
    // Lightweight version for create-dialog dropdowns (quotations, orders, etc.)
    const customers = await db.customer.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        segment: true,
        status: true,
        currency: true,
      },
      orderBy: { name: "asc" },
    });
    return NextResponse.json(customers);
  }

  const customers = await db.customer.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { contacts: true, opportunities: true, tickets: true } },
    },
  });
  return NextResponse.json(customers);
}

// POST /api/customers — create a new customer
export async function POST(req: NextRequest) {
  const body = await req.json();
  const customer = await db.customer.create({
    data: {
      name: body.name,
      type: body.type || "Individual",
      email: body.email || null,
      phone: body.phone || null,
      website: body.website || null,
      industry: body.industry || null,
      employees: body.employees ? Number(body.employees) : null,
      annualRevenue: body.annualRevenue ? Number(body.annualRevenue) : null,
      country: body.country || null,
      city: body.city || null,
      segment: body.segment || null,
      status: body.status || "Active",
      healthScore: body.healthScore ?? 75,
      lifetimeValue: body.lifetimeValue ?? 0,
      ownerId: body.ownerId || "u1",
      tags: body.tags || null,
      notes: body.notes || null,
      billingAddress: body.billingAddress || null,
      shippingAddress: body.shippingAddress || null,
      gstNumber: body.gstNumber || null,
    },
  });
  return NextResponse.json(customer, { status: 201 });
}
