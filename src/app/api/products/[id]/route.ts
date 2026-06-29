import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const data: Record<string, unknown> = {};
  if (body.name !== undefined) data.name = body.name;
  if (body.sku !== undefined) data.sku = body.sku;
  if (body.category !== undefined) data.category = body.category;
  if (body.description !== undefined) data.description = body.description || null;
  if (body.price !== undefined) data.price = Number(body.price);
  if (body.cost !== undefined) data.cost = Number(body.cost);
  if (body.unit !== undefined) data.unit = body.unit;
  if (body.stock !== undefined) data.stock = Number(body.stock);
  if (body.reorderLevel !== undefined) data.reorderLevel = Number(body.reorderLevel);
  if (body.taxRate !== undefined) data.taxRate = Number(body.taxRate);
  if (body.status !== undefined) data.status = body.status;
  if (body.tags !== undefined) data.tags = body.tags;
  try {
    const product = await db.product.update({ where: { id }, data });
    return NextResponse.json(product);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update product";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    await db.product.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to delete product";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
