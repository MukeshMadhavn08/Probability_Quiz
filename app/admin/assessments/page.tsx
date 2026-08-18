import { requireAdminPage } from "@/lib/permissions";
import { db } from "@/db";
import { assessments, questions } from "@/db/schema";
import { eq, count } from "drizzle-orm";
import Link from "next/link";
import { BookOpen, Plus, ChevronRight, Settings, CheckCircle, XCircle, Clock } from "lucide-react";
import { AssessmentActions } from "./AssessmentActions";

export const dynamic = "force-dynamic";

export default async function AdminAssessmentsPage() {
  await requireAdminPage();

  const allAssessments = await db.select().from(assessments).orderBy(assessments.createdAt);

  // Get question counts per assessment
  const qCounts = await db.select({
    assessmentId: questions.assessmentId,
    count: count(),
  })
    .from(questions)
    .groupBy(questions.assessmentId);

  const qCountMap = new Map(qCounts.map((q) => [q.assessmentId, q.count]));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground flex items-center gap-3">
            <BookOpen className="h-7 w-7 text-primary" />
            Assessment Management
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Create, configure, and publish assessments
          </p>
        </div>
        <Link
          href="/admin/assessments/new"
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-primary-foreground bg-primary hover:bg-primary/95 transition-colors shadow-sm"
        >
          <Plus className="mr-1.5 h-4 w-4" />
          New Assessment
        </Link>
      </div>

      {allAssessments.length === 0 ? (
        <div className="bg-card border border-dashed border-border rounded-xl p-16 text-center">
          <BookOpen className="mx-auto h-12 w-12 text-muted-foreground/40 mb-4" />
          <p className="text-base font-semibold text-muted-foreground">No assessments yet</p>
          <Link href="/admin/assessments/new" className="mt-4 inline-flex items-center px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm hover:bg-primary/95">
            <Plus className="mr-1.5 h-4 w-4" />
            Create First Assessment
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {allAssessments.map((assessment) => {
            const qCount = qCountMap.get(assessment.id) || 0;
            return (
              <div key={assessment.id} className="bg-card border border-border rounded-xl shadow-sm overflow-hidden flex flex-col">
                <div className="p-5 flex-1">
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="font-bold text-foreground leading-tight">{assessment.title}</h3>
                    <StatusBadge status={assessment.status} />
                  </div>
                  <p className="text-xs text-muted-foreground mb-4">{assessment.subject}</p>

                  <div className="grid grid-cols-2 gap-3 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" />
                      <span>{assessment.durationMinutes} min</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>{assessment.questionsPerAttempt} / {qCount} Q&apos;s</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {assessment.randomizeQuestions
                        ? <CheckCircle className="h-3.5 w-3.5 text-green-500" />
                        : <XCircle className="h-3.5 w-3.5 text-muted-foreground/50" />
                      }
                      <span>Random Q&apos;s</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {assessment.randomizeOptions
                        ? <CheckCircle className="h-3.5 w-3.5 text-green-500" />
                        : <XCircle className="h-3.5 w-3.5 text-muted-foreground/50" />
                      }
                      <span>Random opts</span>
                    </div>
                  </div>
                </div>

                <div className="bg-muted/30 px-5 py-3 border-t border-border flex items-center justify-between gap-2">
                  <Link
                    href={`/admin/assessments/${assessment.id}/questions`}
                    className="inline-flex items-center text-xs font-medium text-primary hover:underline"
                  >
                    <Settings className="mr-1 h-3.5 w-3.5" />
                    Questions ({qCount})
                  </Link>
                  <AssessmentActions assessmentId={assessment.id} currentStatus={assessment.status} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    published: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    draft: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400",
    closed: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${styles[status] || styles.draft}`}>
      {status}
    </span>
  );
}
