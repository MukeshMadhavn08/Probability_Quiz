"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, BookOpen, Loader2, Plus } from "lucide-react";

export default function NewAssessmentPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: "",
    subject: "Probability & Statistics",
    description: "",
    durationMinutes: 30,
    questionsPerAttempt: 25,
    maxAttempts: 1,
    randomizeQuestions: true,
    randomizeOptions: true,
    negativeMarking: false,
    negativeMarks: 0,
    status: "published", // Default to published so students see it immediately
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : type === "number" ? parseFloat(value) || 0 : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/admin/assessments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        // Redirect to question manager for the newly created assessment
        router.push(`/admin/assessments/${data.id}/questions`);
        router.refresh();
      } else {
        setError(data.error || "Failed to create assessment.");
        setLoading(false);
      }
    } catch (err: any) {
      setError(err.message || "Network error. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 flex-1">
      <Link href="/admin/assessments" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="mr-1.5 h-4 w-4" />
        Back to Assessments
      </Link>

      <div className="bg-card border border-border rounded-xl p-6 sm:p-8 shadow-sm">
        <div className="flex items-center space-x-3 mb-6 border-b border-border pb-4">
          <div className="p-2.5 bg-primary/10 text-primary rounded-lg">
            <BookOpen className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Create New Assessment</h1>
            <p className="text-sm text-muted-foreground">Configure settings and exam parameters</p>
          </div>
        </div>

        {error && (
          <div className="p-3 mb-6 bg-destructive/10 border border-destructive/20 text-destructive text-sm rounded-lg">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-foreground mb-1">Assessment Title *</label>
            <input
              required
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g. Midterm Assessment: Probability Distributions"
              className="w-full px-3 py-2 border border-border rounded-lg text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-foreground mb-1">Subject / Course *</label>
              <input
                required
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                placeholder="e.g. Probability & Statistics"
                className="w-full px-3 py-2 border border-border rounded-lg text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-foreground mb-1">Initial Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-border rounded-lg text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="published">Published (Visible to students)</option>
                <option value="draft">Draft (Hidden)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-foreground mb-1">Description (Optional)</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={3}
              placeholder="Provide instructions or background context for students..."
              className="w-full px-3 py-2 border border-border rounded-lg text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-semibold text-foreground mb-1">Duration (Minutes)</label>
              <input
                type="number"
                min="1"
                required
                name="durationMinutes"
                value={formData.durationMinutes}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-border rounded-lg text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-foreground mb-1">Questions Per Attempt</label>
              <input
                type="number"
                min="1"
                required
                name="questionsPerAttempt"
                value={formData.questionsPerAttempt}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-border rounded-lg text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-foreground mb-1">Max Attempts</label>
              <input
                type="number"
                min="1"
                required
                name="maxAttempts"
                value={formData.maxAttempts}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-border rounded-lg text-sm bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          <div className="space-y-3 border-t border-border pt-4">
            <h3 className="text-sm font-bold text-foreground">Randomization & Security Options</h3>

            <div className="flex items-center space-x-3">
              <input
                type="checkbox"
                id="randomizeQuestions"
                name="randomizeQuestions"
                checked={formData.randomizeQuestions}
                onChange={handleChange}
                className="h-4 w-4 text-primary rounded border-border"
              />
              <label htmlFor="randomizeQuestions" className="text-sm font-medium text-foreground select-none">
                Randomize Question Order (Each student gets a unique selection &amp; order)
              </label>
            </div>

            <div className="flex items-center space-x-3">
              <input
                type="checkbox"
                id="randomizeOptions"
                name="randomizeOptions"
                checked={formData.randomizeOptions}
                onChange={handleChange}
                className="h-4 w-4 text-primary rounded border-border"
              />
              <label htmlFor="randomizeOptions" className="text-sm font-medium text-foreground select-none">
                Randomize Option Order (Rearrange A, B, C, D choices per question)
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-border pt-6">
            <Link href="/admin/assessments" className="px-4 py-2 border border-border rounded-lg text-sm font-medium hover:bg-accent">
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center px-5 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-bold hover:bg-primary/95 disabled:opacity-50 transition-colors shadow-sm"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Plus className="mr-1.5 h-4 w-4" />
                  Create Assessment &amp; Add Questions
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
