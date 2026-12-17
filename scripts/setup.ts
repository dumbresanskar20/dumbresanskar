import { db } from "@/lib/db";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { password } from "@/lib/forms";
const email = z.email().parse(process.env.ADMIN_EMAIL).toLowerCase();
const initial = password.parse(process.env.ADMIN_INITIAL_PASSWORD);
try {
  const passwordHash = await bcrypt.hash(initial, 12);
  await db.adminUser.create({ data: { email, passwordHash } });
  console.log("Administrator created. Remove the bootstrap variables now.");
} catch {
  console.error(
    "Cannot create administrator. Check migrations, database connection and duplicate email.",
  );
  process.exitCode = 1;
} finally {
  await db.$disconnect();
}
