import { FaGithub, FaLinkedinIn } from "react-icons/fa6";
import { ArrowUpRight, Link2 } from "lucide-react";
import Link from "next/link";
import type { Row } from "@/lib/forms";
export function Brand({ name, mark }: { name?: string; mark?: string }) {
  return (
    <Link
      className="brand"
      href="/"
      aria-label={(name || "Portfolio") + " home"}
    >
      {mark && mark !== "SD" ? (
        <b>{mark}</b>
      ) : (
        <svg aria-hidden width="58" height="36" viewBox="0 0 64 36">
          <path
            fill="currentColor"
            transform="translate(6 2) skewX(-14)"
            fillRule="evenodd"
            d="M33 0H12a9 9 0 0 0 0 18h9a3.6 3.6 0 0 1 0 7.2H3L0 31h21a9.4 9.4 0 0 0 0-18.8h-9a3.2 3.2 0 0 1 0-6.4h18ZM37 0H46a15.5 15.5 0 0 1 0 31H29l3-5.8h14a9.7 9.7 0 0 0 0-19.4h-5l-3 15h-6Z"
          />
        </svg>
      )}
      {name && <span>{name}</span>}
    </Link>
  );
}
export function Socials({ items }: { items: Row[] }) {
  return (
    <div className="socials">
      {items.map((s) => (
        <a
          href={s.url}
          target="_blank"
          rel="noopener noreferrer"
          key={s.id}
          title={s.title}
          aria-label={s.title}
        >
          {s.title === "GitHub" ? (
            <FaGithub />
          ) : s.title === "LinkedIn" ? (
            <FaLinkedinIn />
          ) : (
            <Link2 />
          )}
        </a>
      ))}
    </div>
  );
}
export function Action({
  href,
  children,
  secondary = false,
}: {
  href: string;
  children: React.ReactNode;
  secondary?: boolean;
}) {
  const external = href.startsWith("https://");
  return (
    <Link
      className={"btn " + (secondary ? "outlineBtn" : "")}
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
      <ArrowUpRight size={18} />
    </Link>
  );
}
