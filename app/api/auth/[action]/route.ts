import { cookies } from "next/headers";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { login, password } from "@/lib/forms";
import { db } from "@/lib/db";
import {
  origin,
  handle,
  ok,
  json,
  limit,
  signIn,
  requireAdmin,
  session,
  cookieName,
  HttpError,
} from "@/lib/security";
export async function POST(
  req: Request,
  { params }: { params: Promise<{ action: string }> },
) {
  return handle(async () => {
    origin(req);
    const { action } = await params;
    if (action === "login") {
      await limit(req, "login", 10, 900);
      const input = login.parse(await json(req));
      const email = input.email.toLowerCase();
      await limit(req, "account", 8, 900, email);
      const user = await db.adminUser.findUnique({ where: { email } });
      const valid = user
        ? await bcrypt.compare(input.password, user.passwordHash)
        : await bcrypt.hash(input.password, 12).then(() => false);
      if (!user || !valid)
        throw new HttpError(401, "Incorrect email or password.");
      await signIn(user.id);
    } else if (action === "logout") {
      const s = await session();
      if (s) await db.session.deleteMany({ where: { hash: s.hash } });
      (await cookies()).delete(cookieName);
    } else if (action === "password") {
      const adminId = await requireAdmin();
      await limit(req, "change", 5, 900, adminId);
      const input = z
        .object({ current: z.string().max(100), password })
        .parse(await json(req));
      const user = await db.adminUser.findUniqueOrThrow({
        where: { id: adminId },
      });
      if (!(await bcrypt.compare(input.current, user.passwordHash)))
        throw new HttpError(403, "Incorrect current password.");
      const passwordHash = await bcrypt.hash(input.password, 12);
      await db.$transaction([
        db.adminUser.update({ where: { id: adminId }, data: { passwordHash } }),
        db.session.deleteMany({ where: { adminId } }),
        db.adminActivityLog.create({
          data: { adminId, action: "Password changed. Sessions revoked." },
        }),
      ]);
      (await cookies()).delete(cookieName);
    } else throw new HttpError(404, "Unknown action.");
    return ok(true);
  });
}
