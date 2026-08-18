import { requireAdminPage } from "@/lib/permissions";
import { db } from "@/db";
import { user, attempts, assessments } from "@/db/schema";
import { eq, count, avg, sql } from "drizzle-orm";
import Link from "next/link";
import { Users, ChevronRight, Search } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminStudentsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; page?: string }>;
}) {
  await requireAdminPage();
  const { search = "", page = "1" } = await searchParams;
  const pageNum = Math.max(1, parseInt(page));
  const pageSize = 20;
  const offset = (pageNum - 1) * pageSize;

  // Get all students with their stats
  const studentsQuery = db.select({
    id: user.id,
    name: user.name,
    email: user.email,
    studentId: user.studentId,
    createdAt: user.createdAt,
    attemptCount: count(attempts.id),
    avgScore: avg(attempts.percentage),
  })
    .from(user)
    .leftJoin(attempts, eq(user.id, attempts.studentId))
    .where(eq(user.role, "student"))
    .groupBy(user.id)
    .limit(pageSize)
    .offset(offset);

  const students = await studentsQuery;

  const [totalCount] = await db.select({ count: count() })
    .from(user)
    .where(eq(user.role, "student"));

  const totalPages = Math.ceil(Number(totalCount.count) / pageSize);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground flex items-center gap-3">
            <Users className="h-7 w-7 text-primary" />
            Student Management
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {totalCount.count} registered students
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="mb-6">
        <form>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              name="search"
              defaultValue={search}
              type="text"
              placeholder="Search by name, email, or Student ID..."
              className="w-full pl-10 pr-4 py-2.5 border border-border rounded-lg text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
        </form>
      </div>

      <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40">
                <th className="text-left px-6 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Student</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground hidden md:table-cell">Student ID</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground hidden lg:table-cell">Email</th>
                <th className="text-center px-4 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Assessments</th>
                <th className="text-center px-4 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground hidden sm:table-cell">Avg Score</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground hidden xl:table-cell">Registered</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {students.map((student) => (
                <tr key={student.id} className="hover:bg-accent/50 transition-colors">
                  <td className="px-6 py-4">
                    <p className="font-medium text-foreground">{student.name}</p>
                  </td>
                  <td className="px-4 py-4 text-muted-foreground hidden md:table-cell font-mono text-xs">{student.studentId || "—"}</td>
                  <td className="px-4 py-4 text-muted-foreground hidden lg:table-cell truncate max-w-48">{student.email}</td>
                  <td className="px-4 py-4 text-center font-semibold">{student.attemptCount}</td>
                  <td className="px-4 py-4 text-center font-semibold hidden sm:table-cell">
                    {student.avgScore ? `${Number(student.avgScore).toFixed(1)}%` : "—"}
                  </td>
                  <td className="px-4 py-4 text-muted-foreground text-xs hidden xl:table-cell whitespace-nowrap">
                    {student.createdAt ? new Date(student.createdAt).toLocaleDateString() : "—"}
                  </td>
                  <td className="px-4 py-4 text-right">
                    <Link
                      href={`/admin/students/${student.id}`}
                      className="inline-flex items-center text-xs font-medium text-primary hover:underline"
                    >
                      View
                      <ChevronRight className="ml-0.5 h-3.5 w-3.5" />
                    </Link>
                  </td>
                </tr>
              ))}
              {students.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-muted-foreground">
                    No students found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-border flex items-center justify-between text-sm">
            <span className="text-muted-foreground">
              Page {pageNum} of {totalPages}
            </span>
            <div className="flex gap-2">
              {pageNum > 1 && (
                <Link href={`?page=${pageNum - 1}&search=${search}`} className="px-3 py-1.5 border border-border rounded-md hover:bg-accent transition-colors">
                  Previous
                </Link>
              )}
              {pageNum < totalPages && (
                <Link href={`?page=${pageNum + 1}&search=${search}`} className="px-3 py-1.5 border border-border rounded-md hover:bg-accent transition-colors">
                  Next
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
