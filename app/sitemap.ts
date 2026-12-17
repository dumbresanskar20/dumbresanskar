import { read } from "@/lib/public";
import { nav } from "@/lib/forms";
export const dynamic = "force-dynamic";
export default async function sitemap() {
  const seo = await read("seoSettings");
  return [
    ...nav.map(([, h]) => h),
    ...(await read("project")).map((p) => "/projects/" + p.slug),
  ]
    .filter(
      (h) =>
        seo.find((x) => x.page === h)?.indexable ??
        seo.find((x) => x.page === "/")?.indexable ??
        true,
    )
    .map((h) => ({
      url:
        seo.find((x) => x.page === h)?.canonical ||
        process.env.NEXT_PUBLIC_SITE_URL + h,
    }));
}
