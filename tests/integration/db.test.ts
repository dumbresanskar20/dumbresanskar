import { it, expect, afterAll } from "vitest";
import { db } from "@/lib/db";
import { save, list } from "@/lib/content";
import { randomUUID } from "node:crypto";
const enabled =
  !!process.env.DATABASE_URL && process.env.E2E_WRITE_TESTS === "true";
it.skipIf(!enabled)(
  "persists drafts privately, publishes and cleans up relations",
  async () => {
    const slug = "integration-" + randomUUID();
    const values = {
      title: "Test record",
      slug,
      category: "Educational Website",
      features: "First\nSecond",
      technologies: "React",
    };
    const { id } = await save(db, "project", values);
    try {
      expect(await list("project", false, { id })).toHaveLength(0);
      await save(db, "project", { ...values, status: "PUBLISHED" }, id);
      expect((await list("project", false, { id }))[0]).toMatchObject({
        features: values.features,
        technologies: "React",
      });
    } finally {
      await db.project.delete({ where: { id } });
    }
    expect(await db.projectFeature.count({ where: { projectId: id } })).toBe(0);
  },
);
afterAll(async () => db.$disconnect());
