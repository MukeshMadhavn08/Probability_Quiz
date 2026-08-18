import { requireStudentPage } from "@/lib/permissions";
import { db } from "@/db";
import { attempts, attemptQuestions, questions, assessments } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { redirect } from "next/navigation";
import { QuizClient } from "./QuizClient";

export const dynamic = "force-dynamic";

export default async function AssessmentPage({
  params,
}: {
  params: Promise<{ attemptId: string }>;
}) {
  const session = await requireStudentPage();
  const { attemptId } = await params;

  // 1. Fetch the attempt
  const attemptRecords = await db.select()
    .from(attempts)
    .where(
      and(
        eq(attempts.id, attemptId),
        eq(attempts.studentId, session.user.id)
      )
    )
    .limit(1);

  if (attemptRecords.length === 0) {
    redirect("/student/dashboard");
  }

  const attempt = attemptRecords[0];

  // If already submitted, redirect to result
  if (attempt.status === "submitted" || attempt.status === "auto_submitted") {
    redirect(`/student/results/${attemptId}`);
  }

  // If expired, handle gracefully
  if (new Date() > new Date(attempt.expiresAt) && attempt.status === "in_progress") {
    redirect(`/student/results/${attemptId}`);
  }

  // 2. Fetch the assessment config
  const assessmentRecords = await db.select()
    .from(assessments)
    .where(eq(assessments.id, attempt.assessmentId))
    .limit(1);

  const assessment = assessmentRecords[0];

  // 3. Fetch attempt questions (stable order)
  const aqList = await db.select()
    .from(attemptQuestions)
    .where(eq(attemptQuestions.attemptId, attemptId))
    .orderBy(attemptQuestions.questionOrder);

  // 4. Fetch the actual question details
  const questionIds = aqList.map((aq) => aq.questionId);
  const allQuestions = await db.select({
    id: questions.id,
    questionText: questions.questionText,
    optionA: questions.optionA,
    optionB: questions.optionB,
    optionC: questions.optionC,
    optionD: questions.optionD,
    // IMPORTANT: do NOT include correctAnswer!
    marks: questions.marks,
    topic: questions.topic,
  })
    .from(questions)
    .where(eq(questions.assessmentId, attempt.assessmentId));

  const questionMap = new Map(allQuestions.map((q) => [q.id, q]));

  // 5. Build the quiz paper - apply option ordering from attempt_questions
  const quizPaper = aqList.map((aq) => {
    const q = questionMap.get(aq.questionId);
    if (!q) return null;

    const optionOrder: string[] = JSON.parse(aq.optionOrder);
    const originalOptions: Record<string, string> = {
      A: q.optionA,
      B: q.optionB,
      C: q.optionC,
      D: q.optionD,
    };

    // Map displayed labels A,B,C,D to the original option text
    const displayedOptions = {
      A: originalOptions[optionOrder[0]],
      B: originalOptions[optionOrder[1]],
      C: originalOptions[optionOrder[2]],
      D: originalOptions[optionOrder[3]],
    };

    return {
      questionId: q.id,
      questionOrder: aq.questionOrder,
      questionText: q.questionText,
      marks: q.marks,
      topic: q.topic,
      displayedOptions, // Only the rearranged text, no correct answer
    };
  }).filter(Boolean) as {
    questionId: string;
    questionOrder: number;
    questionText: string;
    marks: number | null;
    topic: string | null;
    displayedOptions: { A: string; B: string; C: string; D: string };
  }[];

  return (
    <QuizClient
      attemptId={attempt.id}
      assessmentTitle={assessment.title}
      assessmentSubject={assessment.subject}
      expiresAt={attempt.expiresAt.toISOString()}
      totalQuestions={quizPaper.length}
      quizPaper={quizPaper}
    />
  );
}
