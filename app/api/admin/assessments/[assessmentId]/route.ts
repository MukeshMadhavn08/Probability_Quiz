import { NextResponse } from "next/server";
import { getSession } from "@/lib/permissions";
import { db } from "@/db";
import { assessments } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ assessmentId: string }> }
) {
  try {
    const session = await getSession();
    if (!session || session.user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { assessmentId } = await params;
    const body = await req.json();

    const existing = await db.select().from(assessments).where(eq(assessments.id, assessmentId)).limit(1);
    if (existing.length === 0) {
      return NextResponse.json({ error: "Assessment not found" }, { status: 404 });
    }

    await db.update(assessments)
      .set({
        ...body,
        updatedAt: new Date(),
      })
      .where(eq(assessments.id, assessmentId));

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
