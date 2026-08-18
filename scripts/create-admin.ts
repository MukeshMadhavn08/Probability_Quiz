import { config } from "dotenv";

config({ path: ".env.local" });

async function main() {
  // Import these only AFTER .env.local has been loaded.
  const { db } = await import("../db");
  const { user } = await import("../db/schema");
  const { auth } = await import("../lib/auth");
  const { eq } = await import("drizzle-orm");

  const email = "admin@assessment.com";
  const password = "adminpassword123";

  console.log("TURSO_DATABASE_URL:", process.env.TURSO_DATABASE_URL);
  console.log("Creating production admin account...");

  const existing = await db
    .select()
    .from(user)
    .where(eq(user.email, email))
    .limit(1);

  if (existing.length > 0) {
    await db
      .update(user)
      .set({ role: "admin" })
      .where(eq(user.email, email));

    console.log("Existing account found.");
    console.log("Role changed to admin.");
    return;
  }

  const result = await auth.api.signUpEmail({
    body: {
      email,
      password,
      name: "System Admin",
    },
  });

  if (!result?.user?.id) {
    throw new Error("Failed to create admin account.");
  }

  await db
    .update(user)
    .set({ role: "admin" })
    .where(eq(user.id, result.user.id));

  console.log("Admin account created successfully.");
  console.log(`Email: ${email}`);
  console.log("Role: admin");
}

main()
  .catch((error) => {
    console.error("Failed:", error);
    process.exit(1);
  });