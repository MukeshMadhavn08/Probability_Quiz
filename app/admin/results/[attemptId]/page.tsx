import { requireAdminPage } from "@/lib/permissions";
import { db } from "@/db";
import { attempts, user, assessments, attemptQuestions, questions, answers } from "@/db/schema";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, XCircle, MinusCircle, Calendar, User, FileText } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminInspectAttemptPage({
  params,
}: {
  params: Promise<{ attemptId: string }>;
}) {
  await requireAdminPage();
  const { attemptId } = await params;

  // 1. Fetch attempt, student, assessment
  const attemptRecords = await db.select({
    attempt: attempts,
    student: user,
    assessment: assessments,
  })
    .from(attempts)
    .innerJoin(user, eq(attempts.studentId, user.id))
    .innerJoin(assessments, eq(attempts.assessmentId, assessments.id))
    .where(eq(attempts.id, attemptId))
    .limit(1);

  if (attemptRecords.length === 0) {
    redirect("/admin/results");
  }

  const { attempt, student, assessment } = attemptRecords[0];

  // 2. Fetch attempt questions (stable order)
  const aqList = await db.select()
    .from(attemptQuestions)
    .where(eq(attemptQuestions.attemptId, attemptId))
    .orderBy(attemptQuestions.questionOrder);

  // 3. Fetch questions and student's answers
  const qList = await db.select()
    .from(questions)
    .where(eq(questions.assessmentId, assessment.id));
  const ansList = await db.select()
    .from(answers)
    .where(eq(answers.attemptId, attemptId));

  const qMap = new Map(qList.map((q) => [q.id, q]));
  const ansMap = new Map(ansList.map((a) => [a.questionId, a]));

  const inspectedQuestions = aqList.map((aq) => {
    const q = qMap.get(aq.questionId);
    if (!q) return null;

    const studentAns = ansMap.get(aq.questionId);
    const optionOrder: string[] = JSON.parse(aq.optionOrder); // e.g. ["C", "A", "D", "B"]

    const originalOptions: Record<string, string> = {
      A: q.optionA,
      B: q.optionB,
      C: q.optionC,
      D: q.optionD,
    };

    const displayedOptions = {
      A: originalOptions[optionOrder[0]],
      B: originalOptions[optionOrder[1]],
      C: originalOptions[optionOrder[2]],
      D: originalOptions[optionOrder[3]],
    };

    // Find displayed letter for the correct answer
    const correctDisplayLetter = (["A", "B", "C", "D"] as const).find(
      (letter) => optionOrder[letter.charCodeAt(0) - 65] === q.correctAnswer
    );

    return {
      order: aq.questionOrder,
      questionText: q.questionText,
      displayedOptions,
      optionOrder,
      studentSelection: studentAns?.selectedAnswer || null,
      correctAnswerOriginal: q.correctAnswer,
      correctAnswerDisplay: correctDisplayLetter || "A",
      isCorrect: studentAns?.isCorrect ?? false,
      marksAwarded: studentAns?.marksAwarded ?? 0,
      marksPossible: q.marks,
      explanation: q.explanation,
    };
  }).filter(Boolean);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 flex-1">
      <Link href="/admin/results" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="mr-1.5 h-4 w-4" />
        Back to Results
      </Link>

      <div className="bg-card border border-border rounded-xl p-6 shadow-sm mb-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-border pb-4 mb-4">
          <div>
            <h1 className="text-2xl font-bold">{assessment.title}</h1>
            <p className="text-sm text-muted-foreground">{assessment.subject}</p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-black text-primary">{attempt.score} / {attempt.maximumScore}</p>
            <p className="text-xs text-muted-foreground">{attempt.percentage?.toFixed(1)}%</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <span className="text-muted-foreground">Student:</span>
            <p className="font-semibold">{student.name} ({student.studentId})</p>
          </div>
          <div>
            <span className="text-muted-foreground">Status:</span>
            <p className="font-semibold capitalize">{attempt.status.replace("_", " ")}</p>
          </div>
          <div>
            <span className="text-muted-foreground">Submitted At:</span>
            <p className="font-semibold">{attempt.submittedAt ? new Date(attempt.submittedAt).toLocaleString() : "N/A"}</p>
          </div>
        </div>
      </div>

      <h2 className="text-lg font-bold mb-4">Randomized Question Paper &amp; Student Responses</h2>

      <div className="space-y-6">
        {inspectedQuestions.map((q) => (
          <div key={q!.order} className="bg-card border border-border rounded-xl p-6 shadow-sm">
            <div className="flex justify-between items-start mb-4">
              <span className="font-bold text-sm">Question {q!.order}</span>
              <div className="flex items-center space-x-2">
                {q!.studentSelection === null ? (
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-400">
                    <MinusCircle className="mr-1 h-3.5 w-3.5" /> Unanswered (0 pts)
                  </span>
                ) : q!.isCorrect ? (
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                    <CheckCircle2 className="mr-1 h-3.5 w-3.5" /> Correct (+{q!.marksAwarded} pts)
                  </span>
                ) : (
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400">
                    <XCircle className="mr-1 h-3.5 w-3.5" /> Incorrect ({q!.marksAwarded} pts)
                  </span>
                )}
              </div>
            </div>

            <p className="text-base font-medium mb-4">{q!.questionText}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm mb-4">
              {(["A", "B", "C", "D"] as const).map((letter) => {
                const textVal = q!.displayedOptions[letter];
                const isStudentChoice = q!.studentSelection === letter;
                const isCorrectOption = q!.correctAnswerDisplay === letter;

                let borderStyle = "border-border";
                if (isCorrectOption) borderStyle = "border-green-500 bg-green-500/10 text-green-700 dark:text-green-400 font-semibold";
                if (isStudentChoice && !isCorrectOption) borderStyle = "border-red-500 bg-red-500/10 text-red-700 dark:text-red-400";

                return (
                  <div key={letter} className={`p-3 rounded-lg border ${borderStyle} flex items-start justify-between`}>
                    <div>
                      <span className="font-bold mr-2">{letter}.</span>
                      {textVal}
                    </div>
                    {isStudentChoice && <span className="text-xs ml-2 font-bold">(Student Choice)</span>}
                    {isCorrectOption && !isStudentChoice && <span className="text-xs ml-2 font-bold">(Correct)</span>}
                  </div>
                );
              })}
            </div>

            {q!.explanation && (
              <div className="p-3 bg-muted rounded-lg text-xs text-muted-foreground">
                <span className="font-semibold text-foreground">Explanation:</span> {q!.explanation}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
