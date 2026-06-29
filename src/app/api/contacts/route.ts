import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/contacts — list all contacts (includes customer relation, optional customerId filter)
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const customerId = searchParams.get("customerId");

    const contacts = await db.contact.findMany({
      where: {
        ...(customerId ? { customerId } : {}),
      },
      orderBy: { createdAt: "desc" },
      include: { customer: true },
    });
    return NextResponse.json(contacts);
  } catch (error) {
    console.error("Contacts GET error:", error);
    return NextResponse.json({ error: "Failed to load contacts" }, { status: 500 });
  }
}

// POST /api/contacts — create a new contact
export async function POST(req: NextRequest) {
  const body = await req.json();
  const contact = await db.contact.create({
    data: {
      firstName: body.firstName,
      lastName: body.lastName,
      email: body.email,
      phone: body.phone || null,
      mobile: body.mobile || null,
      title: body.title || null,
      department: body.department || null,
      customerId: body.customerId || null,
      isPrimary: body.isPrimary ?? false,
      linkedin: body.linkedin || null,
      twitter: body.twitter || null,
      notes: body.notes || null,
    },
    include: { customer: true },
  });
  return NextResponse.json(contact, { status: 201 });
}
