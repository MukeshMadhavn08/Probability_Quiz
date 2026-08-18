import { z } from "zod";

export const signupSchema = z.object({
  studentId: z.string()
    .trim()
    .min(1, "Student ID is required.")
    .max(50, "Student ID must be under 50 characters."),
  name: z.string()
    .trim()
    .min(2, "Full Name must be at least 2 characters."),
  email: z.string()
    .trim()
    .min(1, "Email is required.")
    .email("Please enter a valid email address."),
  password: z.string()
    .min(8, "Password must contain at least 8 characters."),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match.",
  path: ["confirmPassword"],
});

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

export const assessmentSchema = z.object({
  title: z.string().trim().min(1, "Title is required."),
  subject: z.string().trim().min(1, "Subject is required."),
  description: z.string().trim().optional(),
  durationMinutes: z.coerce.number().int().positive("Duration must be a positive integer."),
  questionsPerAttempt: z.coerce.number().int().positive("Questions per attempt must be positive.").default(25),
  maxAttempts: z.coerce.number().int().positive("Max attempts must be positive.").default(1),
  randomizeQuestions: z.boolean().default(true),
  randomizeOptions: z.boolean().default(true),
  negativeMarking: z.boolean().default(false),
  negativeMarks: z.coerce.number().nonnegative("Negative marks must be non-negative.").default(0),
  showScore: z.boolean().default(true),
  showCorrectAnswers: z.boolean().default(false),
  showExplanations: z.boolean().default(false),
  status: z.enum(["draft", "published", "closed"]).default("draft"),
  startTime: z.string().nullable().optional(),
  endTime: z.string().nullable().optional(),
});

export const questionSchema = z.object({
  questionText: z.string().trim().min(1, "Question text is required."),
  optionA: z.string().trim().min(1, "Option A is required."),
  optionB: z.string().trim().min(1, "Option B is required."),
  optionC: z.string().trim().min(1, "Option C is required."),
  optionD: z.string().trim().min(1, "Option D is required."),
  correctAnswer: z.enum(["A", "B", "C", "D"], {
    message: "Correct answer must be A, B, C, or D.",
  }),
  marks: z.coerce.number().positive("Marks must be positive."),
  topic: z.string().trim().nullable().optional(),
  difficulty: z.enum(["easy", "medium", "hard"]).default("medium"),
  explanation: z.string().trim().nullable().optional(),
  imageUrl: z.string().trim().nullable().optional(),
});

export const bulkImportSchema = z.array(
  z.object({
    question: z.string().trim().min(1, "Question text is required."),
    optionA: z.string().trim().min(1, "Option A is required."),
    optionB: z.string().trim().min(1, "Option B is required."),
    optionC: z.string().trim().min(1, "Option C is required."),
    optionD: z.string().trim().min(1, "Option D is required."),
    correctAnswer: z.enum(["A", "B", "C", "D"]),
    marks: z.coerce.number().positive().default(1),
    topic: z.string().trim().optional(),
    difficulty: z.enum(["easy", "medium", "hard"]).default("medium"),
    explanation: z.string().trim().optional(),
  })
);
