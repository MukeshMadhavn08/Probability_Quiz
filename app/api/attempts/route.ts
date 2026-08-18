import { NextResponse } from "next/server";
import { getSession } from "@/lib/permissions";
import { getOrCreateAttempt } from "@/lib/quiz";

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session || session.user.role !== "student") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { assessmentId } = await req.json();
    if (!assessmentId) {
      return NextResponse.json({ error: "Assessment ID is required" }, { status: 400 });
    }

    const result = await getOrCreateAttempt(session.user.id, assessmentId);
    
    return NextResponse.json({
      success: true,
      attemptId: result.attempt.id,
      status: result.attempt.status,
      startedAt: result.attempt.startedAt,
      expiresAt: result.attempt.expiresAt,
      isNew: result.isNew,
    });
  } catch (error: any) {
    console.error("Error creating/recovering attempt:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 400 });
  }
}
