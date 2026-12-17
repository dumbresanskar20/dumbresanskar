import { cache } from "react";
import { unstable_cache } from "next/cache";
import { list } from "./content";
import type { Kind, Row } from "./forms";
import { db } from "./db";
export const read = cache((kind: Kind) =>
  unstable_cache(() => list(kind), ["content-v1", kind], {
    tags: ["portfolio"],
    revalidate: 300,
  })(),
);
export const one = cache(
  async (kind: Kind) => (await read(kind))[0] as Row | undefined,
);
export const photo = cache(async (section: string) =>
  (await read("profileImage")).find((p) => p.section === section),
);
export const contactEmail = cache(async () =>
  (await one("siteSettings"))?.contactVisible
    ? (
        await db.personalProfile.findFirst({
          where: { status: "PUBLISHED" },
          orderBy: { position: "asc" },
          select: { email: true },
        })
      )?.email
    : undefined,
);
