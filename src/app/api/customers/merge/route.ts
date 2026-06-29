import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { primaryId, duplicateId, fields } = body;

    if (!primaryId || !duplicateId) {
      return NextResponse.json({ error: "Missing primaryId or duplicateId" }, { status: 400 });
    }

    const primary = await db.customer.findUnique({ where: { id: primaryId } });
    const duplicate = await db.customer.findUnique({ where: { id: duplicateId } });

    if (!primary || !duplicate) {
      return NextResponse.json({ error: "One or both Customers do not exist" }, { status: 404 });
    }

    const mergedCustomer = await db.$transaction(async (tx) => {
      // 1. Update primary Customer with chosen values
      const allowedKeys = [
        "name", "type", "email", "phone", "website", "industry", "employees",
        "annualRevenue", "gstNumber", "billingAddress", "shippingAddress",
        "country", "city", "status", "segment", "healthScore", "lifetimeValue",
        "currency", "ownerId", "parentId", "tags", "notes"
      ];
      const cleanedFields: Record<string, any> = {};
      for (const key of allowedKeys) {
        if (fields[key] !== undefined) {
          cleanedFields[key] = fields[key];
        }
      }

      const updated = await tx.customer.update({
        where: { id: primaryId },
        data: cleanedFields,
      });

      // 2. Point all Contacts from duplicate to primary
      await tx.contact.updateMany({
        where: { customerId: duplicateId },
        data: { customerId: primaryId },
      });

      // 3. Point all Opportunities from duplicate to primary
      await tx.opportunity.updateMany({
        where: { customerId: duplicateId },
        data: { customerId: primaryId },
      });

      // 4. Point all Activities from duplicate to primary
      await tx.activity.updateMany({
        where: { customerId: duplicateId },
        data: { customerId: primaryId },
      });

      // 5. Point all Tasks from duplicate to primary
      await tx.task.updateMany({
        where: { customerId: duplicateId },
        data: { customerId: primaryId },
      });

      // 6. Point all Quotations from duplicate to primary
      await tx.quotation.updateMany({
        where: { customerId: duplicateId },
        data: { customerId: primaryId },
      });

      // 7. Point all SalesOrders from duplicate to primary
      await tx.salesOrder.updateMany({
        where: { customerId: duplicateId },
        data: { customerId: primaryId },
      });

      // 8. Point all Tickets from duplicate to primary
      await tx.ticket.updateMany({
        where: { customerId: duplicateId },
        data: { customerId: primaryId },
      });

      // 9. Create a log activity recording the merge
      await tx.activity.create({
        data: {
          type: "Note",
          title: "Customers Merged",
          description: `Duplicate customer "${duplicate.name}" (email: ${duplicate.email || "N/A"}) was merged into this customer account.`,
          customerId: primaryId,
          occurredAt: new Date(),
        },
      });

      // 10. Delete duplicate customer
      await tx.customer.delete({
        where: { id: duplicateId },
      });

      return updated;
    });

    return NextResponse.json(mergedCustomer, { status: 200 });
  } catch (error) {
    console.error("Customer merge error:", error);
    return NextResponse.json({ error: "Failed to merge customers" }, { status: 500 });
  }
}
