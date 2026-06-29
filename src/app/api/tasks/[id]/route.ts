import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();

  // If status is moving to Completed, set completedAt timestamp
  const completing = body.status === "Completed";
  const cancelling = body.status === "Cancelled";

  const task = await db.task.update({
    where: { id },
    data: {
      ...(body.title !== undefined && { title: body.title }),
      ...(body.description !== undefined && { description: body.description }),
      ...(body.priority !== undefined && { priority: body.priority }),
      ...(body.status !== undefined && { status: body.status }),
      ...(body.type !== undefined && { type: body.type }),
      ...(body.dueDate !== undefined && {
        dueDate: body.dueDate ? new Date(body.dueDate) : null,
      }),
      ...(body.reminderAt !== undefined && {
        reminderAt: body.reminderAt ? new Date(body.reminderAt) : null,
      }),
      ...(body.assigneeId !== undefined && { assigneeId: body.assigneeId || null }),
      ...(body.relatedType !== undefined && { relatedType: body.relatedType || null }),
      ...(completing && { completedAt: new Date() }),
      ...(cancelling && { completedAt: null }),
    },
  });

  return NextResponse.json({
    ...task,
    dueDate: task.dueDate ? task.dueDate.toISOString() : null,
    reminderAt: task.reminderAt ? task.reminderAt.toISOString() : null,
    completedAt: task.completedAt ? task.completedAt.toISOString() : null,
    createdAt: task.createdAt.toISOString(),
    updatedAt: task.updatedAt.toISOString(),
  });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await db.task.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
