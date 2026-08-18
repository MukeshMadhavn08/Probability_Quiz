import { requireStudentPage } from "@/lib/permissions";
import { db } from "@/db";
import { attempts, assessments } from "@/db/schema";
import { eq, and, desc } from "drizzle-orm";
import Link from "next/link";
import { History, CheckCircle2, Clock, ChevronRight, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function StudentHistoryPage() {
  const session = await requireStudentPage();

  // Fetch all attempts with assessment info
  const allAttempts = await db.select({
    attempt: attempts,
    assessment: assessments,
  })
    .from(attempts)
    .innerJoin(assessments, eq(attempts.assessmentId, assessments.id))
    .where(eq(attempts.studentId, session.user.id))
    .orderBy(desc(attempts.createdAt));

  const completedAttempts = allAttempts.filter(
    (a) => a.attempt.status === "submitted" || a.attempt.status === "auto_submitted"
  );

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 flex-1">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground flex items-center gap-3">
          <History className="h-7 w-7 text-primary" />
          Assessment History
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          All your assessment attempts and results
        </p>
      </div>

      {completedAttempts.length === 0 ? (
        <div className="bg-card border border-dashed border-border rounded-xl p-16 text-center">
          <Trophy className="mx-auto h-12 w-12 text-muted-foreground/40 mb-4" />
          <p className="text-base font-semibold text-muted-foreground">No completed assessments yet</p>
          <p className="text-sm text-muted-foreground/70 mt-1">Start an assessment from your dashboard to see results here.</p>
          <Link
            href="/student/dashboard"
            className="mt-6 inline-flex items-center px-4 py-2 rounded-lg border border-transparent text-sm font-medium text-primary-foreground bg-primary hover:bg-primary/95 transition-colors"
          >
            Go to Dashboard
          </Link>
        </div>
      ) : (
        <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="text-left px-6 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wide">Assessment</th>
                <th className="text-left px-4 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wide hidden sm:table-cell">Date</th>
                <th className="text-center px-4 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wide">Score</th>
                <th className="text-center px-4 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wide hidden md:table-cell">%</th>
                <th className="text-center px-4 py-3 font-semibold text-muted-foreground text-xs uppercase tracking-wide hidden lg:table-cell">Status</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {completedAttempts.map(({ attempt, assessment }) => {
                const pct = attempt.percentage ?? 0;
                const isGood = pct >= 60;
                return (
                  <tr key={attempt.id} className="hover:bg-accent/50 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-foreground">{assessment.title}</p>
                      <p className="text-xs text-muted-foreground">{assessment.subject}</p>
                    </td>
                    <td className="px-4 py-4 text-muted-foreground hidden sm:table-cell whitespace-nowrap">
                      {attempt.submittedAt ? new Date(attempt.submittedAt).toLocaleDateString() : "—"}
                    </td>
                    <td className="px-4 py-4 text-center font-bold text-foreground">
                      {attempt.score} / {attempt.maximumScore}
                    </td>
                    <td className={cn(
                      "px-4 py-4 text-center font-bold hidden md:table-cell",
                      pct >= 75 ? "text-green-600" : pct >= 50 ? "text-yellow-600" : "text-red-500"
                    )}>
                      {pct.toFixed(1)}%
                    </td>
                    <td className="px-4 py-4 text-center hidden lg:table-cell">
                      {attempt.status === "auto_submitted" ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400">
                          <Clock className="mr-1 h-3 w-3" />
                          Timed Out
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                          <CheckCircle2 className="mr-1 h-3 w-3" />
                          Completed
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-4 text-right">
                      <Link
                        href={`/student/results/${attempt.id}`}
                        className="inline-flex items-center text-xs font-medium text-primary hover:underline"
                      >
                        View
                        <ChevronRight className="ml-0.5 h-3.5 w-3.5" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
