import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST() {
  try {
    await db.notification.updateMany({ where: { read: false }, data: { read: true } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error marking notifications:", error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
