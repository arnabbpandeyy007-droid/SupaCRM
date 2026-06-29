import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const type = searchParams.get("type");

  const where: { status?: string; type?: string } = {};
  if (status && status !== "All") where.status = status;
  if (type && type !== "All") where.type = type;

  const campaigns = await db.campaign.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(campaigns);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const count = await db.campaign.count();
  const campaign = await db.campaign.create({
    data: {
      name: body.name,
      type: body.type || "Email",
      channel: body.channel || body.type || "Email",
      status: body.status || "Draft",
      objective: body.objective || null,
      budget: Number(body.budget) || 0,
      spent: 0,
      impressions: 0,
      clicks: 0,
      leads: 0,
      conversions: 0,
      revenue: 0,
      startDate: body.startDate ? new Date(body.startDate) : null,
      endDate: body.endDate ? new Date(body.endDate) : null,
      ownerId: body.ownerId || "u1",
    },
  });
  return NextResponse.json(campaign, { status: 201 });
}
