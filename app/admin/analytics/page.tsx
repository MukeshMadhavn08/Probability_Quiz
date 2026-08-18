import { requireAdminPage } from "@/lib/permissions";
import { db } from "@/db";
import { attempts, answers, questions } from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import { AnalyticsClient } from "./AnalyticsClient";

export const dynamic = "force-dynamic";

export default async function AdminAnalyticsPage() {
  await requireAdminPage();

  // 1. Calculate Score Distributions
  const completedAttempts = await db.select({
    percentage: attempts.percentage,
  })
    .from(attempts)
    .where(eq(attempts.status, "submitted"));

  const distBuckets = {
    "0-20%": 0,
    "21-40%": 0,
    "41-60%": 0,
    "61-80%": 0,
    "81-100%": 0,
  };

  completedAttempts.forEach((a) => {
    const pct = a.percentage ?? 0;
    if (pct <= 20) distBuckets["0-20%"]++;
    else if (pct <= 40) distBuckets["21-40%"]++;
    else if (pct <= 60) distBuckets["41-60%"]++;
    else if (pct <= 80) distBuckets["61-80%"]++;
    else distBuckets["81-100%"]++;
  });

  const scoreDist = Object.entries(distBuckets).map(([range, count]) => ({
    range,
    count,
  }));

  // 2. Calculate Question Accuracy & Performance
  const allQuestions = await db.select().from(questions);
  const allAnswers = await db.select().from(answers);

  const questionStats = allQuestions.map((q) => {
    const qAnswers = allAnswers.filter((a) => a.questionId === q.id);
    const timesAsked = qAnswers.length;
    const correctCount = qAnswers.filter((a) => a.isCorrect === true).length;
    const incorrectCount = qAnswers.filter((a) => a.isCorrect === false && a.selectedAnswer !== null).length;
    const accuracy = timesAsked > 0 ? Math.round((correctCount / timesAsked) * 100) : 0;

    return {
      id: q.id,
      questionText: q.questionText,
      topic: q.topic,
      timesAsked,
      correctCount,
      incorrectCount,
      accuracy,
    };
  }).filter((q) => q.timesAsked > 0); // Only questions that have been asked

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
          Portal Analytics
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Performance metrics, score distributions, and question difficulty analysis
        </p>
      </div>

      <AnalyticsClient scoreDist={scoreDist} questionStats={questionStats} />
    </div>
  );
}
