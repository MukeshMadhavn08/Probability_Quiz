import { NextResponse } from "next/server";
import { getSession } from "@/lib/permissions";
import { db } from "@/db";
import { assessments } from "@/db/schema";

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session || session.user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();

    if (!body.title || !body.subject) {
      return NextResponse.json({ error: "Title and Subject are required" }, { status: 400 });
    }

    const newId = crypto.randomUUID();
    const now = new Date();

    await db.insert(assessments).values({
      id: newId,
      title: body.title,
      subject: body.subject,
      description: body.description || null,
      durationMinutes: body.durationMinutes || 30,
      questionsPerAttempt: body.questionsPerAttempt || 25,
      maxAttempts: body.maxAttempts || 1,
      randomizeQuestions: body.randomizeQuestions ?? true,
      randomizeOptions: body.randomizeOptions ?? true,
      negativeMarking: body.negativeMarking ?? false,
      negativeMarks: body.negativeMarks ?? 0,
      showScore: true,
      showCorrectAnswers: false,
      showExplanations: false,
      status: body.status || "published",
      createdAt: now,
      updatedAt: now,
    });

    return NextResponse.json({ success: true, id: newId });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
