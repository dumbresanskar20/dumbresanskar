"use client";
import { useState, useRef } from "react";
import { flushSync } from "react-dom";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  Maximize2,
  ChevronLeft,
  ChevronRight,
  X,
  CodeXml,
  Star,
} from "lucide-react";
import {
  SiC,
  SiCplusplus,
  SiJavascript,
  SiPython,
  SiPhp,
  SiMysql,
  SiHtml5,
  SiCss,
  SiBootstrap,
  SiTailwindcss,
  SiReact,
  SiNextdotjs,
  SiNodedotjs,
  SiExpress,
  SiDjango,
  SiMongodb,
  SiGit,
  SiGithub,
  SiVercel,
} from "react-icons/si";
import { FaJava } from "react-icons/fa6";
import { VscVscode } from "react-icons/vsc";
import type { IconType } from "react-icons";
import { lines, type Row } from "@/lib/forms";
import { calm, Flip, gsap } from "./motion";
import { Action } from "./brand";
const PDF = dynamic(() => import("./pdf"), {
  ssr: false,
  loading: () => <p>Loading document…</p>,
});
const logos: Record<string, IconType> = {
  C: SiC,
  "C++": SiCplusplus,
  Java: FaJava,
  JavaScript: SiJavascript,
  Python: SiPython,
  PHP: SiPhp,
  SQL: SiMysql,
  MySQL: SiMysql,
  HTML5: SiHtml5,
  CSS3: SiCss,
  Bootstrap: SiBootstrap,
  "Tailwind CSS": SiTailwindcss,
  "React.js": SiReact,
  "Next.js": SiNextdotjs,
  "Node.js": SiNodedotjs,
  "Express.js": SiExpress,
  Django: SiDjango,
  MongoDB: SiMongodb,
  "MongoDB Atlas": SiMongodb,
  Git: SiGit,
  GitHub: SiGithub,
  Vercel: SiVercel,
  "VS Code": VscVscode,
};
export function Skill({ item }: { item: Row }) {
  const Icon = logos[item.title] || CodeXml;
  return (
    <div className="skill tilt">
      {item.image ? (
        <Image src={item.image} width={32} height={32} alt="" />
      ) : (
        <Icon size={30} />
      )}
      {item.title}
    </div>
  );
}
export function DocumentView({
  item,
  resume = false,
}: {
  item: Row;
  resume?: boolean;
}) {
  const modal = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState(false);
  const view = item.pdf ? (
    <PDF
      url={item.pdf}
      title={item.title}
      download={item.download}
      resume={resume}
    />
  ) : item.image ? (
    <Image
      alt={item.title}
      width={1600}
      height={1100}
      src={item.image}
      unoptimized
    />
  ) : null;
  return (
    <>
      {resume && view}
      <button
        className={resume ? "btn outlineBtn" : "docButton"}
        onClick={() => {
          setActive(true);
          modal.current?.showModal();
        }}
      >
        {!resume && item.image ? (
          <Image
            src={item.image}
            alt={item.title}
            width={810}
            height={580}
            unoptimized
          />
        ) : (
          <span>{resume ? "Full screen" : "View certificate"}</span>
        )}
        <Maximize2 size={18} />
      </button>
      <dialog
        className="lightbox"
        data-lenis-prevent
        aria-label={item.title}
        ref={modal}
        onClose={() => setActive(false)}
      >
        <div className="footrow">
          <strong>{item.title}</strong>
          <button
            aria-label="Close viewer"
            onClick={() => modal.current?.close()}
          >
            <X />
          </button>
        </div>
        {active && view}
      </dialog>
    </>
  );
}
export function Gallery({ item }: { item: Row }) {
  const modal = useRef<HTMLDialogElement>(null);
  const [index, select] = useState(0);
  const images = lines(item.gallery);
  const previous = () => select((index + images.length - 1) % images.length),
    next = () => select((index + 1) % images.length);
  const interior = (
    <>
      <Image
        key={index}
        src={images[index]}
        width={1360}
        height={850}
        alt={item.title + " screenshot " + (index + 1)}
        unoptimized
      />
      {images.length > 1 && (
        <div className="tools">
          <button aria-label="Previous screenshot" onClick={previous}>
            <ChevronLeft />
          </button>
          {index + 1} / {images.length}
          <button aria-label="Next screenshot" onClick={next}>
            <ChevronRight />
          </button>
        </div>
      )}
    </>
  );
  return !images.length ? (
    <Visual item={item} />
  ) : (
    <div className="gallery">
      {interior}
      <button
        className="enlarge"
        onClick={() => modal.current?.showModal()}
        aria-label="Enlarge screenshot"
      >
        <Maximize2 />
      </button>
      <dialog
        data-lenis-prevent
        className="lightbox"
        aria-label={item.title}
        ref={modal}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") next();
          if (e.key === "ArrowLeft") previous();
        }}
      >
        <button
          className="close"
          aria-label="Close gallery"
          onClick={() => modal.current?.close()}
        >
          <X />
        </button>
        {interior}
      </dialog>
    </div>
  );
}
function Visual({ item }: { item: Row }) {
  const images = lines(item.gallery);
  return (
    <div className={"projectVisual art-" + item.slug}>
      {images.length ? (
        <>
          <div className="browser">
            <i />
            <Image
              src={images[0]}
              width={1360}
              height={850}
              alt={item.title + " desktop view"}
              unoptimized
            />
          </div>
          {images[1] && (
            <Image
              className="device"
              src={images[1]}
              width={390}
              height={844}
              alt={item.title + " mobile view"}
              unoptimized
            />
          )}
        </>
      ) : (
        <div className="lettering">
          {item.image ? (
            <Image src={item.image} width={200} height={120} alt={item.title} />
          ) : (
            <b>{item.title}</b>
          )}
          <span>{item.category}</span>
        </div>
      )}
    </div>
  );
}
export function ProjectCard({ item }: { item: Row }) {
  return (
    <article className="project">
      <Link
        href={"/projects/" + item.slug}
        aria-label={"Explore " + item.title}
      >
        <Visual item={item} />
      </Link>
      <div>
        <div className="eyebrow">
          {item.featured && (
            <Star size={13} aria-label="Featured" fill="currentColor" />
          )}
          {item.category}
        </div>
        <h3>{item.title}</h3>
        <p>{item.description}</p>
        <div className="actions">
          <Action href={"/projects/" + item.slug}>View Project</Action>
          {item.url && (
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="textLink"
            >
              Visit Website <ArrowUpRight size={16} />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
export function Credential({ item }: { item: Row }) {
  return (
    <article className={"credential " + (item.featured ? "featured" : "")}>
      {(item.image || item.pdf) && <DocumentView item={item} />}
      <div>
        <div className="eyebrow">
          {item.featured && <Star size={14} fill="currentColor" />}
          {item.category}
        </div>
        <h3>{item.title}</h3>
        <strong>{[item.issuer, item.rank].filter(Boolean).join(" · ")}</strong>
        <p>{item.description}</p>
        <small>{[item.duration, item.date].filter(Boolean).join(" · ")}</small>
      </div>
    </article>
  );
}
export function Filter({
  items,
  mode,
}: {
  items: Row[];
  mode: "projects" | "skills" | "certifications" | "achievements";
}) {
  const [choice, choose] = useState("All"),
    grid = useRef<HTMLDivElement>(null);
  const categories = Array.from(
    new Set(items.map((x) => x.category || "Other")),
  );
  const visible = items.filter(
    (x) => choice === "All" || x.category === choice,
  );
  function click(c: string) {
    if (calm()) {
      choose(c);
      return;
    }
    const state = Flip.getState(
      grid.current!.querySelectorAll("[data-flip-id]"),
    );
    flushSync(() => choose(c));
    Flip.from(state, {
      targets: grid.current!.querySelectorAll("[data-flip-id]"),
      duration: 0.55,
      ease: "power3.inOut",
      absoluteOnLeave: true,
      onEnter: (els) =>
        gsap.fromTo(
          els,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.45 },
        ),
    });
  }
  return (
    <>
      <div className="filters" aria-label="Filter by category">
        {["All", ...categories].map((c) => (
          <button key={c} aria-pressed={choice === c} onClick={() => click(c)}>
            {c}
          </button>
        ))}
      </div>
      <div ref={grid} className={mode}>
        {mode === "skills"
          ? categories
              .filter((c) => choice === "All" || c === choice)
              .map((c) => (
                <section key={c} data-flip-id={c}>
                  <h2>{c}</h2>
                  <div className="skillGrid">
                    {visible
                      .filter((x) => x.category === c)
                      .map((x) => (
                        <div key={x.id} data-flip-id={x.id}>
                          <Skill item={x} />
                        </div>
                      ))}
                  </div>
                </section>
              ))
          : visible.map((item) => (
              <div data-flip-id={item.id} key={item.id}>
                {mode === "projects" ? (
                  <ProjectCard item={item} />
                ) : (
                  <Credential item={item} />
                )}
              </div>
            ))}
      </div>
    </>
  );
}
