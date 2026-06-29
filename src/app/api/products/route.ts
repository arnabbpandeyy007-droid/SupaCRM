import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  const products = await db.product.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(products);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  try {
    const product = await db.product.create({
      data: {
        name: body.name,
        sku: body.sku,
        category: body.category || "Software",
        description: body.description || null,
        price: Number(body.price) || 0,
        cost: Number(body.cost) || 0,
        unit: body.unit || "Each",
        stock: Number(body.stock) || 0,
        reorderLevel: Number(body.reorderLevel) ?? 10,
        taxRate: Number(body.taxRate) || 0,
        status: body.status || "Active",
        tags: body.tags || null,
      },
    });
    return NextResponse.json(product, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create product";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
