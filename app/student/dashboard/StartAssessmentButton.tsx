"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Play } from "lucide-react";

export function StartAssessmentButton({ assessmentId }: { assessmentId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleStart = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to start this assessment?\nThe timer will start immediately and cannot be paused."
    );
    if (!confirmed) return;

    setLoading(true);
    try {
      const res = await fetch("/api/attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assessmentId }),
      });
      
      const data = await res.json();
      
      if (res.ok && data.success) {
        router.push(`/student/assessment/${data.attemptId}`);
        router.refresh();
      } else {
        alert(data.error || "Failed to start assessment. Please try again.");
      }
    } catch (err) {
      console.error("Error starting assessment:", err);
      alert("A network error occurred. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleStart}
      disabled={loading}
      className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-primary-foreground bg-primary hover:bg-primary/95 transition-colors shadow-sm disabled:opacity-50 cursor-pointer"
    >
      {loading ? (
        <>
          <Loader2 className="animate-spin mr-1.5 h-4 w-4" />
          Initializing...
        </>
      ) : (
        <>
          <Play className="mr-1.5 h-4 w-4 fill-current" />
          Start Assessment
        </>
      )}
    </button>
  );
}
