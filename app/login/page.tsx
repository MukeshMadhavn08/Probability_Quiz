"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { signIn } from "@/lib/auth-client";
import { loginSchema } from "@/lib/validation";
import { GraduationCap, Loader2, AlertCircle } from "lucide-react";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isAdminView = searchParams.get("admin") === "true";
  
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    rememberMe: false,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
    setGeneralError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setGeneralError(null);
    setLoading(true);

    // 1. Zod Validation
    const validationResult = loginSchema.safeParse(formData);
    if (!validationResult.success) {
      const fieldErrors: Record<string, string> = {};
      validationResult.error.issues.forEach((err: any) => {
        if (err.path[0]) {
          fieldErrors[err.path[0] as string] = err.message;
        }
      });
      setErrors(fieldErrors);
      setLoading(false);
      return;
    }

    // 2. Call Better Auth Signin
    try {
      await signIn.email({
        email: formData.email.trim(),
        password: formData.password,
        rememberMe: formData.rememberMe,
      }, {
        onRequest: () => {
          setLoading(true);
        },
        onResponse: () => {
          setLoading(false);
        },
        onError: (ctx) => {
          setGeneralError(ctx.error.message || "Invalid email or password.");
        },
        onSuccess: async (ctx) => {
          // Redirect based on user role
          const userRole = (ctx.data.user as any).role;
          if (userRole === "admin") {
            router.push("/admin/dashboard");
          } else {
            router.push("/student/dashboard");
          }
          router.refresh();
        }
      });
    } catch (err: any) {
      setLoading(false);
      setGeneralError(err.message || "Failed to sign in. Please try again.");
    }
  };

  return (
    <div className="max-w-md w-full space-y-8 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 p-8 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-lg">
      {/* Title Branding */}
      <div className="text-center">
        <GraduationCap className="mx-auto h-12 w-12 text-primary" />
        <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100">
          {isAdminView ? "Admin Portal Login" : "Assessment Portal Login"}
        </h2>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          {isAdminView
            ? "Sign in to manage student records and assessments"
            : "Sign in to take exams and review your scores"}
        </p>
      </div>

      {generalError && (
        <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm flex items-center space-x-2">
          <AlertCircle className="h-5 w-5 flex-shrink-0" />
          <span>{generalError}</span>
        </div>
      )}

      {searchParams.get("error") === "Unauthorized" && (
        <div className="p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20 text-yellow-600 dark:text-yellow-400 text-sm flex items-center space-x-2">
          <AlertCircle className="h-5 w-5 flex-shrink-0" />
          <span>Access denied. Please log in with an authorized account.</span>
        </div>
      )}

      <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
        <div className="space-y-4 rounded-md shadow-sm">
          {/* Email */}
          <div>
            <label htmlFor="email" className="block text-sm font-semibold text-zinc-800 dark:text-zinc-200 mb-1">
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              className={`appearance-none block w-full px-3 py-2 border rounded-md shadow-sm placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary sm:text-sm bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 ${
                errors.email ? "border-destructive" : "border-zinc-300 dark:border-zinc-700"
              }`}
              placeholder="email@university.edu"
            />
            {errors.email && (
              <p className="mt-1 text-xs text-destructive">{errors.email}</p>
            )}
          </div>

          {/* Password */}
          <div>
            <label htmlFor="password" className="block text-sm font-semibold text-zinc-800 dark:text-zinc-200 mb-1">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              className={`appearance-none block w-full px-3 py-2 border rounded-md shadow-sm placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary sm:text-sm bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 ${
                errors.password ? "border-destructive" : "border-zinc-300 dark:border-zinc-700"
              }`}
              placeholder="••••••••"
            />
            {errors.password && (
              <p className="mt-1 text-xs text-destructive">{errors.password}</p>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <input
              id="rememberMe"
              name="rememberMe"
              type="checkbox"
              checked={formData.rememberMe}
              onChange={handleChange}
              className="h-4 w-4 text-primary focus:ring-primary border-zinc-300 dark:border-zinc-700 rounded"
            />
            <label htmlFor="rememberMe" className="ml-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300 select-none">
              Remember me
            </label>
          </div>

          <div className="text-sm">
            <button
              type="button"
              onClick={() => alert("Please contact system administrator to reset password.")}
              className="font-medium text-primary hover:underline hover:text-primary/90 cursor-pointer"
            >
              Forgot password?
            </button>
          </div>
        </div>

        <div>
          <button
            type="submit"
            disabled={loading}
            className="group relative w-full flex justify-center py-2.5 px-4 border border-transparent text-sm font-semibold rounded-md text-primary-foreground bg-primary hover:bg-primary/95 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50 transition-colors cursor-pointer shadow-sm"
          >
            {loading ? (
              <Loader2 className="animate-spin h-5 w-5" />
            ) : (
              "Sign In"
            )}
          </button>
        </div>
      </form>

      <div className="text-center mt-4">
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Don&apos;t have an account?{" "}
          <Link href="/signup" className="font-semibold text-primary hover:underline">
            Create Account
          </Link>
        </p>
        <div className="mt-4 border-t border-zinc-200 dark:border-zinc-800 pt-4">
          <Link
            href={isAdminView ? "/login" : "/login?admin=true"}
            className="text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-primary transition-colors"
          >
            {isAdminView ? "Switch to Student Login" : "Switch to Admin Login"}
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="flex flex-col flex-1 items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-zinc-50 dark:bg-zinc-950">
      <Suspense fallback={<div className="p-8 text-center text-sm text-muted-foreground">Loading login form...</div>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
