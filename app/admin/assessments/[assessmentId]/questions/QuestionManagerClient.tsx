"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Upload, Trash2, Edit, Check, X, FileText, AlertCircle } from "lucide-react";

type Question = {
  id: string;
  questionText: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctAnswer: string;
  marks: number;
  topic: string | null;
  difficulty: "easy" | "medium" | "hard";
  explanation: string | null;
};

export function QuestionManagerClient({
  assessmentId,
  assessmentTitle,
  initialQuestions,
}: {
  assessmentId: string;
  assessmentTitle: string;
  initialQuestions: Question[];
}) {
  const router = useRouter();
  const [questionsList, setQuestionsList] = useState<Question[]>(initialQuestions);
  const [showImportModal, setShowImportModal] = useState(false);
  const [importJson, setImportJson] = useState("");
  const [importError, setImportError] = useState<string | null>(null);
  const [editingQuestion, setEditingQuestion] = useState<Partial<Question> | null>(null);
  const [saving, setSaving] = useState(false);

  // Bulk Import Handler
  const handleBulkImport = async () => {
    setImportError(null);
    try {
      const parsed = JSON.parse(importJson);
      if (!Array.isArray(parsed)) {
        throw new Error("Import JSON must be an array of question objects");
      }

      const res = await fetch(`/api/admin/assessments/${assessmentId}/questions/import`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questions: parsed }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setShowImportModal(false);
        setImportJson("");
        router.refresh();
      } else {
        setImportError(data.error || "Failed to import questions");
      }
    } catch (e: any) {
      setImportError(e.message || "Invalid JSON format");
    }
  };

  // Delete Question Handler
  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this question?")) return;
    try {
      const res = await fetch(`/api/admin/questions/${id}`, { method: "DELETE" });
      if (res.ok) {
        router.refresh();
      }
    } catch (e) {
      alert("Error deleting question");
    }
  };

  // Save/Update Single Question
  const handleSaveQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingQuestion?.questionText || !editingQuestion.optionA || !editingQuestion.optionB || !editingQuestion.optionC || !editingQuestion.optionD) {
      alert("Please fill all required option fields");
      return;
    }
    setSaving(true);
    try {
      const isNew = !editingQuestion.id;
      const url = isNew
        ? `/api/admin/assessments/${assessmentId}/questions`
        : `/api/admin/questions/${editingQuestion.id}`;
      const method = isNew ? "POST" : "PUT";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingQuestion),
      });

      if (res.ok) {
        setEditingQuestion(null);
        router.refresh();
      } else {
        const err = await res.json();
        alert(err.error || "Failed to save question");
      }
    } catch (e) {
      alert("Network error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold">{assessmentTitle} — Question Bank</h2>
          <p className="text-xs text-muted-foreground mt-0.5">{questionsList.length} Total Questions in Pool</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowImportModal(true)}
            className="inline-flex items-center px-3 py-2 border border-border rounded-lg text-sm font-medium hover:bg-accent cursor-pointer"
          >
            <Upload className="mr-1.5 h-4 w-4" />
            Import JSON
          </button>
          <button
            onClick={() => setEditingQuestion({
              questionText: "",
              optionA: "",
              optionB: "",
              optionC: "",
              optionD: "",
              correctAnswer: "A",
              marks: 1,
              difficulty: "medium",
              topic: "Probability",
            })}
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/95 cursor-pointer"
          >
            <Plus className="mr-1.5 h-4 w-4" />
            Add Question
          </button>
        </div>
      </div>

      {/* Question Form Drawer / Modal */}
      {editingQuestion && (
        <form onSubmit={handleSaveQuestion} className="bg-card border border-primary/30 p-6 rounded-xl shadow-md mb-8 space-y-4">
          <div className="flex justify-between items-center border-b pb-3">
            <h3 className="font-bold text-base">{editingQuestion.id ? "Edit Question" : "Add New Question"}</h3>
            <button type="button" onClick={() => setEditingQuestion(null)} className="text-muted-foreground hover:text-foreground">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Question Text</label>
            <textarea
              required
              value={editingQuestion.questionText || ""}
              onChange={(e) => setEditingQuestion({ ...editingQuestion, questionText: e.target.value })}
              className="w-full border border-border rounded-md p-2 text-sm bg-background"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Option A</label>
              <input
                required
                value={editingQuestion.optionA || ""}
                onChange={(e) => setEditingQuestion({ ...editingQuestion, optionA: e.target.value })}
                className="w-full border border-border rounded-md p-2 text-sm bg-background"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Option B</label>
              <input
                required
                value={editingQuestion.optionB || ""}
                onChange={(e) => setEditingQuestion({ ...editingQuestion, optionB: e.target.value })}
                className="w-full border border-border rounded-md p-2 text-sm bg-background"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Option C</label>
              <input
                required
                value={editingQuestion.optionC || ""}
                onChange={(e) => setEditingQuestion({ ...editingQuestion, optionC: e.target.value })}
                className="w-full border border-border rounded-md p-2 text-sm bg-background"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Option D</label>
              <input
                required
                value={editingQuestion.optionD || ""}
                onChange={(e) => setEditingQuestion({ ...editingQuestion, optionD: e.target.value })}
                className="w-full border border-border rounded-md p-2 text-sm bg-background"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Correct Answer</label>
              <select
                value={editingQuestion.correctAnswer || "A"}
                onChange={(e) => setEditingQuestion({ ...editingQuestion, correctAnswer: e.target.value })}
                className="w-full border border-border rounded-md p-2 text-sm bg-background"
              >
                <option value="A">Option A</option>
                <option value="B">Option B</option>
                <option value="C">Option C</option>
                <option value="D">Option D</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Difficulty</label>
              <select
                value={editingQuestion.difficulty || "medium"}
                onChange={(e) => setEditingQuestion({ ...editingQuestion, difficulty: e.target.value as any })}
                className="w-full border border-border rounded-md p-2 text-sm bg-background"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Topic</label>
              <input
                value={editingQuestion.topic || ""}
                onChange={(e) => setEditingQuestion({ ...editingQuestion, topic: e.target.value })}
                className="w-full border border-border rounded-md p-2 text-sm bg-background"
                placeholder="e.g. Probability"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Marks</label>
              <input
                type="number"
                step="0.5"
                value={editingQuestion.marks || 1}
                onChange={(e) => setEditingQuestion({ ...editingQuestion, marks: parseFloat(e.target.value) })}
                className="w-full border border-border rounded-md p-2 text-sm bg-background"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setEditingQuestion(null)} className="px-4 py-2 border rounded-md text-sm">Cancel</button>
            <button type="submit" disabled={saving} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium">
              {saving ? "Saving..." : "Save Question"}
            </button>
          </div>
        </form>
      )}

      {/* Bulk Import Modal */}
      {showImportModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-border p-6 rounded-xl max-w-2xl w-full">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg">Bulk Import Questions (JSON)</h3>
              <button onClick={() => setShowImportModal(false)}><X className="h-5 w-5" /></button>
            </div>
            {importError && (
              <div className="p-3 bg-destructive/10 text-destructive rounded-lg text-sm mb-4 flex items-center gap-2">
                <AlertCircle className="h-4 w-4" />
                <span>{importError}</span>
              </div>
            )}
            <p className="text-xs text-muted-foreground mb-2">
              Paste a JSON array with properties: question, optionA, optionB, optionC, optionD, correctAnswer (&quot;A&quot;|&quot;B&quot;|&quot;C&quot;|&quot;D&quot;), marks, topic, difficulty.
            </p>
            <textarea
              rows={10}
              value={importJson}
              onChange={(e) => setImportJson(e.target.value)}
              className="w-full border border-border font-mono text-xs p-3 rounded-lg bg-background mb-4"
              placeholder={`[\n  {\n    "question": "What is P(A)?",\n    "optionA": "0.1",\n    "optionB": "0.5",\n    "optionC": "0.8",\n    "optionD": "1.0",\n    "correctAnswer": "B",\n    "marks": 1,\n    "topic": "Probability",\n    "difficulty": "easy"\n  }\n]`}
            />
            <div className="flex justify-end gap-2">
              <button onClick={() => setShowImportModal(false)} className="px-4 py-2 border rounded-md text-sm">Cancel</button>
              <button onClick={handleBulkImport} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium">Import</button>
            </div>
          </div>
        </div>
      )}

      {/* Question List Table */}
      <div className="space-y-4">
        {questionsList.map((q, idx) => (
          <div key={q.id} className="bg-card border border-border rounded-xl p-5 shadow-sm">
            <div className="flex justify-between items-start gap-4 mb-3">
              <div className="flex items-start space-x-3">
                <span className="font-bold text-sm text-muted-foreground mt-0.5">Q{idx + 1}.</span>
                <div>
                  <p className="font-semibold text-foreground text-sm sm:text-base">{q.questionText}</p>
                  <div className="flex gap-2 mt-1">
                    {q.topic && <span className="text-[10px] px-2 py-0.5 rounded bg-primary/10 text-primary font-semibold">{q.topic}</span>}
                    <span className="text-[10px] px-2 py-0.5 rounded bg-muted text-muted-foreground uppercase font-semibold">{q.difficulty}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-muted text-muted-foreground font-semibold">{q.marks} Mark(s)</span>
                  </div>
                </div>
              </div>
              <div className="flex gap-1 shrink-0">
                <button onClick={() => setEditingQuestion(q)} className="p-1.5 text-muted-foreground hover:text-foreground">
                  <Edit className="h-4 w-4" />
                </button>
                <button onClick={() => handleDelete(q.id)} className="p-1.5 text-muted-foreground hover:text-destructive">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pl-7 mt-3">
              {(["A", "B", "C", "D"] as const).map((optKey) => {
                const optVal = q[`option${optKey}` as keyof Question];
                const isCorrect = q.correctAnswer === optKey;
                return (
                  <div key={optKey} className={`p-2 rounded border ${isCorrect ? "bg-green-500/10 border-green-500/30 text-green-700 dark:text-green-400 font-semibold" : "border-border text-muted-foreground"}`}>
                    <span className="font-bold mr-1.5">{optKey}.</span>
                    {optVal}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
