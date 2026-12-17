import { cookies } from "next/headers";
import { createHmac, randomBytes } from "node:crypto";
import { z } from "zod";
import { db } from "./db";
export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export const digest = (s: string) =>
  createHmac("sha256", process.env.AUTH_SECRET!).update(s).digest("hex");
export const cookieName = "sd-session";
const secure = () => process.env.AUTH_URL?.startsWith("https://");
export async function session() {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) return null;
  const row = await db.session.findUnique({ where: { hash: digest(token) } });
  return row && row.expiresAt > new Date() ? row : null;
}
export async function requireAdmin() {
  const s = await session();
  if (!s) throw new HttpError(401, "Sign in again.");
  return s.adminId;
}
export async function signIn(adminId: string) {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + 8 * 3600000);
  await db.$transaction([
    db.session.deleteMany({ where: { expiresAt: { lte: new Date() } } }),
    db.session.create({ data: { hash: digest(token), adminId, expiresAt } }),
    db.adminActivityLog.create({ data: { adminId, action: "Signed in" } }),
  ]);
  (await cookies()).set(cookieName, token, {
    httpOnly: true,
    secure: secure(),
    sameSite: "strict",
    path: "/",
    expires: expiresAt,
  });
}
export async function limit(
  req: Request,
  name: string,
  max: number,
  seconds: number,
  identity?: string,
) {
  const trusted = process.env.VERCEL || process.env.TRUST_PROXY === "true";
  const keyPart =
    identity ||
    (trusted
      ? req.headers
          .get(
            process.env.VERCEL ? "x-vercel-forwarded-for" : "x-forwarded-for",
          )
          ?.split(",")[0]
          ?.trim()
      : undefined) ||
    "shared";
  const window = seconds * 1000;
  const key = digest(
    name + ":" + keyPart + ":" + Math.floor(Date.now() / window),
  );
  // MySQL increments atomically, including concurrent first hits.
  const expires = new Date(Date.now() + window);
  await db.$executeRaw`INSERT INTO RateBucket (\`key\`, count, expiresAt) VALUES (${key}, 1, ${expires}) ON DUPLICATE KEY UPDATE count = count + 1`;
  const bucket = await db.rateBucket.findUniqueOrThrow({ where: { key } });
  if (Math.random() < 0.04)
    await db.rateBucket.deleteMany({
      where: { expiresAt: { lt: new Date() } },
    });
  if (bucket.count > max)
    throw new HttpError(429, "Too many requests. Please try again later.");
}
export function origin(req: Request) {
  if (req.headers.get("origin") !== new URL(process.env.AUTH_URL!).origin)
    throw new HttpError(403, "Origin not allowed.");
}
export async function json(req: Request) {
  if (!req.headers.get("content-type")?.startsWith("application/json"))
    throw new HttpError(415, "JSON required.");
  if (Number(req.headers.get("content-length")) > 100000)
    throw new HttpError(413, "Request too large.");
  const reader = req.body?.getReader();
  if (!reader) throw new HttpError(400, "Missing input.");
  let size = 0;
  const parts: Uint8Array[] = [];
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > 100000) {
      await reader.cancel();
      throw new HttpError(413, "Request too large.");
    }
    parts.push(value);
  }
  return JSON.parse(Buffer.concat(parts).toString("utf8"));
}
export const ok = (data: unknown, status = 200) =>
  Response.json(
    { data },
    { status, headers: { "Cache-Control": "private, no-store" } },
  );
export async function handle(run: () => Promise<Response>) {
  try {
    return await run();
  } catch (e) {
    const code = (e as { code?: string })?.code;
    const [status, error] =
      e instanceof HttpError
        ? [e.status, e.message]
        : e instanceof z.ZodError
          ? [
              400,
              "Check " +
                e.issues.map((i) => i.path.join(".") || "input").join(", "),
            ]
          : e instanceof SyntaxError
            ? [400, "Invalid input."]
            : code === "P2002"
              ? [409, "That value already exists."]
              : code === "P2025"
                ? [404, "Record not found."]
                : [500, "Request failed. Please try again."];
    if (status === 500)
      console.error("Request failed", code || "unexpected error");
    return Response.json({ error }, { status });
  }
}
