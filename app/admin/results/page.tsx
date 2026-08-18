import { requireAdminPage } from "@/lib/permissions";
import { db } from "@/db";
import { attempts, user, assessments } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import Link from "next/link";
import { BarChart3, ChevronRight, Eye } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminResultsPage() {
  await requireAdminPage();

  const allAttempts = await db.select({
    attempt: attempts,
    student: user,
    assessment: assessments,
  })
    .from(attempts)
    .innerJoin(user, eq(attempts.studentId, user.id))
    .innerJoin(assessments, eq(attempts.assessmentId, assessments.id))
    .orderBy(desc(attempts.createdAt));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground flex items-center gap-3">
          <BarChart3 className="h-7 w-7 text-primary" />
          Assessment Results
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Review all student attempts and inspect randomized papers
        </p>
      </div>

      <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40">
                <th className="text-left px-6 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Student</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Assessment</th>
                <th className="text-center px-4 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Score</th>
                <th className="text-center px-4 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground hidden md:table-cell">%</th>
                <th className="text-center px-4 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground hidden sm:table-cell">Status</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground hidden lg:table-cell">Submitted At</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {allAttempts.map(({ attempt, student, assessment }) => (
                <tr key={attempt.id} className="hover:bg-accent/50 transition-colors">
                  <td className="px-6 py-4">
                    <p className="font-semibold text-foreground">{student.name}</p>
                    <p className="text-xs text-muted-foreground font-mono">{student.studentId}</p>
                  </td>
                  <td className="px-4 py-4 text-muted-foreground">{assessment.title}</td>
                  <td className="px-4 py-4 text-center font-bold">
                    {attempt.score !== null ? `${attempt.score} / ${attempt.maximumScore}` : "—"}
                  </td>
                  <td className="px-4 py-4 text-center font-bold text-primary hidden md:table-cell">
                    {attempt.percentage !== null ? `${attempt.percentage.toFixed(1)}%` : "—"}
                  </td>
                  <td className="px-4 py-4 text-center hidden sm:table-cell">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${
                      attempt.status === "submitted" ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" :
                      attempt.status === "auto_submitted" ? "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400" :
                      "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                    }`}>
                      {attempt.status.replace("_", " ")}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-muted-foreground text-xs hidden lg:table-cell whitespace-nowrap">
                    {attempt.submittedAt ? new Date(attempt.submittedAt).toLocaleString() : "—"}
                  </td>
                  <td className="px-4 py-4 text-right">
                    <Link
                      href={`/admin/results/${attempt.id}`}
                      className="inline-flex items-center text-xs font-medium text-primary hover:underline"
                    >
                      <Eye className="mr-1 h-3.5 w-3.5" />
                      Inspect
                    </Link>
                  </td>
                </tr>
              ))}
              {allAttempts.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-muted-foreground">
                    No attempts recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
