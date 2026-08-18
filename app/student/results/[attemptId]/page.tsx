import { requireStudentPage } from "@/lib/permissions";
import { db } from "@/db";
import { attempts, assessments, answers, attemptQuestions, questions } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle2, XCircle, MinusCircle, Trophy, BarChart2,
  Calendar, ArrowLeft, Target
} from "lucide-react";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ResultsPage({
  params,
}: {
  params: Promise<{ attemptId: string }>;
}) {
  const session = await requireStudentPage();
  const { attemptId } = await params;

  // 1. Fetch the attempt - must belong to this student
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

  // If still in progress, redirect to assessment
  if (attempt.status === "in_progress") {
    redirect(`/student/assessment/${attemptId}`);
  }

  // 2. Fetch assessment config
  const assessmentRecords = await db.select()
    .from(assessments)
    .where(eq(assessments.id, attempt.assessmentId))
    .limit(1);
  const assessment = assessmentRecords[0];

  // 3. Fetch all answers for this attempt
  const allAnswers = await db.select()
    .from(answers)
    .where(eq(answers.attemptId, attemptId));

  const correct = allAnswers.filter((a) => a.isCorrect === true).length;
  const incorrect = allAnswers.filter((a) => a.isCorrect === false && a.selectedAnswer !== null).length;
  const unanswered = allAnswers.filter((a) => a.selectedAnswer === null).length;
  // Also count questions with no answer record at all
  const aqCount = await db.select()
    .from(attemptQuestions)
    .where(eq(attemptQuestions.attemptId, attemptId));
  const totalAnswered = aqCount.length;
  const trulyUnanswered = totalAnswered - allAnswers.length + unanswered;

  const percentage = attempt.percentage ?? 0;
  const passed = percentage >= 40; // Configurable passing threshold

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 flex-1">
      {/* Result Header Banner */}
      <div className={cn(
        "rounded-2xl border p-8 mb-8 text-center shadow-sm",
        passed
          ? "bg-gradient-to-br from-green-50 to-emerald-50 border-green-200 dark:from-green-950/30 dark:to-emerald-950/30 dark:border-green-900"
          : "bg-gradient-to-br from-orange-50 to-red-50 border-orange-200 dark:from-orange-950/30 dark:to-red-950/30 dark:border-orange-900"
      )}>
        <Trophy className={cn(
          "mx-auto h-16 w-16 mb-4",
          passed ? "text-green-500" : "text-orange-500"
        )} />
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground mb-2">
          Assessment Completed
        </h1>
        <p className={cn(
          "text-lg font-semibold mb-6",
          passed ? "text-green-700 dark:text-green-400" : "text-orange-700 dark:text-orange-400"
        )}>
          {passed ? "Well Done!" : "Keep Practising!"}
        </p>

        {/* Score display */}
        <div className="inline-flex flex-col items-center bg-white/80 dark:bg-zinc-900/80 rounded-xl px-10 py-6 border border-white/60 dark:border-zinc-700 shadow-sm">
          <div className="text-6xl font-black text-foreground mb-2">
            {attempt.score} <span className="text-2xl text-muted-foreground font-semibold">/ {attempt.maximumScore}</span>
          </div>
          <div className="text-3xl font-bold text-primary">{percentage.toFixed(1)}%</div>
        </div>
      </div>

      {/* Details Card */}
      <div className="bg-card border border-border rounded-xl shadow-sm p-6 mb-6">
        <h2 className="text-lg font-bold text-foreground mb-4 flex items-center">
          <BarChart2 className="mr-2 h-5 w-5 text-primary" />
          Assessment Details
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 text-sm">
          <div>
            <span className="text-muted-foreground">Assessment</span>
            <p className="font-semibold text-foreground mt-0.5">{assessment.title}</p>
          </div>
          <div>
            <span className="text-muted-foreground">Subject</span>
            <p className="font-semibold text-foreground mt-0.5">{assessment.subject}</p>
          </div>
          <div>
            <span className="text-muted-foreground">Student Name</span>
            <p className="font-semibold text-foreground mt-0.5">{session.user.name}</p>
          </div>
          <div>
            <span className="text-muted-foreground">Student ID</span>
            <p className="font-semibold text-foreground mt-0.5">{session.user.studentId || "N/A"}</p>
          </div>
          <div>
            <span className="text-muted-foreground">Submission Time</span>
            <p className="font-semibold text-foreground mt-0.5 flex items-center">
              <Calendar className="mr-1.5 h-4 w-4 text-muted-foreground" />
              {attempt.submittedAt ? new Date(attempt.submittedAt).toLocaleString() : "N/A"}
            </p>
          </div>
          <div>
            <span className="text-muted-foreground">Status</span>
            <p className="font-semibold text-foreground mt-0.5 capitalize">
              {attempt.status === "auto_submitted" ? "Auto-Submitted (Time Up)" : "Submitted"}
            </p>
          </div>
        </div>
      </div>

      {/* Answer breakdown */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-card border border-border rounded-xl p-5 flex items-center space-x-4 shadow-sm">
          <div className="p-3 bg-green-500/10 rounded-lg">
            <CheckCircle2 className="h-7 w-7 text-green-600" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Correct</p>
            <p className="text-2xl font-black text-green-600">{correct}</p>
          </div>
        </div>
        <div className="bg-card border border-border rounded-xl p-5 flex items-center space-x-4 shadow-sm">
          <div className="p-3 bg-red-500/10 rounded-lg">
            <XCircle className="h-7 w-7 text-red-500" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Incorrect</p>
            <p className="text-2xl font-black text-red-500">{incorrect}</p>
          </div>
        </div>
        <div className="bg-card border border-border rounded-xl p-5 flex items-center space-x-4 shadow-sm">
          <div className="p-3 bg-zinc-500/10 rounded-lg">
            <MinusCircle className="h-7 w-7 text-zinc-500" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Unanswered</p>
            <p className="text-2xl font-black text-zinc-500">{trulyUnanswered}</p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Link
          href="/student/dashboard"
          className="flex-1 inline-flex items-center justify-center px-4 py-3 border border-border text-sm font-medium rounded-lg hover:bg-accent transition-colors"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Link>
        <Link
          href="/student/history"
          className="flex-1 inline-flex items-center justify-center px-4 py-3 border border-transparent text-sm font-medium rounded-lg text-primary-foreground bg-primary hover:bg-primary/95 transition-colors"
        >
          <Target className="mr-2 h-4 w-4" />
          View All Results
        </Link>
      </div>
    </div>
  );
}
