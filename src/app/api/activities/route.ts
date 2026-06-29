import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type");
    const q = searchParams.get("q");
    const leadId = searchParams.get("leadId");
    const customerId = searchParams.get("customerId");
    const opportunityId = searchParams.get("opportunityId");

    const activities = await db.activity.findMany({
      where: {
        ...(type && type !== "all" ? { type } : {}),
        ...(q ? { title: { contains: q } } : {}),
        ...(leadId ? { leadId } : {}),
        ...(customerId ? { customerId } : {}),
        ...(opportunityId ? { opportunityId } : {}),
      },
      orderBy: { occurredAt: "desc" },
      take: 100,
    });

    return NextResponse.json(
      activities.map((a) => ({
        ...a,
        occurredAt: a.occurredAt.toISOString(),
        createdAt: a.createdAt.toISOString(),
      }))
    );
  } catch (error) {
    console.error("Activities GET error:", error);
    return NextResponse.json({ error: "Failed to load activities" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const activity = await db.activity.create({
      data: {
        type: body.type || "Note",
        title: body.title,
        description: body.description || null,
        direction: body.direction || null,
        duration: body.duration ?? null,
        outcome: body.outcome || null,
        performedBy: body.performedBy || null,
        leadId: body.leadId || null,
        customerId: body.customerId || null,
        opportunityId: body.opportunityId || null,
        occurredAt: body.occurredAt ? new Date(body.occurredAt) : new Date(),
      },
    });

    return NextResponse.json(
      {
        ...activity,
        occurredAt: activity.occurredAt.toISOString(),
        createdAt: activity.createdAt.toISOString(),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Activities POST error:", error);
    return NextResponse.json({ error: "Failed to create activity" }, { status: 500 });
  }
}
