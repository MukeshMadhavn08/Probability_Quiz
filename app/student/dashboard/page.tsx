import { requireStudentPage } from "@/lib/permissions";
import { db } from "@/db";
import { assessments, attempts, questions } from "@/db/schema";
import { eq, and, desc } from "drizzle-orm";
import Link from "next/link";
import {
  FileText,
  CheckCircle2,
  Clock,
  ChevronRight,
  TrendingUp,
  Award,
  BookOpen,
  User,
  Mail,
  CreditCard
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function StudentDashboard() {
  // 1. Enforce student role & retrieve user info
  const session = await requireStudentPage();
  const student = session.user;

  // 2. Fetch assessments
  const allAssessments = await db.select()
    .from(assessments)
    .where(eq(assessments.status, "published"));

  // 3. Fetch attempts for this student
  const studentAttempts = await db.select()
    .from(attempts)
    .where(eq(attempts.studentId, student.id))
    .orderBy(desc(attempts.submittedAt), desc(attempts.createdAt));

  // 4. Match assessments to attempts
  const attemptsMap = new Map(studentAttempts.map(a => [a.assessmentId, a]));

  // Calculate statistics
  const completedAttempts = studentAttempts.filter(a => a.status === "submitted" || a.status === "auto_submitted");
  const completedCount = completedAttempts.length;
  
  const totalPercentage = completedAttempts.reduce((acc, curr) => acc + (curr.percentage || 0), 0);
  const averageScore = completedCount > 0 ? (totalPercentage / completedCount).toFixed(1) : "0.0";
  
  const latestAttempt = completedAttempts[0];
  const latestScore = latestAttempt ? `${latestAttempt.score}/${latestAttempt.maximumScore} (${latestAttempt.percentage?.toFixed(1)}%)` : "N/A";
  
  const availableCount = allAssessments.filter(a => {
    const attempt = attemptsMap.get(a.id);
    return !attempt || attempt.status === "in_progress";
  }).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1">
      {/* Student welcome header */}
      <div className="bg-card text-card-foreground p-6 rounded-xl border border-border shadow-sm mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome, {student.name}
          </h1>
          <div className="flex flex-wrap gap-x-4 gap-y-2 mt-2 text-sm text-muted-foreground">
            <div className="flex items-center space-x-1.5">
              <CreditCard className="h-4 w-4" />
              <span>Student ID: <span className="font-semibold text-foreground">{student.studentId || "N/A"}</span></span>
            </div>
            <div className="flex items-center space-x-1.5">
              <Mail className="h-4 w-4" />
              <span>Email: <span className="font-semibold text-foreground">{student.email}</span></span>
            </div>
          </div>
        </div>
        <div className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-semibold uppercase">
          <User className="h-3.5 w-3.5" />
          <span>Student Portal</span>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-card border border-border p-6 rounded-xl shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Available Assessments</p>
            <h4 className="text-3xl font-bold mt-1">{availableCount}</h4>
          </div>
          <div className="p-3 bg-blue-500/10 text-blue-600 rounded-lg">
            <BookOpen className="h-6 w-6" />
          </div>
        </div>

        <div className="bg-card border border-border p-6 rounded-xl shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Completed Assessments</p>
            <h4 className="text-3xl font-bold mt-1">{completedCount}</h4>
          </div>
          <div className="p-3 bg-green-500/10 text-green-600 rounded-lg">
            <CheckCircle2 className="h-6 w-6" />
          </div>
        </div>

        <div className="bg-card border border-border p-6 rounded-xl shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Average Score</p>
            <h4 className="text-3xl font-bold mt-1">{averageScore}%</h4>
          </div>
          <div className="p-3 bg-purple-500/10 text-purple-600 rounded-lg">
            <TrendingUp className="h-6 w-6" />
          </div>
        </div>

        <div className="bg-card border border-border p-6 rounded-xl shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Latest Score</p>
            <h4 className="text-xl font-bold mt-2 truncate max-w-[180px]">{latestScore}</h4>
          </div>
          <div className="p-3 bg-yellow-500/10 text-yellow-600 rounded-lg">
            <Award className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Assessment section */}
      <h2 className="text-xl font-bold text-foreground mb-4">My Assessments</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {allAssessments.length === 0 ? (
          <div className="col-span-full bg-card border border-dashed border-border rounded-xl p-12 text-center text-muted-foreground">
            <FileText className="mx-auto h-12 w-12 mb-3 text-muted-foreground/50" />
            <p className="text-base font-semibold">No assessments found</p>
            <p className="text-sm mt-1">There are no assessments assigned or published at the moment.</p>
          </div>
        ) : (
          allAssessments.map(async (assessment) => {
            const attempt = attemptsMap.get(assessment.id);
            const isCompleted = attempt && attempt.status !== "in_progress";
            const isInProgress = attempt && attempt.status === "in_progress";
            
            // Count questions for this assessment
            const qCountResult = await db.select({ count: sql`count(*)` })
              .from(questions)
              .where(eq(questions.assessmentId, assessment.id));
            const questionBankCount = Number(qCountResult[0]?.count || 0);

            return (
              <div
                key={assessment.id}
                className="bg-card border border-border rounded-xl shadow-sm overflow-hidden flex flex-col justify-between"
              >
                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="font-bold text-lg text-foreground">{assessment.title}</h3>
                      <p className="text-xs text-muted-foreground mt-0.5">{assessment.subject}</p>
                    </div>
                    {isCompleted ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                        Completed
                      </span>
                    ) : isInProgress ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 animate-pulse">
                        In Progress
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400">
                        Available
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-muted-foreground line-clamp-2 mb-6">
                    {assessment.description || "No description provided."}
                  </p>

                  <div className="grid grid-cols-2 gap-4 text-xs text-muted-foreground border-t border-border pt-4">
                    <div className="flex items-center space-x-1.5">
                      <Clock className="h-4 w-4 text-primary/70" />
                      <span>Duration: {assessment.durationMinutes} mins</span>
                    </div>
                    <div className="flex items-center space-x-1.5">
                      <FileText className="h-4 w-4 text-primary/70" />
                      <span>
                        Questions: {assessment.questionsPerAttempt} ({questionBankCount} in pool)
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-zinc-50 dark:bg-zinc-900/30 px-6 py-4 border-t border-border flex justify-between items-center">
                  {isCompleted ? (
                    <>
                      <div className="text-sm">
                        <span className="font-semibold text-foreground">Score: {attempt.score} / {attempt.maximumScore}</span>
                        <span className="text-xs text-muted-foreground ml-2">({attempt.percentage?.toFixed(1)}%)</span>
                      </div>
                      <Link
                        href={`/student/results/${attempt.id}`}
                        className="inline-flex items-center px-3 py-1.5 border border-border text-xs font-medium rounded-md hover:bg-card hover:text-foreground transition-colors shadow-sm cursor-pointer"
                      >
                        View Result
                        <ChevronRight className="ml-1 h-3.5 w-3.5" />
                      </Link>
                    </>
                  ) : isInProgress ? (
                    <>
                      <span className="text-xs text-muted-foreground">Expires: {new Date(attempt.expiresAt).toLocaleTimeString()}</span>
                      <Link
                        href={`/student/assessment/${attempt.id}`}
                        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-primary-foreground bg-primary hover:bg-primary/95 transition-colors cursor-pointer"
                      >
                        Resume Assessment
                        <ChevronRight className="ml-1.5 h-4 w-4" />
                      </Link>
                    </>
                  ) : (
                    <>
                      <span className="text-xs text-muted-foreground">Limit: {assessment.maxAttempts} attempt(s)</span>
                      <StartAssessmentButton assessmentId={assessment.id} />
                    </>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

// Client Side button inside Dashboard Server Component to make the API call to start an attempt
import { StartAssessmentButton } from "./StartAssessmentButton";
import { sql } from "drizzle-orm";
