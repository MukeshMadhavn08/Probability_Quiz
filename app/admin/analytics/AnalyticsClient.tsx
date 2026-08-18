"use client";

import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell
} from "recharts";
import { BarChart3, HelpCircle, Award, Percent } from "lucide-react";

type ScoreDistribution = {
  range: string;
  count: number;
};

type QuestionPerformance = {
  id: string;
  questionText: string;
  topic: string | null;
  timesAsked: number;
  correctCount: number;
  incorrectCount: number;
  accuracy: number;
};

export function AnalyticsClient({
  scoreDist,
  questionStats,
}: {
  scoreDist: ScoreDistribution[];
  questionStats: QuestionPerformance[];
}) {
  return (
    <div className="space-y-8">
      {/* Score Distribution Chart */}
      <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
        <h2 className="text-lg font-bold text-foreground mb-1 flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-primary" />
          Score Distribution (%)
        </h2>
        <p className="text-xs text-muted-foreground mb-6">Percentage breakdown of completed student attempts</p>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={scoreDist} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
              <XAxis dataKey="range" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  borderColor: "hsl(var(--border))",
                  borderRadius: "0.5rem",
                  fontSize: "12px",
                }}
              />
              <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]}>
                {scoreDist.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={
                      index >= 4 ? "#10b981" : index >= 2 ? "#3b82f6" : "#f59e0b"
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Question Performance Analysis */}
      <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
        <div className="p-6 border-b border-border">
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-primary" />
            Question-wise Accuracy Analysis
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Identify difficult or confusing questions based on student attempt performance
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-xs text-muted-foreground uppercase">
                <th className="text-left px-6 py-3">Question</th>
                <th className="text-left px-4 py-3 hidden sm:table-cell">Topic</th>
                <th className="text-center px-4 py-3">Asked</th>
                <th className="text-center px-4 py-3 text-green-600">Correct</th>
                <th className="text-center px-4 py-3 text-red-500">Incorrect</th>
                <th className="text-center px-4 py-3">Accuracy</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {questionStats.map((q) => (
                <tr key={q.id} className="hover:bg-accent/50 transition-colors">
                  <td className="px-6 py-3 font-medium text-foreground max-w-xs truncate">
                    {q.questionText}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground text-xs hidden sm:table-cell">
                    {q.topic || "General"}
                  </td>
                  <td className="px-4 py-3 text-center font-semibold">{q.timesAsked}</td>
                  <td className="px-4 py-3 text-center font-bold text-green-600">{q.correctCount}</td>
                  <td className="px-4 py-3 text-center font-bold text-red-500">{q.incorrectCount}</td>
                  <td className="px-4 py-4 text-center">
                    <div className="flex items-center justify-center space-x-2">
                      <div className="w-16 bg-muted rounded-full h-2 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            q.accuracy >= 75 ? "bg-green-500" : q.accuracy >= 50 ? "bg-yellow-500" : "bg-red-500"
                          }`}
                          style={{ width: `${q.accuracy}%` }}
                        />
                      </div>
                      <span className="font-bold text-xs">{q.accuracy}%</span>
                    </div>
                  </td>
                </tr>
              ))}
              {questionStats.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-muted-foreground text-sm">
                    No attempt data recorded yet to compute question analytics.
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
