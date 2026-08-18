import { NextResponse } from "next/server";
import { getSession } from "@/lib/permissions";
import { db } from "@/db";
import { questions } from "@/db/schema";
import { bulkImportSchema } from "@/lib/validation";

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
    const { questions: rawList } = await req.json();

    const validationResult = bulkImportSchema.safeParse(rawList);
    if (!validationResult.success) {
      return NextResponse.json({ error: "Invalid question format: " + validationResult.error.issues[0]?.message }, { status: 400 });
    }

    const now = new Date();
    const rowsToInsert = validationResult.data.map((q, idx) => ({
      id: crypto.randomUUID(),
      assessmentId,
      questionText: q.question,
      optionA: q.optionA,
      optionB: q.optionB,
      optionC: q.optionC,
      optionD: q.optionD,
      correctAnswer: q.correctAnswer,
      marks: q.marks || 1,
      topic: q.topic || null,
      difficulty: q.difficulty || "medium",
      explanation: q.explanation || null,
      createdAt: now,
      updatedAt: now,
    }));

    // Chunked insert
    const chunkSize = 20;
    for (let i = 0; i < rowsToInsert.length; i += chunkSize) {
      const chunk = rowsToInsert.slice(i, i + chunkSize);
      await db.insert(questions).values(chunk);
    }

    return NextResponse.json({ success: true, count: rowsToInsert.length });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
