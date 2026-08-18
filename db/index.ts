import { drizzle } from "drizzle-orm/libsql";
import { createClient } from "@libsql/client";
import * as schema from "./schema";

const databaseUrl = process.env.TURSO_DATABASE_URL;
const authToken = process.env.TURSO_AUTH_TOKEN;

if (!databaseUrl) {
  // During build or local generation, if variables are missing, fallback or fail.
  // We'll fall back to an in-memory database or throw depending on configuration.
  console.warn("TURSO_DATABASE_URL is not set. Database operations will fail unless set.");
}

export const client = createClient({
  url: databaseUrl || "file:local.db",
  authToken: authToken,
});

export const db = drizzle(client, { schema });
export type DbType = typeof db;
