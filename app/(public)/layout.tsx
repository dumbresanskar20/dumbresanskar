import { read, one } from "@/lib/public";
import { nav } from "@/lib/forms";
import { Brand, Socials } from "@/components/brand";
import Frame from "@/components/frame";
import Link from "next/link";
export const dynamic = "force-dynamic";
export default async function Public({
  children,
}: {
  children: React.ReactNode;
}) {
  const [p, site, social] = await Promise.all([
    one("personalProfile"),
    one("siteSettings"),
    read("socialLink"),
  ]);
  return (
    <Frame name={p?.title} mark={site?.wordmark} socials={social}>
      {children}
      <footer>
        <div className="footrow">
          <div>
            <Brand name={p?.title} mark={site?.wordmark} />
            <p>{p?.designation}</p>
          </div>
          <Socials items={social} />
        </div>
        <nav aria-label="Footer">
          {nav.map(([n, h]) => (
            <Link key={h} href={h}>
              {n}
            </Link>
          ))}
        </nav>
        <div className="footrow">
          <small>
            © {new Date().getFullYear()} {site?.footer || p?.title}
          </small>
          <a href="#top">Back to top ↑</a>
        </div>
      </footer>
    </Frame>
  );
}
