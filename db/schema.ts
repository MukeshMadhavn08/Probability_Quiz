import { sqliteTable, text, integer, real, index, uniqueIndex } from "drizzle-orm/sqlite-core";
import { relations } from "drizzle-orm";

// ==========================================
// BETTER AUTH CORE TABLES
// ==========================================

export const user = sqliteTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: integer("emailVerified", { mode: "boolean" }).notNull(),
  image: text("image"),
  createdAt: integer("createdAt", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updatedAt", { mode: "timestamp" }).notNull(),
  
  // Custom user fields
  studentId: text("studentId").unique(), // Required & unique for students, null for admins
  role: text("role").$type<"student" | "admin" >().default("student").notNull(),
}, (table) => ({
  studentIdIdx: uniqueIndex("user_student_id_idx").on(table.studentId),
  emailIdx: uniqueIndex("user_email_idx").on(table.email),
}));

export const session = sqliteTable("session", {
  id: text("id").primaryKey(),
  expiresAt: integer("expiresAt", { mode: "timestamp" }).notNull(),
  token: text("token").notNull().unique(),
  createdAt: integer("createdAt", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updatedAt", { mode: "timestamp" }).notNull(),
  ipAddress: text("ipAddress"),
  userAgent: text("userAgent"),
  userId: text("userId").notNull().references(() => user.id, { onDelete: "cascade" }),
});

export const account = sqliteTable("account", {
  id: text("id").primaryKey(),
  accountId: text("accountId").notNull(),
  providerId: text("providerId").notNull(),
  userId: text("userId").notNull().references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("accessToken"),
  refreshToken: text("refreshToken"),
  idToken: text("idToken"),
  accessTokenExpiresAt: integer("accessTokenExpiresAt", { mode: "timestamp" }),
  refreshTokenExpiresAt: integer("refreshTokenExpiresAt", { mode: "timestamp" }),
  scope: text("scope"),
  password: text("password"),
  issuer: text("issuer"),
  createdAt: integer("createdAt", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updatedAt", { mode: "timestamp" }).notNull(),
});

export const verification = sqliteTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: integer("expiresAt", { mode: "timestamp" }).notNull(),
  createdAt: integer("createdAt", { mode: "timestamp" }),
  updatedAt: integer("updatedAt", { mode: "timestamp" }),
});

// ==========================================
// ASSESSMENT PORTAL TABLES
// ==========================================

export const assessments = sqliteTable("assessments", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  subject: text("subject").notNull(),
  description: text("description"),
  durationMinutes: integer("duration_minutes").notNull(),
  questionsPerAttempt: integer("questions_per_attempt").default(25).notNull(),
  maxAttempts: integer("max_attempts").default(1).notNull(),
  randomizeQuestions: integer("randomize_questions", { mode: "boolean" }).default(true).notNull(),
  randomizeOptions: integer("randomize_options", { mode: "boolean" }).default(true).notNull(),
  negativeMarking: integer("negative_marking", { mode: "boolean" }).default(false).notNull(),
  negativeMarks: real("negative_marks").default(0.0).notNull(),
  showScore: integer("show_score", { mode: "boolean" }).default(true).notNull(),
  showCorrectAnswers: integer("show_correct_answers", { mode: "boolean" }).default(false).notNull(),
  showExplanations: integer("show_explanations", { mode: "boolean" }).default(false).notNull(),
  status: text("status").$type<"draft" | "published" | "closed">().default("draft").notNull(),
  startTime: integer("start_time", { mode: "timestamp" }),
  endTime: integer("end_time", { mode: "timestamp" }),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const questions = sqliteTable("questions", {
  id: text("id").primaryKey(),
  assessmentId: text("assessment_id").notNull().references(() => assessments.id, { onDelete: "cascade" }),
  questionText: text("question_text").notNull(),
  optionA: text("option_a").notNull(),
  optionB: text("option_b").notNull(),
  optionC: text("option_c").notNull(),
  optionD: text("option_d").notNull(),
  correctAnswer: text("correct_answer").notNull(), // "A", "B", "C", "D"
  marks: real("marks").default(1.0).notNull(),
  topic: text("topic"),
  difficulty: text("difficulty").$type<"easy" | "medium" | "hard">().default("medium").notNull(),
  questionOrder: integer("question_order"),
  explanation: text("explanation"),
  imageUrl: text("image_url"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
}, (table) => ({
  assessmentIdIdx: index("questions_assessment_id_idx").on(table.assessmentId),
}));

export const attempts = sqliteTable("attempts", {
  id: text("id").primaryKey(),
  studentId: text("student_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  assessmentId: text("assessment_id").notNull().references(() => assessments.id, { onDelete: "cascade" }),
  startedAt: integer("started_at", { mode: "timestamp" }).notNull(),
  expiresAt: integer("expiresAt", { mode: "timestamp" }).notNull(),
  submittedAt: integer("submitted_at", { mode: "timestamp" }),
  status: text("status").$type<"in_progress" | "submitted" | "auto_submitted" | "expired">().default("in_progress").notNull(),
  score: real("score"),
  maximumScore: real("maximum_score"),
  percentage: real("percentage"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
}, (table) => ({
  studentIdIdx: index("attempts_student_id_idx").on(table.studentId),
  assessmentIdIdx: index("attempts_assessment_id_idx").on(table.assessmentId),
}));

export const attemptQuestions = sqliteTable("attempt_questions", {
  id: text("id").primaryKey(),
  attemptId: text("attempt_id").notNull().references(() => attempts.id, { onDelete: "cascade" }),
  questionId: text("question_id").notNull().references(() => questions.id, { onDelete: "cascade" }),
  questionOrder: integer("question_order").notNull(),
  optionOrder: text("option_order").notNull(), // JSON string array, e.g. '["C", "A", "D", "B"]'
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
}, (table) => ({
  attemptIdIdx: index("attempt_questions_attempt_id_idx").on(table.attemptId),
}));

export const answers = sqliteTable("answers", {
  id: text("id").primaryKey(),
  attemptId: text("attempt_id").notNull().references(() => attempts.id, { onDelete: "cascade" }),
  questionId: text("question_id").notNull().references(() => questions.id, { onDelete: "cascade" }),
  selectedAnswer: text("selected_answer"), // "A", "B", "C", "D" (the displayed option letter selected)
  isCorrect: integer("is_correct", { mode: "boolean" }), // computed on grading
  marksAwarded: real("marks_awarded"), // computed on grading
  answeredAt: integer("answered_at", { mode: "timestamp" }),
  updatedAt: integer("updated_at", { mode: "timestamp" }),
}, (table) => ({
  attemptIdIdx: index("answers_attempt_id_idx").on(table.attemptId),
  questionIdIdx: index("answers_question_id_idx").on(table.questionId),
}));

// ==========================================
// DRIZZLE RELATIONS (For convenient queries)
// ==========================================

export const userRelations = relations(user, ({ many }) => ({
  sessions: many(session),
  accounts: many(account),
  attempts: many(attempts),
}));

export const sessionRelations = relations(session, ({ one }) => ({
  user: one(user, { fields: [session.userId], references: [user.id] }),
}));

export const accountRelations = relations(account, ({ one }) => ({
  user: one(user, { fields: [account.userId], references: [user.id] }),
}));

export const assessmentsRelations = relations(assessments, ({ many }) => ({
  questions: many(questions),
  attempts: many(attempts),
}));

export const questionsRelations = relations(questions, ({ one, many }) => ({
  assessment: one(assessments, { fields: [questions.assessmentId], references: [assessments.id] }),
  attemptQuestions: many(attemptQuestions),
  answers: many(answers),
}));

export const attemptsRelations = relations(attempts, ({ one, many }) => ({
  student: one(user, { fields: [attempts.studentId], references: [user.id] }),
  assessment: one(assessments, { fields: [attempts.assessmentId], references: [assessments.id] }),
  attemptQuestions: many(attemptQuestions),
  answers: many(answers),
}));

export const attemptQuestionsRelations = relations(attemptQuestions, ({ one }) => ({
  attempt: one(attempts, { fields: [attemptQuestions.attemptId], references: [attempts.id] }),
  question: one(questions, { fields: [attemptQuestions.questionId], references: [questions.id] }),
}));

export const answersRelations = relations(answers, ({ one }) => ({
  attempt: one(attempts, { fields: [answers.attemptId], references: [attempts.id] }),
  question: one(questions, { fields: [answers.questionId], references: [questions.id] }),
}));
