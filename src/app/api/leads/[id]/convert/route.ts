import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;

    // Fetch the lead
    const lead = await db.lead.findUnique({
      where: { id },
    });

    if (!lead) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    // Perform conversion inside a transaction to ensure atomicity
    const result = await db.$transaction(async (tx) => {
      // 1. Create Customer
      const customer = await tx.customer.create({
        data: {
          name: lead.company || `${lead.firstName} ${lead.lastName}`,
          type: lead.company ? "Company" : "Individual",
          email: lead.email,
          phone: lead.phone,
          industry: lead.industry,
          country: lead.country,
          city: lead.city,
          segment: "Startup",
          status: "Active",
          ownerId: lead.ownerId || "u1",
          lifetimeValue: lead.estimatedValue,
          notes: lead.notes,
        },
      });

      // 2. Create Contact linked to the Customer
      const contact = await tx.contact.create({
        data: {
          firstName: lead.firstName,
          lastName: lead.lastName,
          email: lead.email,
          phone: lead.phone,
          title: lead.title,
          customerId: customer.id,
          isPrimary: true,
          notes: lead.notes,
        },
      });

      // 3. Create Opportunity linked to the Customer
      const opportunity = await tx.opportunity.create({
        data: {
          title: `${lead.company || lead.firstName + " " + lead.lastName} — Deal`,
          customerId: customer.id,
          value: lead.estimatedValue,
          stage: "Qualification",
          probability: 30,
          source: lead.source,
          type: "New Business",
          ownerId: lead.ownerId || "u1",
        },
      });

      // 4. Update existing activities associated with the lead to point to customer/opportunity
      await tx.activity.updateMany({
        where: { leadId: lead.id },
        data: {
          customerId: customer.id,
          opportunityId: opportunity.id,
        },
      });

      // 5. Update existing tasks associated with the lead to point to customer/opportunity
      await tx.task.updateMany({
        where: { leadId: lead.id },
        data: {
          customerId: customer.id,
          relatedType: "Opportunity",
          relatedId: opportunity.id,
        },
      });

      // 6. Log a new system activity recording the conversion
      await tx.activity.create({
        data: {
          type: "Note",
          title: "Lead Converted",
          description: `Lead was successfully converted to Customer and Opportunity created.`,
          customerId: customer.id,
          opportunityId: opportunity.id,
          occurredAt: new Date(),
        },
      });

      // 7. Update lead status to Won/Converted
      const updatedLead = await tx.lead.update({
        where: { id: lead.id },
        data: {
          status: "Won",
          convertedAt: new Date(),
        },
      });

      return { customer, contact, opportunity, lead: updatedLead };
    });

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("Lead conversion error:", error);
    return NextResponse.json({ error: "Failed to convert lead" }, { status: 500 });
  }
}
