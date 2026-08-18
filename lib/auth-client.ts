import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  // baseURL must match the server URL. During build and runtime, it checks env or falls back.
  baseURL: typeof window !== "undefined" ? window.location.origin : "http://localhost:3000",
});
export const { signUp, signIn, signOut, useSession } = authClient;
