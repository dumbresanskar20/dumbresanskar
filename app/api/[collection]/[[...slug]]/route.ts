import { list } from "@/lib/content";
import { handle, ok, HttpError } from "@/lib/security";
import { z } from "zod";
const map = {
  projects: "project",
  skills: "skill",
  services: "service",
  certifications: "certificate",
  achievements: "achievement",
} as const;
export async function GET(
  req: Request,
  { params }: { params: Promise<{ collection: string; slug?: string[] }> },
) {
  return handle(async () => {
    const { collection, slug } = await params;
    if (
      !Object.hasOwn(map, collection) ||
      (slug && (collection !== "projects" || slug.length !== 1))
    )
      throw new HttpError(404, "Not found.");
    const kind = map[collection as keyof typeof map];
    const { page, size, category, sort } = z
      .object({
        page: z.coerce.number().int().min(1).max(10000).default(1),
        size: z.coerce.number().int().min(1).max(100).default(20),
        category: z.string().max(190).optional(),
        sort: z.enum(["asc", "desc"]).default("asc"),
      })
      .parse(Object.fromEntries(new URL(req.url).searchParams));
    const result = await list(
      kind,
      false,
      slug
        ? { slug: slug[0] }
        : category && kind !== "service"
          ? { category: { name: category } }
          : {},
      size,
      (page - 1) * size,
      sort === "desc",
    );
    if (slug && !result.length) throw new HttpError(404, "Project not found.");
    return ok(slug ? result[0] : result);
  });
}
