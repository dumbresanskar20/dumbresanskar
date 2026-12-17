import { z } from "zod";
import { db } from "@/lib/db";
import { nav } from "@/lib/forms";
import {
  digest,
  handle,
  origin,
  json,
  limit,
  ok,
  HttpError,
} from "@/lib/security";
export async function POST(req: Request) {
  return handle(async () => {
    origin(req);
    await limit(req, "analytics", 240, 60);
    const input = z
      .object({
        path: z.string().max(175),
        name: z.enum(["view", "resume"]),
        visitor: z.uuid(),
        referrer: z.enum(["direct", "search", "social", "internal", "other"]),
        consent: z.literal(true),
      })
      .parse(await json(req));
    if (
      !nav.some(([, p]) => p === input.path) &&
      !(
        /^\/projects\/[a-z0-9-]+$/.test(input.path) &&
        (await db.project.findFirst({
          where: { slug: input.path.slice(10), status: "PUBLISHED" },
        }))
      )
    )
      throw new HttpError(400, "Unknown page.");
    if (input.name === "resume") {
      if (
        !(await db.resume.findFirst({
          where: { status: "PUBLISHED", download: true, pdf: { not: null } },
        }))
      )
        throw new HttpError(404, "Unavailable.");
      await db.analyticsEvent.create({ data: { name: "resume" } });
    } else
      await db.pageView.create({
        data: {
          path: input.path,
          referrer: input.referrer,
          visitor: digest(input.visitor),
        },
      });
    return ok(true, 201);
  });
}
