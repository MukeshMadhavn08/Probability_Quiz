import { NextResponse } from "next/server";
import { getSession } from "@/lib/permissions";
import { db } from "@/db";
import { attempts } from "@/db/schema";
import { eq } from "drizzle-orm";
import { finalizeAttempt } from "@/lib/quiz";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ attemptId: string }> }
) {
  try {
    const session = await getSession();
    if (!session || session.user.role !== "student") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { attemptId } = await params;
    if (!attemptId) {
      return NextResponse.json({ error: "Attempt ID is required" }, { status: 400 });
    }

    // Fetch attempt to check ownership
    const attemptRecords = await db.select()
      .from(attempts)
      .where(eq(attempts.id, attemptId))
      .limit(1);

    if (attemptRecords.length === 0) {
      return NextResponse.json({ error: "Attempt not found" }, { status: 404 });
    }

    const attempt = attemptRecords[0];

    if (attempt.studentId !== session.user.id) {
      return NextResponse.json({ error: "Unauthorized access to this attempt" }, { status: 403 });
    }

    if (attempt.status !== "in_progress") {
      return NextResponse.json({ error: "This assessment has already been submitted" }, { status: 400 });
    }

    // Determine status (submitted or auto_submitted if expired)
    const isExpired = new Date() > new Date(attempt.expiresAt);
    const finalStatus = isExpired ? "auto_submitted" : "submitted";

    const result = await finalizeAttempt(attemptId, finalStatus);

    return NextResponse.json({
      success: true,
      status: result.attempt.status,
      score: result.attempt.score,
      maximumScore: result.attempt.maximumScore,
      percentage: result.attempt.percentage,
      correctCount: result.correctCount,
      incorrectCount: result.incorrectCount,
      unansweredCount: result.unansweredCount,
    });
  } catch (error: any) {
    console.error("Error submitting attempt:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
