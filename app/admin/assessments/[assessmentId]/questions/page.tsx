import { requireAdminPage } from "@/lib/permissions";
import { db } from "@/db";
import { assessments, questions } from "@/db/schema";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { QuestionManagerClient } from "./QuestionManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminQuestionsPage({
  params,
}: {
  params: Promise<{ assessmentId: string }>;
}) {
  await requireAdminPage();
  const { assessmentId } = await params;

  const assessmentRecords = await db.select().from(assessments).where(eq(assessments.id, assessmentId)).limit(1);
  if (assessmentRecords.length === 0) {
    redirect("/admin/assessments");
  }

  const assessment = assessmentRecords[0];

  const questionRecords = await db.select()
    .from(questions)
    .where(eq(questions.assessmentId, assessmentId))
    .orderBy(questions.questionOrder);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1">
      <QuestionManagerClient
        assessmentId={assessment.id}
        assessmentTitle={assessment.title}
        initialQuestions={questionRecords as any}
      />
    </div>
  );
}
