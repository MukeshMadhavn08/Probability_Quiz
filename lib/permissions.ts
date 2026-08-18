import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

/**
 * Retrieves the current user session on the server.
 */
export async function getSession() {
  try {
    const reqHeaders = await headers();
    return await auth.api.getSession({
      headers: reqHeaders,
    });
  } catch (error) {
    console.error("Error getting server session:", error);
    return null;
  }
}

/**
 * Requires a student session for Server Components (redirects to /login if unauthorized).
 */
export async function requireStudentPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }
  if (session.user.role !== "student") {
    redirect("/login?error=Unauthorized");
  }
  return session;
}

/**
 * Requires an admin session for Server Components (redirects to /login if unauthorized).
 */
export async function requireAdminPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }
  if (session.user.role !== "admin") {
    redirect("/login?error=Unauthorized");
  }
  return session;
}

/**
 * Verifies if the request is from an authenticated student for API routes.
 * Returns the user/session object or throws an error.
 */
export async function verifyStudentApi() {
  const session = await getSession();
  if (!session) {
    throw new Error("UNAUTHENTICATED");
  }
  if (session.user.role !== "student") {
    throw new Error("UNAUTHORIZED");
  }
  return session;
}

/**
 * Verifies if the request is from an authenticated admin for API routes.
 * Returns the user/session object or throws an error.
 */
export async function verifyAdminApi() {
  const session = await getSession();
  if (!session) {
    throw new Error("UNAUTHENTICATED");
  }
  if (session.user.role !== "admin") {
    throw new Error("UNAUTHORIZED");
  }
  return session;
}
