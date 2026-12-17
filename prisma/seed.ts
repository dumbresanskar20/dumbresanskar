import { db } from "@/lib/db";
import { kinds } from "@/lib/forms";
import { save } from "@/lib/content";
import data from "./data.json";
try {
  await db.$transaction(
    async (tx) => {
      const key = "portfolio-initial-v1";
      if (await tx.seedVersion.findUnique({ where: { key } })) {
        console.log("Already seeded. No changes.");
        return;
      }
      await tx.seedVersion.create({ data: { key } });
      for (const kind of kinds) {
        for (const [i, row] of data[kind].entries()) {
          await save(tx, kind, {
            status: "PUBLISHED",
            position: (i + 1) * 10,
            ...row,
          });
        }
      }
    },
    { timeout: 90000 },
  );
  console.log("Seed complete");
} finally {
  await db.$disconnect();
}
