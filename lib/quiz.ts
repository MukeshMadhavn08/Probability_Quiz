import { db } from "@/db";
import { assessments, questions, attempts, attemptQuestions, answers } from "@/db/schema";
import { eq, and, isNull, count } from "drizzle-orm";

// Utility to shuffle an array (Fisher-Yates)
function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Starts or recovers an active assessment attempt for a student.
 */
export async function getOrCreateAttempt(studentId: string, assessmentId: string) {
  // 1. Check if there is an in-progress attempt
  const activeAttempts = await db.select()
    .from(attempts)
    .where(
      and(
        eq(attempts.studentId, studentId),
        eq(attempts.assessmentId, assessmentId),
        eq(attempts.status, "in_progress")
      )
    )
    .limit(1);

  if (activeAttempts.length > 0) {
    const activeAttempt = activeAttempts[0];
    
    // Check if it has expired. If it did, auto-submit/finalize it.
    if (new Date() > new Date(activeAttempt.expiresAt)) {
      await finalizeAttempt(activeAttempt.id, "auto_submitted");
      // Continue to check if we can start a new attempt or throw
    } else {
      return { attempt: activeAttempt, isNew: false };
    }
  }

  // 2. Fetch assessment details
  const assessmentRecords = await db.select()
    .from(assessments)
    .where(eq(assessments.id, assessmentId))
    .limit(1);

  if (assessmentRecords.length === 0) {
    throw new Error("Assessment not found");
  }

  const assessment = assessmentRecords[0];

  if (assessment.status !== "published") {
    throw new Error("Assessment is not published");
  }

  const now = new Date();
  if (assessment.startTime && now < new Date(assessment.startTime)) {
    throw new Error("Assessment has not started yet");
  }
  if (assessment.endTime && now > new Date(assessment.endTime)) {
    throw new Error("Assessment window has closed");
  }

  // 3. Verify attempt limit
  const pastAttempts = await db.select({ value: count() })
    .from(attempts)
    .where(
      and(
        eq(attempts.studentId, studentId),
        eq(attempts.assessmentId, assessmentId)
      )
    );

  const completedAttemptsCount = pastAttempts[0]?.value || 0;
  if (completedAttemptsCount >= assessment.maxAttempts) {
    throw new Error("Maximum attempt limit reached");
  }

  // 4. Create new attempt
  const allQuestions = await db.select()
    .from(questions)
    .where(eq(questions.assessmentId, assessmentId));

  if (allQuestions.length === 0) {
    throw new Error("Question bank is empty for this assessment");
  }

  // Determine questions to pick
  let selectedQuestions = [...allQuestions];
  if (assessment.randomizeQuestions) {
    selectedQuestions = shuffleArray(selectedQuestions);
  } else {
    // Sort by questionOrder asc, fallback to id
    selectedQuestions.sort((a, b) => {
      const orderA = a.questionOrder ?? 999999;
      const orderB = b.questionOrder ?? 999999;
      return orderA - orderB;
    });
  }

  // Slice to the configured questions count
  const countToSelect = Math.min(assessment.questionsPerAttempt, selectedQuestions.length);
  selectedQuestions = selectedQuestions.slice(0, countToSelect);

  const attemptId = crypto.randomUUID();
  const startedAt = new Date();
  const expiresAt = new Date(startedAt.getTime() + assessment.durationMinutes * 60 * 1000);

  // Use a transaction to create the attempt and its question set
  return await db.transaction(async (tx) => {
    // Insert attempt
    await tx.insert(attempts).values({
      id: attemptId,
      studentId,
      assessmentId,
      startedAt,
      expiresAt,
      status: "in_progress",
      createdAt: now,
      updatedAt: now,
    });

    // Generate attempt questions records
    const attemptQuestionValues = selectedQuestions.map((q, index) => {
      const standardOptions = ["A", "B", "C", "D"];
      const optionOrder = assessment.randomizeOptions
        ? shuffleArray(standardOptions)
        : standardOptions;

      return {
        id: crypto.randomUUID(),
        attemptId,
        questionId: q.id,
        questionOrder: index + 1, // 1-indexed for display
        optionOrder: JSON.stringify(optionOrder),
        createdAt: now,
      };
    });

    await tx.insert(attemptQuestions).values(attemptQuestionValues);

    const newAttempts = await tx.select()
      .from(attempts)
      .where(eq(attempts.id, attemptId))
      .limit(1);

    return { attempt: newAttempts[0], isNew: true };
  });
}

/**
 * Submits and grades an attempt.
 * Status can be 'submitted' or 'auto_submitted'.
 */
export async function finalizeAttempt(attemptId: string, finalStatus: "submitted" | "auto_submitted" = "submitted") {
  // Query within a transaction to avoid double grading / race conditions
  return await db.transaction(async (tx) => {
    // 1. Fetch attempt and check state
    const attemptRecords = await tx.select()
      .from(attempts)
      .where(eq(attempts.id, attemptId))
      .limit(1);

    if (attemptRecords.length === 0) {
      throw new Error("Attempt not found");
    }

    const attempt = attemptRecords[0];

    // If it's already graded/submitted, reject the submission
    if (attempt.status !== "in_progress") {
      throw new Error("This assessment has already been submitted.");
    }

    // 2. Fetch assessment config
    const assessmentRecords = await tx.select()
      .from(assessments)
      .where(eq(assessments.id, attempt.assessmentId))
      .limit(1);

    const assessment = assessmentRecords[0];

    // 3. Fetch attempt questions and student answers
    const aqList = await tx.select()
      .from(attemptQuestions)
      .where(eq(attemptQuestions.attemptId, attemptId));

    const answerRecords = await tx.select()
      .from(answers)
      .where(eq(answers.attemptId, attemptId));

    // Fetch corresponding questions to get correct answers and marks
    const questionIds = aqList.map(aq => aq.questionId);
    const questionsList = await tx.select()
      .from(questions)
      .where(
        and(
          eq(questions.assessmentId, attempt.assessmentId)
        )
      );

    const questionsMap = new Map(questionsList.map(q => [q.id, q]));
    const answersMap = new Map(answerRecords.map(a => [a.questionId, a]));

    let totalScore = 0;
    let maxPossibleScore = 0;
    let correctCount = 0;
    let incorrectCount = 0;
    let unansweredCount = 0;

    const finalAnswerInsertsOrUpdates: Array<{
      id: string;
      attemptId: string;
      questionId: string;
      selectedAnswer: string | null;
      isCorrect: boolean;
      marksAwarded: number;
      answeredAt?: Date;
      updatedAt: Date;
    }> = [];

    // Evaluate each question selected for this attempt
    for (const aq of aqList) {
      const q = questionsMap.get(aq.questionId);
      if (!q) continue;

      maxPossibleScore += q.marks;

      const studentAns = answersMap.get(aq.questionId);
      const selectedDisplayAnswer = studentAns?.selectedAnswer || null;

      let isCorrect = false;
      let marksAwarded = 0;

      if (selectedDisplayAnswer) {
        // Option order array e.g., ["C", "A", "D", "B"]
        const optionOrder: string[] = JSON.parse(aq.optionOrder);
        // Convert display A/B/C/D selection to original letter
        const displayIndex = selectedDisplayAnswer.charCodeAt(0) - 65; // A=0, B=1, C=2, D=3
        const originalSelectedOption = optionOrder[displayIndex];

        if (originalSelectedOption === q.correctAnswer) {
          isCorrect = true;
          marksAwarded = q.marks;
          correctCount++;
        } else {
          isCorrect = false;
          marksAwarded = assessment.negativeMarking ? -assessment.negativeMarks : 0;
          incorrectCount++;
        }
      } else {
        isCorrect = false;
        marksAwarded = 0;
        unansweredCount++;
      }

      totalScore += marksAwarded;

      finalAnswerInsertsOrUpdates.push({
        id: studentAns?.id || crypto.randomUUID(),
        attemptId,
        questionId: aq.questionId,
        selectedAnswer: selectedDisplayAnswer,
        isCorrect,
        marksAwarded,
        answeredAt: studentAns?.answeredAt || undefined,
        updatedAt: new Date(),
      });
    }

    // Negative scores are floored at 0 for standard grading, but we can preserve it if needed.
    // Let's floor totalScore at 0.0 to prevent negative overall grades.
    if (totalScore < 0) {
      totalScore = 0;
    }

    const percentage = maxPossibleScore > 0 ? (totalScore / maxPossibleScore) * 100 : 0;

    // 4. Save graded answers
    for (const ans of finalAnswerInsertsOrUpdates) {
      // Check if answer already exists
      const existing = answerRecords.find(a => a.questionId === ans.questionId);
      if (existing) {
        await tx.update(answers)
          .set({
            isCorrect: ans.isCorrect,
            marksAwarded: ans.marksAwarded,
            updatedAt: ans.updatedAt,
          })
          .where(eq(answers.id, existing.id));
      } else {
        await tx.insert(answers).values({
          id: ans.id,
          attemptId: ans.attemptId,
          questionId: ans.questionId,
          selectedAnswer: ans.selectedAnswer,
          isCorrect: ans.isCorrect,
          marksAwarded: ans.marksAwarded,
          answeredAt: ans.answeredAt,
          updatedAt: ans.updatedAt,
        });
      }
    }

    // 5. Update attempt
    const now = new Date();
    await tx.update(attempts)
      .set({
        status: finalStatus,
        submittedAt: now,
        score: totalScore,
        maximumScore: maxPossibleScore,
        percentage,
        updatedAt: now,
      })
      .where(eq(attempts.id, attemptId));

    const updatedAttempts = await tx.select()
      .from(attempts)
      .where(eq(attempts.id, attemptId))
      .limit(1);

    return {
      attempt: updatedAttempts[0],
      correctCount,
      incorrectCount,
      unansweredCount,
    };
  });
}
