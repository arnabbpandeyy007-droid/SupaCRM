import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const assigneeId = searchParams.get("assigneeId");
  const customerId = searchParams.get("customerId");

  const tasks = await db.task.findMany({
    where: {
      ...(status && status !== "all" ? { status } : {}),
      ...(assigneeId && assigneeId !== "all" ? { assigneeId } : {}),
      ...(customerId ? { customerId } : {}),
    },
    orderBy: [{ dueDate: "asc" }, { createdAt: "desc" }],
  });

  // Serialize dates so the client can consume them safely
  return NextResponse.json(
    tasks.map((t) => ({
      ...t,
      dueDate: t.dueDate ? t.dueDate.toISOString() : null,
      reminderAt: t.reminderAt ? t.reminderAt.toISOString() : null,
      completedAt: t.completedAt ? t.completedAt.toISOString() : null,
      createdAt: t.createdAt.toISOString(),
      updatedAt: t.updatedAt.toISOString(),
    }))
  );
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const task = await db.task.create({
    data: {
      title: body.title,
      description: body.description || null,
      priority: body.priority || "Medium",
      status: body.status || "Open",
      type: body.type || "Task",
      dueDate: body.dueDate ? new Date(body.dueDate) : null,
      reminderAt: body.reminderAt ? new Date(body.reminderAt) : null,
      assigneeId: body.assigneeId || null,
      ownerId: body.ownerId || body.assigneeId || null,
      relatedType: body.relatedType || null,
      relatedId: body.relatedId || null,
      leadId: body.leadId || null,
      customerId: body.customerId || null,
    },
  });
  return NextResponse.json(
    {
      ...task,
      dueDate: task.dueDate ? task.dueDate.toISOString() : null,
      reminderAt: task.reminderAt ? task.reminderAt.toISOString() : null,
      completedAt: task.completedAt ? task.completedAt.toISOString() : null,
      createdAt: task.createdAt.toISOString(),
      updatedAt: task.updatedAt.toISOString(),
    },
    { status: 201 }
  );
}
