export async function register() {
  if (
    process.env.NEXT_RUNTIME === "nodejs" &&
    process.env.NEXT_PHASE !== "phase-production-build"
  ) {
    const { z } = await import("zod");
    const result = z
      .object({
        DATABASE_URL: z.url({ protocol: /^mysql$/ }),
        AUTH_SECRET: z.string().min(32),
        AUTH_URL: z.url(),
        NEXT_PUBLIC_SITE_URL: z.url(),
        DATABASE_POOL_SIZE: z.coerce.number().int().positive().optional(),
      })
      .safeParse(process.env);
    if (!result.success)
      throw new Error(
        "Check environment configuration: " +
          result.error.issues.map((x) => x.path.join(".")).join(", "),
      );
    const auth = new URL(result.data.AUTH_URL);
    if (
      !["localhost", "127.0.0.1", "[::1]"].includes(auth.hostname) &&
      auth.protocol !== "https:"
    )
      throw new Error("Set an HTTPS AUTH_URL for hosted environments");
  }
}
