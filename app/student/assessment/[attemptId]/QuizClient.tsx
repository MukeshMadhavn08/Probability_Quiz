"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Clock, Flag, ChevronLeft, ChevronRight, Send, CheckCircle,
  CircleDot, Circle, AlertTriangle, X
} from "lucide-react";
import { cn } from "@/lib/utils";

type QuizQuestion = {
  questionId: string;
  questionOrder: number;
  questionText: string;
  marks: number | null;
  topic: string | null;
  displayedOptions: { A: string; B: string; C: string; D: string };
};

type Props = {
  attemptId: string;
  assessmentTitle: string;
  assessmentSubject: string;
  expiresAt: string;
  totalQuestions: number;
  quizPaper: QuizQuestion[];
};

type QuestionState = {
  selectedAnswer: string | null;
  markedForReview: boolean;
};

export function QuizClient({
  attemptId,
  assessmentTitle,
  assessmentSubject,
  expiresAt,
  totalQuestions,
  quizPaper,
}: Props) {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [questionStates, setQuestionStates] = useState<Record<string, QuestionState>>(() => {
    const initial: Record<string, QuestionState> = {};
    quizPaper.forEach((q) => {
      initial[q.questionId] = { selectedAnswer: null, markedForReview: false };
    });
    return initial;
  });
  const [timeLeft, setTimeLeft] = useState(() => {
    const remaining = Math.max(0, Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000));
    return remaining;
  });
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [autoSubmitted, setAutoSubmitted] = useState(false);
  const savingRef = useRef<Set<string>>(new Set());

  const currentQuestion = quizPaper[currentIndex];

  // ── Timer countdown ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (timeLeft <= 0) {
      handleAutoSubmit();
      return;
    }
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, "0");
    const s = (secs % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const timerColor =
    timeLeft <= 60 ? "text-red-500 animate-pulse" :
    timeLeft <= 300 ? "text-yellow-500" :
    "text-foreground";

  // ── Save answer to server ─────────────────────────────────────────────────────
  const saveAnswer = useCallback(async (questionId: string, selectedAnswer: string | null) => {
    if (savingRef.current.has(questionId)) return;
    savingRef.current.add(questionId);
    try {
      await fetch("/api/answers", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ attemptId, questionId, selectedAnswer }),
      });
    } catch (e) {
      console.error("Failed to save answer:", e);
    } finally {
      savingRef.current.delete(questionId);
    }
  }, [attemptId]);

  // ── Select / change an answer ─────────────────────────────────────────────────
  const handleSelectAnswer = (option: string) => {
    if (!currentQuestion) return;
    const qId = currentQuestion.questionId;
    const prev = questionStates[qId]?.selectedAnswer;
    const newAnswer = prev === option ? null : option; // Toggle deselect
    setQuestionStates((s) => ({
      ...s,
      [qId]: { ...s[qId], selectedAnswer: newAnswer },
    }));
    saveAnswer(qId, newAnswer);
  };

  // ── Mark for review ───────────────────────────────────────────────────────────
  const handleMarkForReview = () => {
    if (!currentQuestion) return;
    const qId = currentQuestion.questionId;
    setQuestionStates((s) => ({
      ...s,
      [qId]: { ...s[qId], markedForReview: !s[qId].markedForReview },
    }));
  };

  // ── Auto-submit on timer expiry ───────────────────────────────────────────────
  const handleAutoSubmit = async () => {
    if (autoSubmitted || submitting) return;
    setAutoSubmitted(true);
    setSubmitting(true);
    try {
      await fetch(`/api/attempts/${attemptId}/submit`, { method: "POST" });
    } finally {
      setSubmitting(false);
      router.push(`/student/results/${attemptId}?autoSubmitted=true`);
    }
  };

  // ── Manual submission ─────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    setSubmitting(true);
    setShowSubmitModal(false);
    try {
      const res = await fetch(`/api/attempts/${attemptId}/submit`, { method: "POST" });
      const data = await res.json();
      if (res.ok && data.success) {
        router.push(`/student/results/${attemptId}`);
      } else {
        alert(data.error || "Submission failed. Please try again.");
        setSubmitting(false);
      }
    } catch (e) {
      console.error("Submission error:", e);
      alert("Network error. Please try again.");
      setSubmitting(false);
    }
  };

  // ── Derive answered/unanswered counts ─────────────────────────────────────────
  const answeredCount = Object.values(questionStates).filter((s) => s.selectedAnswer !== null).length;
  const unansweredCount = totalQuestions - answeredCount;
  const markedCount = Object.values(questionStates).filter((s) => s.markedForReview).length;

  // ── Question panel state label ────────────────────────────────────────────────
  const getQuestionStatus = (q: QuizQuestion) => {
    const st = questionStates[q.questionId];
    if (!st) return "unanswered";
    if (st.markedForReview && st.selectedAnswer) return "answered-review";
    if (st.markedForReview) return "review";
    if (st.selectedAnswer) return "answered";
    return "unanswered";
  };

  if (!currentQuestion) return null;

  const currentState = questionStates[currentQuestion.questionId];

  return (
    <div className="flex-1 flex flex-col bg-background text-foreground">
      {/* Header Bar */}
      <div className="bg-card border-b border-border shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h1 className="font-bold text-base sm:text-lg truncate text-foreground">{assessmentTitle}</h1>
            <p className="text-xs text-muted-foreground truncate font-medium">{assessmentSubject}</p>
          </div>
          {/* Timer */}
          <div className={cn(
            "flex items-center space-x-2 px-4 py-2 rounded-lg border font-mono font-bold text-lg shrink-0 shadow-sm",
            timeLeft <= 60 ? "border-red-300 bg-red-50 text-red-600" :
            timeLeft <= 300 ? "border-yellow-300 bg-yellow-50 text-yellow-700" :
            "border-border bg-muted text-foreground",
            timerColor
          )}>
            <Clock className="h-5 w-5" />
            <span>{formatTime(timeLeft)}</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 flex flex-col lg:flex-row gap-6 flex-1">
        {/* Main Question Area */}
        <div className="flex-1 flex flex-col">
          {/* Question counter */}
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-semibold text-muted-foreground">
              Question {currentQuestion.questionOrder} of {totalQuestions}
            </span>
            {currentQuestion.topic && (
              <span className="text-xs px-2.5 py-1 rounded-full bg-primary/10 text-primary font-bold">
                {currentQuestion.topic}
              </span>
            )}
          </div>

          {/* Progress bar */}
          <div className="w-full bg-muted rounded-full h-1.5 mb-6">
            <div
              className="bg-primary h-1.5 rounded-full transition-all duration-300"
              style={{ width: `${(answeredCount / totalQuestions) * 100}%` }}
            />
          </div>

          {/* Question Card */}
          <div className="bg-card border border-border rounded-xl p-6 shadow-sm flex-1">
            <p className="text-base sm:text-lg font-bold text-foreground leading-relaxed mb-8">
              {currentQuestion.questionText}
            </p>

            {/* Options */}
            <div className="space-y-3">
              {(["A", "B", "C", "D"] as const).map((opt) => {
                const isSelected = currentState?.selectedAnswer === opt;
                return (
                  <button
                    key={opt}
                    onClick={() => handleSelectAnswer(opt)}
                    className={cn(
                      "w-full text-left flex items-start p-4 rounded-xl border-2 transition-all duration-150 cursor-pointer shadow-sm",
                      isSelected
                        ? "border-primary bg-primary/10 text-primary font-semibold"
                        : "border-border bg-card text-foreground hover:border-primary/50 hover:bg-accent"
                    )}
                    aria-pressed={isSelected}
                  >
                    <span className={cn(
                      "flex-shrink-0 inline-flex items-center justify-center h-7 w-7 rounded-full border-2 text-sm font-bold mr-4 mt-0.5",
                      isSelected
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border text-muted-foreground bg-muted"
                    )}>
                      {opt}
                    </span>
                    <span className="text-sm sm:text-base leading-relaxed font-medium">
                      {currentQuestion.displayedOptions[opt]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Navigation Buttons */}
          <div className="flex items-center justify-between mt-6">
            <button
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              disabled={currentIndex === 0}
              className="inline-flex items-center px-5 py-2.5 rounded-lg border border-border bg-card text-foreground font-semibold text-sm hover:bg-accent disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer shadow-sm"
            >
              <ChevronLeft className="mr-1.5 h-4 w-4" />
              Previous
            </button>

            <button
              onClick={handleMarkForReview}
              className={cn(
                "inline-flex items-center px-5 py-2.5 rounded-lg border text-sm font-semibold transition-colors cursor-pointer shadow-sm",
                currentState?.markedForReview
                  ? "border-amber-400 bg-amber-50 text-amber-800"
                  : "border-border bg-card text-foreground hover:bg-accent"
              )}
            >
              <Flag className="mr-1.5 h-4 w-4" />
              {currentState?.markedForReview ? "Unmark Review" : "Mark for Review"}
            </button>

            {currentIndex < totalQuestions - 1 ? (
              <button
                onClick={() => setCurrentIndex((i) => Math.min(totalQuestions - 1, i + 1))}
                className="inline-flex items-center px-5 py-2.5 rounded-lg border border-transparent text-sm font-bold text-primary-foreground bg-primary hover:bg-primary/95 transition-colors cursor-pointer shadow-md"
              >
                Next
                <ChevronRight className="ml-1.5 h-4 w-4" />
              </button>
            ) : (
              <button
                onClick={() => setShowSubmitModal(true)}
                disabled={submitting}
                className="inline-flex items-center px-5 py-2.5 rounded-lg border border-transparent text-sm font-bold text-primary-foreground bg-primary hover:bg-primary/95 disabled:opacity-50 transition-colors cursor-pointer shadow-md"
              >
                <Send className="mr-1.5 h-4 w-4" />
                Submit Assessment
              </button>
            )}
          </div>
        </div>

        {/* Question Navigator Sidebar */}
        <div className="lg:w-64 flex-shrink-0">
          <div className="bg-card border border-border rounded-xl p-4 shadow-sm sticky top-24">
            <h3 className="font-semibold text-sm mb-4 text-foreground">Question Navigator</h3>

            {/* Status Legend */}
            <div className="grid grid-cols-2 gap-1.5 text-xs text-muted-foreground mb-4">
              <div className="flex items-center space-x-1.5">
                <span className="h-3 w-3 rounded-full bg-primary inline-block" aria-hidden="true" />
                <span>Answered</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <span className="h-3 w-3 rounded-full bg-border inline-block" aria-hidden="true" />
                <span>Unanswered</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <span className="h-3 w-3 rounded-full bg-amber-400 inline-block" aria-hidden="true" />
                <span>For Review</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <span className="h-3 w-3 rounded-full border-2 border-primary inline-block" aria-hidden="true" />
                <span>Current</span>
              </div>
            </div>

            {/* Grid of question numbers */}
            <div className="grid grid-cols-5 gap-1.5 mb-4">
              {quizPaper.map((q, idx) => {
                const status = getQuestionStatus(q);
                const isCurrent = idx === currentIndex;
                return (
                  <button
                    key={q.questionId}
                    onClick={() => setCurrentIndex(idx)}
                    aria-label={`Go to question ${q.questionOrder}${isCurrent ? " (current)" : ""}${status === "answered" ? ", answered" : ""}${status === "review" ? ", marked for review" : ""}`}
                    className={cn(
                      "h-9 w-full rounded-lg text-xs font-semibold border-2 transition-all duration-150 cursor-pointer",
                      isCurrent && "border-primary scale-110 shadow-sm z-10",
                      !isCurrent && status === "answered" && "border-transparent bg-primary text-primary-foreground",
                      !isCurrent && status === "answered-review" && "border-amber-400 bg-primary text-primary-foreground",
                      !isCurrent && status === "review" && "border-transparent bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
                      !isCurrent && status === "unanswered" && "border-border bg-background hover:bg-accent text-muted-foreground",
                    )}
                  >
                    {q.questionOrder}
                  </button>
                );
              })}
            </div>

            {/* Summary counts */}
            <div className="border-t border-border pt-3 space-y-1.5 text-xs text-muted-foreground">
              <div className="flex justify-between">
                <span>Answered</span>
                <span className="font-semibold text-foreground">{answeredCount} / {totalQuestions}</span>
              </div>
              <div className="flex justify-between">
                <span>Unanswered</span>
                <span className="font-semibold text-foreground">{unansweredCount}</span>
              </div>
              {markedCount > 0 && (
                <div className="flex justify-between">
                  <span>Marked for Review</span>
                  <span className="font-semibold text-amber-600">{markedCount}</span>
                </div>
              )}
            </div>

            {/* Submit button in sidebar for easy access */}
            <button
              onClick={() => setShowSubmitModal(true)}
              disabled={submitting}
              className="mt-4 w-full inline-flex items-center justify-center px-4 py-2 rounded-lg border border-transparent text-sm font-medium text-primary-foreground bg-primary hover:bg-primary/95 disabled:opacity-50 transition-colors cursor-pointer shadow-sm"
            >
              <Send className="mr-1.5 h-4 w-4" />
              Submit Assessment
            </button>
          </div>
        </div>
      </div>

      {/* Submit Confirmation Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="submit-modal-title">
          <div className="bg-card border border-border rounded-xl shadow-xl max-w-sm w-full mx-4 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 id="submit-modal-title" className="text-lg font-bold text-foreground">
                Submit Assessment?
              </h2>
              <button onClick={() => setShowSubmitModal(false)} className="text-muted-foreground hover:text-foreground cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3 mb-6">
              <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-950/30 rounded-lg border border-green-200 dark:border-green-900">
                <div className="flex items-center space-x-2 text-green-700 dark:text-green-400">
                  <CheckCircle className="h-5 w-5" />
                  <span className="text-sm font-medium">Answered</span>
                </div>
                <span className="font-bold text-green-700 dark:text-green-400">{answeredCount} / {totalQuestions}</span>
              </div>
              {unansweredCount > 0 && (
                <div className="flex items-center justify-between p-3 bg-amber-50 dark:bg-amber-950/30 rounded-lg border border-amber-200 dark:border-amber-900">
                  <div className="flex items-center space-x-2 text-amber-700 dark:text-amber-400">
                    <AlertTriangle className="h-5 w-5" />
                    <span className="text-sm font-medium">Unanswered</span>
                  </div>
                  <span className="font-bold text-amber-700 dark:text-amber-400">{unansweredCount}</span>
                </div>
              )}
              {markedCount > 0 && (
                <div className="flex items-center justify-between p-3 bg-yellow-50 dark:bg-yellow-950/30 rounded-lg border border-yellow-200 dark:border-yellow-900">
                  <div className="flex items-center space-x-2 text-yellow-700 dark:text-yellow-400">
                    <Flag className="h-5 w-5" />
                    <span className="text-sm font-medium">Marked for Review</span>
                  </div>
                  <span className="font-bold text-yellow-700 dark:text-yellow-400">{markedCount}</span>
                </div>
              )}
            </div>

            <p className="text-sm text-muted-foreground mb-6">
              Once submitted, you cannot change your answers. Are you sure you want to submit?
            </p>

            <div className="flex gap-3">
              <button
                onClick={() => setShowSubmitModal(false)}
                className="flex-1 px-4 py-2 rounded-lg border border-border text-sm font-medium hover:bg-accent transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="flex-1 px-4 py-2 rounded-lg border border-transparent text-sm font-medium text-primary-foreground bg-primary hover:bg-primary/95 disabled:opacity-50 transition-colors cursor-pointer"
              >
                {submitting ? "Submitting..." : "Submit"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Auto-submitted overlay */}
      {autoSubmitted && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="bg-card border border-border rounded-xl shadow-xl max-w-sm w-full mx-4 p-8 text-center">
            <Clock className="mx-auto h-16 w-16 text-destructive mb-4" />
            <h2 className="text-xl font-bold text-foreground mb-2">Time is Up!</h2>
            <p className="text-sm text-muted-foreground">Your assessment has been submitted automatically. Redirecting to results...</p>
          </div>
        </div>
      )}
    </div>
  );
}
