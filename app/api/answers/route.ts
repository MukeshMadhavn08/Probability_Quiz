import { NextResponse } from "next/server";
import { getSession } from "@/lib/permissions";
import { db } from "@/db";
import { attempts, answers, attemptQuestions } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { finalizeAttempt } from "@/lib/quiz";

export async function PUT(req: Request) {
  try {
    const session = await getSession();
    if (!session || session.user.role !== "student") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { attemptId, questionId, selectedAnswer } = await req.json();
    if (!attemptId || !questionId) {
      return NextResponse.json({ error: "Attempt ID and Question ID are required" }, { status: 400 });
    }

    // 1. Fetch attempt and check ownership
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

    // 2. Check expiration
    if (new Date() > new Date(attempt.expiresAt)) {
      await finalizeAttempt(attemptId, "auto_submitted");
      return NextResponse.json({ error: "Time is up. Your assessment has been submitted automatically" }, { status: 400 });
    }

    // 3. Verify the question is actually part of this attempt
    const aqRecord = await db.select()
      .from(attemptQuestions)
      .where(
        and(
          eq(attemptQuestions.attemptId, attemptId),
          eq(attemptQuestions.questionId, questionId)
        )
      )
      .limit(1);

    if (aqRecord.length === 0) {
      return NextResponse.json({ error: "Question is not part of this attempt" }, { status: 400 });
    }

    // 4. Save/update answer record
    const existingAnswers = await db.select()
      .from(answers)
      .where(
        and(
          eq(answers.attemptId, attemptId),
          eq(answers.questionId, questionId)
        )
      )
      .limit(1);

    const now = new Date();

    if (existingAnswers.length > 0) {
      const existing = existingAnswers[0];
      await db.update(answers)
        .set({
          selectedAnswer: selectedAnswer || null,
          updatedAt: now,
        })
        .where(eq(answers.id, existing.id));
    } else {
      await db.insert(answers).values({
        id: crypto.randomUUID(),
        attemptId,
        questionId,
        selectedAnswer: selectedAnswer || null,
        updatedAt: now,
      });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error saving answer:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
