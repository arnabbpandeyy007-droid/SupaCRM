import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { primaryId, duplicateId, fields } = body;

    if (!primaryId || !duplicateId) {
      return NextResponse.json({ error: "Missing primaryId or duplicateId" }, { status: 400 });
    }

    const primary = await db.lead.findUnique({ where: { id: primaryId } });
    const duplicate = await db.lead.findUnique({ where: { id: duplicateId } });

    if (!primary || !duplicate) {
      return NextResponse.json({ error: "One or both Leads do not exist" }, { status: 404 });
    }

    const mergedLead = await db.$transaction(async (tx) => {
      // 1. Update primary Lead with chosen values
      const allowedKeys = [
        "firstName", "lastName", "email", "phone", "company", "title",
        "source", "status", "score", "estimatedValue", "currency",
        "ownerId", "tags", "industry", "country", "city", "notes", "lastContacted"
      ];
      const cleanedFields: Record<string, any> = {};
      for (const key of allowedKeys) {
        if (fields[key] !== undefined) {
          cleanedFields[key] = fields[key];
        }
      }

      const updated = await tx.lead.update({
        where: { id: primaryId },
        data: cleanedFields,
      });

      // 2. Point all activities associated with duplicate to primary
      await tx.activity.updateMany({
        where: { leadId: duplicateId },
        data: { leadId: primaryId },
      });

      // 3. Point all tasks associated with duplicate to primary
      await tx.task.updateMany({
        where: { leadId: duplicateId },
        data: { leadId: primaryId },
      });

      // 4. Create a log activity recording the merge
      await tx.activity.create({
        data: {
          type: "Note",
          title: "Leads Merged",
          description: `Duplicate lead "${duplicate.firstName} ${duplicate.lastName}" (email: ${duplicate.email}) was merged into this lead.`,
          leadId: primaryId,
          occurredAt: new Date(),
        },
      });

      // 5. Delete duplicate lead
      await tx.lead.delete({
        where: { id: duplicateId },
      });

      return updated;
    });

    return NextResponse.json(mergedLead, { status: 200 });
  } catch (error) {
    console.error("Lead merge error:", error);
    return NextResponse.json({ error: "Failed to merge leads" }, { status: 500 });
  }
}
