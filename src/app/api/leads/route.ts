import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  const leads = await db.lead.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json(leads);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const lead = await db.lead.create({
    data: {
      firstName: body.firstName,
      lastName: body.lastName,
      email: body.email,
      phone: body.phone || null,
      company: body.company || null,
      title: body.title || null,
      source: body.source || "Website",
      status: body.status || "New",
      score: body.score ?? 0,
      estimatedValue: body.estimatedValue ?? 0,
      industry: body.industry || null,
      country: body.country || null,
      city: body.city || null,
      notes: body.notes || null,
      ownerId: body.ownerId || "u1",
      tags: body.tags || null,
    },
  });
  return NextResponse.json(lead, { status: 201 });
}
