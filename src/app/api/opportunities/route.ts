import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  const opportunities = await db.opportunity.findMany({
    include: { customer: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(opportunities);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const opp = await db.opportunity.create({
    data: {
      title: body.title,
      customerId: body.customerId || null,
      value: body.value ?? 0,
      stage: body.stage || "Prospecting",
      probability: body.probability ?? 10,
      expectedClose: body.expectedClose || null,
      source: body.source || null,
      type: body.type || "New Business",
      ownerId: body.ownerId || "u1",
      competitors: body.competitors || null,
    },
  });
  return NextResponse.json(opp, { status: 201 });
}
