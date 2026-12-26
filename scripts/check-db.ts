import { db } from "@/lib/db";

try {
  if (!process.env.DATABASE_URL) throw new Error("missing URL");
  const [profiles, settings, projects] = await Promise.all([
    db.personalProfile.count({ where: { status: "PUBLISHED" } }),
    db.siteSettings.count({ where: { status: "PUBLISHED" } }),
    db.project.count({ where: { status: "PUBLISHED" } }),
  ]);
  if (!profiles || !settings) {
    console.error(
      "Missing published profile or site settings. Check the seed data.",
    );
    process.exitCode = 1;
  } else {
    console.log(`Portfolio database ready. Published projects: ${projects}.`);
  }
} catch (error) {
  const code = (error as { code?: string }).code;
  // Driver errors can contain connection details. Keep the output safe for CI.
  console.error(
    code === "P2021" || code === "P2022"
      ? "Portfolio schema missing or outdated. Check the database name and migrations."
      : "Database check failed. Verify DATABASE_URL, MYSQL_CA and network access.",
  );
  process.exitCode = 1;
} finally {
  await db.$disconnect();
}
