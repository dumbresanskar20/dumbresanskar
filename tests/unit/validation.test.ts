import { it, expect } from "vitest";
import { publicUrl, enquiry, password, media, prepare } from "@/lib/forms";
import { csvCell, validateFile } from "@/lib/files";
import { relationData } from "@/lib/content";
import { readFileSync } from "node:fs";
import data from "@/prisma/data.json";
it("accepts HTTPS URLs without credentials", () => {
  expect(publicUrl.safeParse("https://example.org/").success).toBe(true);
  for (const x of [
    "",
    "javascript:alert(1)",
    "//example.org",
    "https://name:pass@example.org",
    "http://example.org",
  ])
    expect(publicUrl.safeParse(x).success).toBe(false);
});
it("requires consent and an empty spam trap", () => {
  const valid = {
    name: "Tester",
    email: "test@example.org",
    message: "Can you help with a website?",
    subject: "Site",
    serviceId: "abc",
    consent: true,
  };
  expect(enquiry.safeParse(valid).success).toBe(true);
  for (const field of [
    { email: "bad" },
    { consent: false },
    { message: "no" },
    { website: "data" },
  ])
    expect(enquiry.safeParse({ ...valid, ...field }).success).toBe(false);
});
it("bounds password length in bytes", () => {
  expect(password.safeParse("short").success).toBe(false);
  expect(password.safeParse("🐚".repeat(19)).success).toBe(false);
  expect(password.safeParse("a".repeat(21)).success).toBe(true);
});
it("limits media sources", () => {
  expect(media.safeParse("/media/srujan.pdf").success).toBe(true);
  expect(media.safeParse("https://example.org/photo.jpg").success).toBe(false);
  expect(() =>
    prepare("profileImage", {
      title: "p",
      alt: "p",
      section: "hero",
      image: "/media/x.pdf",
    }),
  ).toThrow();
});
it("rejects disguised uploads and accepts the sanitized preview", async () => {
  await expect(
    validateFile(new File(["text"], "image.png", { type: "image/png" })),
  ).rejects.toThrow();
  await expect(
    validateFile(
      new File(["%PDF-fake"], "doc.pdf", { type: "application/pdf" }),
    ),
  ).rejects.toThrow();
  const pdf = await validateFile(
    new File([readFileSync("public/media/srujan.pdf")], "proof.pdf", {
      type: "application/pdf",
    }),
  );
  expect(pdf.ext).toBe("pdf");
  const jpg = await validateFile(
    new File([readFileSync("public/media/skillfied.jpg")], "photo.jpg", {
      type: "image/jpeg",
    }),
  );
  expect(jpg.ext).toBe("webp");
});
it("quotes and neutralizes spreadsheet formulas", () => {
  expect(csvCell(" =1+2")).toBe('"\' =1+2"');
  expect(csvCell('a"b')).toBe('"a""b"');
});
it("normalizes project children and protects reserved fields", () => {
  const clean = relationData("project", {
    ...data.project[1],
    adminId: "extra",
    technologies: "React\nreact",
  });
  expect(clean).not.toHaveProperty("adminId");
  expect(clean.technologies).toMatchObject({ create: [{ position: 0 }] });
  expect(() =>
    prepare("project", { ...data.project[1], slug: "bad slug" }),
  ).toThrow();
});
it("keeps only the confirmed professional records", () => {
  expect([
    data.project.length,
    data.experience.length,
    data.service.length,
    data.certificate.length,
    data.achievement.length,
  ]).toEqual([6, 3, 8, 6, 3]);
  expect(data.resume[0].status).toBe("DRAFT");
  expect(data.project.filter((p) => p.featured).map((p) => p.title)).toEqual([
    "MealBook",
    "Dynamic Website Portal",
    "FitPulse",
  ]);
});
