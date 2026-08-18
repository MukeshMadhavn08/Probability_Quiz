import { config } from "dotenv";
import { createClient } from "@libsql/client";
import { readFileSync } from "fs";

config({ path: ".env.local" });

const databaseUrl = process.env.TURSO_DATABASE_URL;
const authToken = process.env.TURSO_AUTH_TOKEN;

if (!databaseUrl) {
  throw new Error("TURSO_DATABASE_URL is not set in .env.local");
}

if (!authToken) {
  throw new Error("TURSO_AUTH_TOKEN is not set in .env.local");
}

const client = createClient({
  url: databaseUrl,
  authToken,
});

const migrationPath = "drizzle/migrations/0000_chemical_warbird.sql";

const migration = readFileSync(migrationPath, "utf8");

const statements = migration
  .split("--> statement-breakpoint")
  .map((statement) => statement.trim())
  .filter(Boolean);

async function main() {
  console.log("Connecting to Turso...");
  console.log(`Database: ${databaseUrl}`);

  console.log(`Applying ${statements.length} SQL statements...`);

  for (let i = 0; i < statements.length; i++) {
    const statement = statements[i];

    console.log(`Applying statement ${i + 1}/${statements.length}...`);

    try {
      await client.execute(statement);
    } catch (error) {
      console.error(`Failed at statement ${i + 1}:`);
      console.error(statement);
      throw error;
    }
  }

  console.log("");
  console.log("=================================");
  console.log("Turso schema applied successfully");
  console.log("=================================");
}

main()
  .catch((error) => {
    console.error("");
    console.error("Schema migration failed:");
    console.error(error);
    process.exit(1);
  })
  .finally(() => {
    client.close();
  });