import { requireAdminPage } from "@/lib/permissions";
import { db } from "@/db";
import { user, assessments, attempts } from "@/db/schema";
import { eq, and, count, avg, max, min, ne } from "drizzle-orm";
import Link from "next/link";
import {
  Users, BookOpen, BarChart3, CheckCircle2, TrendingUp, Award,
  Settings, FileText, ChevronRight
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  await requireAdminPage();

  // Stats queries
  const [studentCount] = await db.select({ count: count() })
    .from(user)
    .where(eq(user.role, "student"));

  const [assessmentCount] = await db.select({ count: count() })
    .from(assessments);

  const [attemptStats] = await db.select({
    total: count(),
  }).from(attempts);

  const [completedStats] = await db.select({
    completed: count(),
    avgPct: avg(attempts.percentage),
    maxPct: max(attempts.percentage),
    minPct: min(attempts.percentage),
  })
    .from(attempts)
    .where(eq(attempts.status, "submitted"));

  const [autoSubmittedStats] = await db.select({ count: count() })
    .from(attempts)
    .where(eq(attempts.status, "auto_submitted"));

  const totalCompleted = Number(completedStats.completed) + Number(autoSubmittedStats.count);
  const avgScore = completedStats.avgPct ? Number(completedStats.avgPct).toFixed(1) : "0.0";
  const highScore = completedStats.maxPct ? Number(completedStats.maxPct).toFixed(1) : "0.0";
  const lowScore = completedStats.minPct ? Number(completedStats.minPct).toFixed(1) : "0.0";

  // Recent attempts
  const recentAttempts = await db.select({
    attempt: attempts,
    student: user,
    assessment: assessments,
  })
    .from(attempts)
    .innerJoin(user, eq(attempts.studentId, user.id))
    .innerJoin(assessments, eq(attempts.assessmentId, assessments.id))
    .orderBy(attempts.createdAt)
    .limit(5);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
          Admin Dashboard
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Overview of the assessment portal
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Total Students", value: studentCount.count, icon: Users, color: "text-blue-600", bg: "bg-blue-500/10" },
          { label: "Total Assessments", value: assessmentCount.count, icon: BookOpen, color: "text-violet-600", bg: "bg-violet-500/10" },
          { label: "Total Attempts", value: Number(attemptStats.total), icon: FileText, color: "text-orange-600", bg: "bg-orange-500/10" },
          { label: "Completed", value: totalCompleted, icon: CheckCircle2, color: "text-green-600", bg: "bg-green-500/10" },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="bg-card border border-border rounded-xl p-5 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground">{label}</p>
              <p className="text-3xl font-bold mt-1 text-foreground">{value}</p>
            </div>
            <div className={`p-3 ${bg} rounded-lg`}>
              <Icon className={`h-6 w-6 ${color}`} />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-8">
        <div className="bg-card border border-border rounded-xl p-5 shadow-sm">
          <p className="text-xs font-medium text-muted-foreground mb-1">Average Score</p>
          <p className="text-3xl font-bold text-foreground">{avgScore}%</p>
          <TrendingUp className="mt-2 h-4 w-4 text-muted-foreground" />
        </div>
        <div className="bg-card border border-border rounded-xl p-5 shadow-sm">
          <p className="text-xs font-medium text-muted-foreground mb-1">Highest Score</p>
          <p className="text-3xl font-bold text-green-600">{highScore}%</p>
          <Award className="mt-2 h-4 w-4 text-muted-foreground" />
        </div>
        <div className="bg-card border border-border rounded-xl p-5 shadow-sm">
          <p className="text-xs font-medium text-muted-foreground mb-1">Lowest Score</p>
          <p className="text-3xl font-bold text-red-500">{lowScore}%</p>
          <BarChart3 className="mt-2 h-4 w-4 text-muted-foreground" />
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { href: "/admin/students", label: "Manage Students", icon: Users },
          { href: "/admin/assessments", label: "Manage Assessments", icon: Settings },
          { href: "/admin/results", label: "View Results", icon: BarChart3 },
          { href: "/admin/analytics", label: "Analytics", icon: TrendingUp },
        ].map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} className="bg-card border border-border rounded-xl p-4 flex items-center justify-between hover:border-primary hover:shadow-sm transition-all group">
            <div className="flex items-center space-x-3">
              <Icon className="h-5 w-5 text-primary" />
              <span className="text-sm font-medium">{label}</span>
            </div>
            <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
          </Link>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <h2 className="font-semibold text-foreground">Recent Attempts</h2>
          <Link href="/admin/results" className="text-xs text-primary hover:underline">View all</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left px-6 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Student</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground hidden md:table-cell">Assessment</th>
                <th className="text-center px-4 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Score</th>
                <th className="text-center px-4 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground hidden sm:table-cell">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {recentAttempts.map(({ attempt, student, assessment }) => (
                <tr key={attempt.id} className="hover:bg-accent/50 transition-colors">
                  <td className="px-6 py-3">
                    <p className="font-medium text-foreground">{student.name}</p>
                    <p className="text-xs text-muted-foreground">{student.studentId}</p>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">{assessment.title}</td>
                  <td className="px-4 py-3 text-center font-medium">
                    {attempt.status === "in_progress" ? (
                      <span className="text-blue-600">In Progress</span>
                    ) : (
                      `${attempt.score ?? "—"} / ${attempt.maximumScore ?? "—"}`
                    )}
                  </td>
                  <td className="px-4 py-3 text-center hidden sm:table-cell">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                      attempt.status === "submitted" ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" :
                      attempt.status === "auto_submitted" ? "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400" :
                      "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                    }`}>
                      {attempt.status.replace("_", " ")}
                    </span>
                  </td>
                </tr>
              ))}
              {recentAttempts.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-muted-foreground text-sm">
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
