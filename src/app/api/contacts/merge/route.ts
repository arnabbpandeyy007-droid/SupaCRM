import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { primaryId, duplicateId, fields } = body;

    if (!primaryId || !duplicateId) {
      return NextResponse.json({ error: "Missing primaryId or duplicateId" }, { status: 400 });
    }

    const primary = await db.contact.findUnique({ where: { id: primaryId } });
    const duplicate = await db.contact.findUnique({ where: { id: duplicateId } });

    if (!primary || !duplicate) {
      return NextResponse.json({ error: "One or both Contacts do not exist" }, { status: 404 });
    }

    const mergedContact = await db.$transaction(async (tx) => {
      // 1. Update primary Contact with chosen values
      const allowedKeys = [
        "firstName", "lastName", "email", "phone", "mobile", "title",
        "department", "linkedin", "twitter", "isPrimary", "notes", "customerId"
      ];
      const cleanedFields: Record<string, any> = {};
      for (const key of allowedKeys) {
        if (fields[key] !== undefined) {
          cleanedFields[key] = fields[key];
        }
      }

      const updated = await tx.contact.update({
        where: { id: primaryId },
        data: cleanedFields,
      });

      // 2. Point all Opportunities from duplicate to primary
      await tx.opportunity.updateMany({
        where: { contactId: duplicateId },
        data: { contactId: primaryId },
      });

      // 3. Point all Tickets from duplicate to primary
      await tx.ticket.updateMany({
        where: { contactId: duplicateId },
        data: { contactId: primaryId },
      });

      // 4. Log a new system activity recording the merge if a customer/company is linked
      const customerId = primary.customerId || duplicate.customerId;
      if (customerId) {
        await tx.activity.create({
          data: {
            type: "Note",
            title: "Contacts Merged",
            description: `Duplicate contact "${duplicate.firstName} ${duplicate.lastName}" (${duplicate.email}) was merged into "${primary.firstName} ${primary.lastName}".`,
            customerId,
            occurredAt: new Date(),
          },
        });
      }

      // 5. Delete duplicate contact
      await tx.contact.delete({
        where: { id: duplicateId },
      });

      return updated;
    });

    return NextResponse.json(mergedContact, { status: 200 });
  } catch (error) {
    console.error("Contact merge error:", error);
    return NextResponse.json({ error: "Failed to merge contacts" }, { status: 500 });
  }
}
