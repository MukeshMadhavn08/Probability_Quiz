"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export function AssessmentActions({
  assessmentId,
  currentStatus,
}: {
  assessmentId: string;
  currentStatus: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleStatusChange = async (newStatus: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/assessments/${assessmentId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        router.refresh();
      } else {
        const err = await res.json();
        alert(err.error || "Failed to update status");
      }
    } catch (e) {
      alert("Network error");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />;

  return (
    <div className="flex items-center space-x-1">
      {currentStatus === "draft" && (
        <button
          onClick={() => handleStatusChange("published")}
          className="px-2 py-1 text-xs font-medium rounded bg-green-500/10 text-green-600 hover:bg-green-500/20"
        >
          Publish
        </button>
      )}
      {currentStatus === "published" && (
        <>
          <button
            onClick={() => handleStatusChange("draft")}
            className="px-2 py-1 text-xs font-medium rounded bg-zinc-500/10 text-zinc-600 hover:bg-zinc-500/20"
          >
            Unpublish
          </button>
          <button
            onClick={() => handleStatusChange("closed")}
            className="px-2 py-1 text-xs font-medium rounded bg-red-500/10 text-red-600 hover:bg-red-500/20"
          >
            Close
          </button>
        </>
      )}
      {currentStatus === "closed" && (
        <button
          onClick={() => handleStatusChange("published")}
          className="px-2 py-1 text-xs font-medium rounded bg-green-500/10 text-green-600 hover:bg-green-500/20"
        >
          Re-open
        </button>
      )}
    </div>
  );
}
