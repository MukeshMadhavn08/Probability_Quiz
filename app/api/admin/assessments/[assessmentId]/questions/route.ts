import { NextResponse } from "next/server";
import { getSession } from "@/lib/permissions";
import { db } from "@/db";
import { questions } from "@/db/schema";

export async function POST(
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

    const newId = crypto.randomUUID();
    const now = new Date();

    await db.insert(questions).values({
      id: newId,
      assessmentId,
      questionText: body.questionText,
      optionA: body.optionA,
      optionB: body.optionB,
      optionC: body.optionC,
      optionD: body.optionD,
      correctAnswer: body.correctAnswer,
      marks: body.marks || 1,
      topic: body.topic || null,
      difficulty: body.difficulty || "medium",
      explanation: body.explanation || null,
      createdAt: now,
      updatedAt: now,
    });

    return NextResponse.json({ success: true, id: newId });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
