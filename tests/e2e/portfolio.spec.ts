import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import data from "../../prisma/data.json" with { type: "json" };
import { nav } from "../../lib/forms";
const write = process.env.E2E_WRITE_TESTS === "true";
const origin = process.env.AUTH_URL || "http://localhost:3000";
const headers = { origin };
test("cinematic introduction, menu and route transitions", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const skip = page.getByRole("button", { name: /Skip intro/ });
  await expect(skip).toBeVisible();
  const poster = page.locator(".poster");
  const fontSize = await poster.evaluate((el) => getComputedStyle(el).fontSize);
  await page.waitForTimeout(980);
  await page.screenshot({ path: "test-results/intro.png" });
  await expect(skip).toBeHidden();
  await expect(poster).toHaveCSS("font-size", fontSize);
  await expect(page.locator(".heroImage")).toHaveCSS("opacity", "1");
  await expect(page.locator(".heroCopy")).toHaveCSS("opacity", "1");
  await page.getByRole("button", { name: "Menu" }).click();
  await expect(page.getByRole("dialog", { name: "Site menu" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".menu")).toBeHidden();
  await page.locator(".heroCopy a").first().click();
  await page.waitForURL("**/projects");
  await page.waitForTimeout(850);
  await expect(page.locator(".curtain")).not.toBeInViewport();
  await page
    .getByRole("button", { name: "Educational Website", exact: true })
    .click();
  await expect(page.locator(".project")).toHaveCount(1);
  await page.goBack();
  await expect(page.locator(".heroCopy")).toBeVisible();
  await expect(skip).toBeHidden();
  await page.waitForURL(origin + "/");
  await page.goForward();
  await page.waitForURL("**/projects");
  await expect(page.locator(".pageHead")).toBeVisible();
  expect(errors).toEqual([]);
});
test("skip intro immediately", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const skip = page.getByRole("button", { name: /Skip intro/ });
  await expect(skip).toBeVisible();
  const poster = page.locator(".poster");
  const fontSize = await poster.evaluate((el) => getComputedStyle(el).fontSize);
  await skip.click();
  await expect(poster).toHaveCSS("font-size", fontSize);
  await expect(page.locator(".heroCopy")).toHaveCSS("opacity", "1");
});
test("responsive pages, published projects, navigation, no script or image failures", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 180));
  });
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  for (const href of [
    ...nav.map(([, h]) => h),
    ...data.project.map((p) => "/projects/" + p.slug),
  ]) {
    const response = await page.goto(href);
    expect(response?.status()).toBe(200);
    await expect(page.locator("main h1")).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    for (const [width, height] of [
      [360, 760],
      [390, 844],
      [768, 1024],
      [1024, 768],
      [1440, 900],
      [1920, 1080],
    ]) {
      await page.setViewportSize({ width, height });
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
        href + " at " + width,
      ).toBeTruthy();
      if (
        href === "/" ||
        ([390, 1440].includes(width) &&
          ["/projects", "/contact", "/certifications", "/about"].includes(href))
      ) {
        await page.screenshot({
          path:
            "test-results/" + (href.slice(1) || "home") + "-" + width + ".jpg",
          quality: 90,
        });
      }
    }
    if (href === "/") await expect(page.locator(".skipIntro")).toBeHidden();
    if (href === "/projects")
      for (const p of data.project)
        await expect(
          page.locator('main a[href="' + p.url + '"]'),
        ).toHaveAttribute("target", "_blank");
  }
  expect(errors).toEqual([]);
});
test("keyboard, filters, PDF viewer and unpublished resume", async ({
  page,
}) => {
  await page.goto("/skills");
  await page.getByRole("button", { name: "Databases", exact: true }).click();
  await expect(page.locator(".skill")).toHaveCount(4);
  await page.goto("/certifications");
  await page
    .getByRole("button", { name: "Internship and Industrial Training" })
    .click();
  await expect(page.locator(".credential")).toHaveCount(3);
  await page.locator(".docButton").first().click();
  await expect(page.locator("canvas")).toBeVisible();
  await page.getByRole("button", { name: "Zoom in" }).click();
  await expect(page.getByText("125%")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".lightbox").first()).toBeHidden();
  await page.goto("/resume");
  await expect(page.locator("a[download]")).toHaveCount(0);
  await page.goto("/projects/fitpulse");
  await page.getByLabel("Enlarge screenshot").click();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("dialog img")).toHaveAttribute("src", /phone/);
});
test("axe automated accessibility checks", async ({ page }) => {
  const issues: string[] = [];
  for (const path of ["/", "/projects", "/contact", "/admin/login"]) {
    await page.goto(path);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    for (const v of results.violations)
      issues.push(
        path +
          " " +
          v.id +
          " " +
          v.nodes
            .map((n) => n.target.join(" "))
            .slice(0, 5)
            .join(" "),
      );
  }
  expect(issues).toEqual([]);
});
test("admin guard and origin policy", async ({ page, request }) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/admin\/login/);
  expect((await request.get("/api/admin/project")).status()).toBe(401);
  expect(
    (
      await request.post("/api/admin/project", {
        headers: { origin: "https://example.org" },
        data: {},
      })
    ).status(),
  ).toBe(403);
  expect(
    (await request.post("/api/contact", { headers, data: {} })).status(),
  ).toBe(400);
  expect((await request.get("/api/projects?size=2")).status()).toBe(200);
});
test("admin login, project form, updates, mobile layout and logout", async ({
  page,
}) => {
  test.skip(!write);
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(process.env.ADMIN_EMAIL!);
  await page.getByLabel("Password").fill("incorrect");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.locator("form [role=alert]")).toContainText("Incorrect");
  await page.getByLabel("Password").fill(process.env.ADMIN_INITIAL_PASSWORD!);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL("**/admin");
  await expect(page.getByText("Page views")).toBeVisible();
  await page.screenshot({ path: "test-results/admin.jpg" });
  await page.getByRole("button", { name: "Projects", exact: true }).click();
  await page.getByRole("button", { name: "Add record" }).click();
  const title = "Test project " + Date.now();
  await page.getByLabel("Title", { exact: true }).fill(title);
  await page.getByLabel("Slug", { exact: true }).fill("test-" + Date.now());
  await page
    .getByLabel("Category", { exact: true })
    .fill("Educational Website");
  await page.getByRole("button", { name: "Save changes" }).click();
  await page.getByRole("button", { name: "Edit " + title }).click();
  await page.getByLabel("Description").fill("Edited content");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await page.getByRole("button", { name: "Edit " + title }).click();
  await expect(page.getByLabel("Description")).toHaveValue("Edited content");
  await page.getByRole("button", { name: "Delete", exact: true }).click();
  await page.getByRole("button", { name: "Confirm deletion" }).click();
  await expect(page.getByRole("button", { name: "Edit " + title })).toHaveCount(
    0,
  );
  await page.getByRole("button", { name: "Website analytics" }).click();
  await expect(page.getByText("Monthly views")).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(
    page.getByRole("button", { name: "Toggle sidebar" }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
  ).toBeTruthy();
  await page.getByRole("button", { name: "Toggle sidebar" }).click();
  await page.getByRole("button", { name: "Log out" }).click();
  await page.waitForURL("**/admin/login");
  expect((await page.request.get("/api/admin/overview")).status()).toBe(401);
});
test("persistence, contact submission, analytics, media rejection and all collections", async ({
  page,
  request,
}) => {
  test.skip(!write);
  const post = (url: string, data: object) =>
    request.post("/api/" + url, { headers, data });
  const login = await post("auth/login", {
    email: process.env.ADMIN_EMAIL,
    password: process.env.ADMIN_INITIAL_PASSWORD,
  });
  expect(login.status()).toBe(200);
  for (const k of [
    "skill",
    "project",
    "certificate",
    "achievement",
    "service",
    "experience",
    "education",
    "profileImage",
    "socialLink",
  ] as const) {
    const path = "admin/" + k;
    const values = {
      ...data[k][0],
      title: "Test " + k,
      slug: "test-" + Date.now(),
      status: "DRAFT",
    };
    const create = await post(path, { action: "save", values });
    expect(create.status(), k).toBe(200);
    const { data: id } = await create.json();
    try {
      const updated = await post(path, {
        action: "save",
        id,
        values: { ...values, title: "Changed " + k, status: "ARCHIVED" },
      });
      expect(updated.status()).toBe(200);
      expect(
        (await (await request.get("/api/" + path)).json()).data.find(
          (x: { id: string }) => x.id === id,
        ).title,
      ).toBe("Changed " + k);
    } finally {
      expect((await post(path, { action: "delete", id })).status()).toBe(200);
    }
  }
  const settings = (await (await request.get("/api/admin/siteSettings")).json())
    .data[0];
  expect(
    (
      await post("admin/siteSettings", {
        action: "save",
        id: settings.id,
        values: settings,
      })
    ).status(),
  ).toBe(200);
  expect(
    (
      await request.post("/api/admin/upload", {
        headers,
        multipart: {
          file: {
            name: "bad.png",
            mimeType: "image/png",
            buffer: Buffer.from("bad"),
          },
        },
      })
    ).status(),
  ).toBe(400);
  const resume = (await (await request.get("/api/admin/resume")).json())
    .data[0];
  expect(resume.status).toBe("DRAFT");
  try {
    const result = await post("admin/resume", {
      id: resume.id,
      action: "save",
      values: {
        ...resume,
        pdf: "/media/pixel-war.pdf",
        status: "PUBLISHED",
        download: true,
      },
    });
    expect(result.status()).toBe(200);
    await page.goto("/resume");
    await expect(page.locator("canvas")).toBeVisible();
    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: "Privacy & analytics" }).click();
    await page.getByRole("button", { name: "Allow analytics" }).click();
    await page.getByLabel("Download Resume").click();
    expect((await download).suggestedFilename()).toMatch(/pdf$/);
  } finally {
    await post("admin/resume", {
      id: resume.id,
      action: "save",
      values: resume,
    });
  }
  await page.goto("/contact");
  await page.getByLabel("Full name").fill("Browser Test");
  await page.getByLabel("Email address").fill("test@example.invalid");
  await page.getByLabel("Service required").selectOption({ index: 1 });
  const subject = "Testing " + Date.now();
  await page.getByLabel("Subject").fill(subject);
  await page
    .getByLabel("Message", { exact: true })
    .fill("Local integration check only.");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Send enquiry" }).click();
  await expect(page.getByText(/enquiry has been received/)).toBeVisible();
  const response = await request.get(
    "/api/admin/enquiries?q=" + encodeURIComponent(subject),
  );
  const row = (await response.json()).data.rows[0];
  expect(row.unread).toBe(true);
  expect(
    (
      await post("admin/enquiries", {
        id: row.id,
        action: "save",
        values: { state: "Archived", notes: "test", unread: false },
      })
    ).status(),
  ).toBe(200);
  expect((await request.get("/api/admin/export")).status()).toBe(200);
  expect(
    (await post("admin/enquiries", { id: row.id, action: "delete" })).status(),
  ).toBe(200);
  expect(
    (await (await request.get("/api/admin/analytics")).json()).data.counts[
      "Page views"
    ],
  ).toBeGreaterThan(0);
  expect(
    (await (await request.get("/api/admin/analytics")).json()).data.counts[
      "Resume downloads"
    ],
  ).toBeGreaterThan(0);
  await post("auth/logout", {});
});
