import { db } from "@/lib/db";
import { stats } from "@/lib/stats";
import {
  handle,
  ok,
  requireAdmin,
  origin,
  limit,
  json,
  HttpError,
} from "@/lib/security";
import { list, save, remove } from "@/lib/content";
import { isKind, singles } from "@/lib/forms";
import { csvCell, validateFile } from "@/lib/files";
import { z } from "zod";
import { revalidateTag } from "next/cache";
import { v2 as cloud } from "cloudinary";
import { randomUUID } from "node:crypto";
type Context = { params: Promise<{ module: string }> };
export async function GET(req: Request, { params }: Context) {
  return handle(async () => {
    const adminId = await requireAdmin();
    const { module: m } = await params;
    if (m === "overview" || m === "analytics") return ok(await stats());
    if (m === "enquiries" || m === "export") {
      const u = new URL(req.url);
      const q = u.searchParams.get("q")?.slice(0, 100),
        filter = u.searchParams.get("state");
      const page = z.coerce
        .number()
        .min(1)
        .int()
        .max(100000)
        .parse(u.searchParams.get("page") || 1);
      const where = {
        ...(filter === "Unread"
          ? { unread: true }
          : filter
            ? { state: filter }
            : {}),
        ...(q
          ? {
              OR: [
                "name",
                "email",
                "company",
                "subject",
                "serviceName",
                "message",
              ].map((k) => ({ [k]: { contains: q } })),
            }
          : {}),
      };
      const rows = await db.contactEnquiry.findMany({
        where,
        orderBy: { createdAt: "desc" },
        ...(m === "export" ? {} : { take: 30, skip: (page - 1) * 30 }),
      });
      if (m === "enquiries")
        return ok({ rows, total: await db.contactEnquiry.count({ where }) });
      const fields = [
        "name",
        "email",
        "company",
        "serviceName",
        "subject",
        "message",
        "state",
        "createdAt",
      ] as const;
      await db.adminActivityLog.create({
        data: { adminId, action: "Exported enquiries" },
      });
      const content = [
        fields.join(","),
        ...rows.map((row) => fields.map((k) => csvCell(row[k])).join(",")),
      ].join("\r\n");
      return new Response(content, {
        headers: {
          "Content-Type": "text/csv;charset=utf-8",
          "Content-Disposition": "attachment; filename=enquiries.csv",
          "Cache-Control": "no-store",
        },
      });
    }
    if (!isKind(m)) throw new HttpError(404, "Unknown section.");
    return ok(await list(m, true));
  });
}
export async function POST(req: Request, { params }: Context) {
  return handle(async () => {
    origin(req);
    const adminId = await requireAdmin();
    const { module: m } = await params;
    if (m === "upload") {
      await limit(req, "uploads", 40, 600, adminId);
      if (
        !Number(req.headers.get("content-length")) ||
        Number(req.headers.get("content-length")) > 4100000
      )
        throw new HttpError(413, "Choose a file under 4 MB.");
      const file = (await req.formData()).get("file");
      if (!(file instanceof File)) throw new HttpError(400, "Select a file.");
      const { bytes, ext } = await validateFile(file);
      const {
        CLOUDINARY_CLOUD_NAME: cloud_name,
        CLOUDINARY_API_KEY: api_key,
        CLOUDINARY_API_SECRET: api_secret,
      } = process.env;
      if (!cloud_name || !api_key || !api_secret)
        throw new HttpError(503, "Configure Cloudinary before uploading.");
      cloud.config({ cloud_name, api_key, api_secret, secure: true });
      const key = "portfolio/" + randomUUID() + (ext === "pdf" ? ".pdf" : "");
      const url = await new Promise<string>((resolve, reject) =>
        cloud.uploader
          .upload_stream(
            {
              public_id: key,
              resource_type: ext === "pdf" ? "raw" : "image",
              overwrite: false,
            },
            (err, result) =>
              err || !result
                ? reject(new HttpError(502, "Storage rejected the file."))
                : resolve(result.secure_url),
          )
          .end(bytes),
      );
      await db.$transaction([
        db.mediaAsset.create({
          data: { key, url, kind: ext, size: bytes.length, adminId },
        }),
        db.adminActivityLog.create({
          data: { adminId, action: "Uploaded " + ext },
        }),
      ]);
      return ok(url, 201);
    }
    const { id, action, values } = z
      .object({
        id: z.string().min(1).max(190).optional(),
        action: z.enum(["save", "delete"]),
        values: z.record(z.string(), z.unknown()).default({}),
      })
      .parse(await json(req));
    if (action === "delete" && !id) throw new HttpError(400, "Missing ID.");
    const result = await db.$transaction(async (tx) => {
      let record;
      if (m === "enquiries" && id) {
        const where = { id };
        record =
          action === "delete"
            ? await tx.contactEnquiry.delete({ where })
            : await tx.contactEnquiry.update({
                where,
                data: z
                  .object({
                    state: z.enum([
                      "New",
                      "In progress",
                      "Resolved",
                      "Archived",
                    ]),
                    unread: z.boolean(),
                    notes: z.string().max(8000),
                  })
                  .parse(values),
              });
      } else if (isKind(m)) {
        if (singles.includes(m) && (!id || action === "delete"))
          throw new HttpError(400, "Edit the existing settings.");
        record =
          action === "delete"
            ? await remove(tx, m, id!)
            : await save(tx, m, values, id);
      } else throw new HttpError(404, "Unknown section.");
      await tx.adminActivityLog.create({
        data: {
          action:
            (action === "delete" ? "Deleted " : id ? "Updated " : "Created ") +
            m +
            " · " +
            record.id,
          adminId,
        },
      });
      return record.id;
    });
    revalidateTag("portfolio", { expire: 0 });
    return ok(result);
  });
}
