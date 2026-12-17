import { db } from "./db";
import type { Prisma } from "@/generated/prisma/client";
import { type Kind, type Row, fieldNames, lines, prepare } from "./forms";
type Connection = Prisma.TransactionClient;
// One repository boundary for the allowlisted, consistently ordered CMS tables.
type Table = {
  findMany: (opts: object) => Promise<Record<string, unknown>[]>;
  create: (opts: object) => Promise<{ id: string }>;
  update: (opts: object) => Promise<{ id: string }>;
  delete: (opts: object) => Promise<{ id: string }>;
};
const table = (kind: Kind, tx: Connection) => tx[kind] as unknown as Table;
const named = (name: string) => ({
  connectOrCreate: { where: { name }, create: { name } },
});
export function relationData(
  kind: Kind,
  raw: Record<string, unknown>,
  editing = false,
) {
  const input = prepare(kind, raw);
  const data: Record<string, unknown> = Object.fromEntries(
    Object.entries(input).map(([k, v]) => [k, v === "" ? null : v]),
  );
  if (input.category) data.category = named(String(input.category));
  if (kind === "project") {
    for (const key of ["gallery", "features", "technologies"]) {
      const values = lines(input[key] as string);
      const distinct =
        key === "technologies"
          ? values.filter(
              (s, i) =>
                values.findIndex((v) => v.toLowerCase() === s.toLowerCase()) ===
                i,
            )
          : values;
      data[key] = {
        ...(editing ? { deleteMany: {} } : {}),
        create: distinct.map((value, position) =>
          key === "technologies"
            ? { position, technology: named(value) }
            : { position, value },
        ),
      };
    }
  }
  return data;
}
export async function save(
  tx: Connection,
  kind: Kind,
  raw: Record<string, unknown>,
  id?: string,
) {
  const data = relationData(kind, raw, !!id);
  return id
    ? table(kind, tx).update({ where: { id }, data })
    : table(kind, tx).create({ data });
}
export const remove = (tx: Connection, kind: Kind, id: string) =>
  table(kind, tx).delete({ where: { id } });
export async function list(
  kind: Kind,
  admin = false,
  where: object = {},
  limit?: number,
  skip = 0,
  desc = false,
): Promise<Row[]> {
  const byPosition = { orderBy: { position: "asc" } };
  const records = await table(kind, db).findMany({
    where: { ...where, ...(!admin ? { status: "PUBLISHED" } : {}) },
    take: limit,
    skip,
    orderBy: [{ position: desc ? "desc" : "asc" }, { id: "asc" }],
    include: {
      ...(fieldNames(kind).includes("category") ? { category: true } : {}),
      ...(kind === "project"
        ? {
            features: byPosition,
            gallery: byPosition,
            technologies: { ...byPosition, include: { technology: true } },
          }
        : {}),
    },
  });
  return records.map((record) => {
    const item: Record<string, unknown> = { id: record.id };
    for (const field of fieldNames(kind)) {
      const v = record[field];
      if (field === "category") item.category = (v as { name: string }).name;
      else if (Array.isArray(v))
        item[field] = v.map((x) => x.technology?.name ?? x.value).join("\n");
      else if (v !== null) item[field] = v;
    }
    if (!admin && kind === "personalProfile") delete item.email;
    return item as Row;
  });
}
