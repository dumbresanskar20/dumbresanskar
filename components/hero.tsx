"use client";
import { useRef } from "react";
import { ArrowDown, FileText } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { Action, Socials } from "./brand";
import { gsap, SplitText, useGSAP, calm } from "./motion";
import type { Row } from "@/lib/forms";
export default function Hero({
  profile,
  home,
  portrait,
  closeup,
  socials,
  intro,
}: {
  profile?: Row;
  home?: Row;
  portrait?: Row;
  closeup?: Row;
  socials: Row[];
  intro?: boolean;
}) {
  const root = useRef<HTMLElement>(null),
    finish = useRef(() => {});
  const photo = portrait || closeup;
  useGSAP(
    () => {
      if (!intro || calm()) return;
      try {
        if (sessionStorage.getItem("sd-intro")) return;
      } catch {}
      const el = root.current!;
      const skip = el.querySelector<HTMLButtonElement>(".skipIntro")!;
      const nav = document.querySelector(".mast");
      const q = gsap.utils.selector(el);
      let done = false,
        split: SplitText | undefined,
        tl: gsap.core.Timeline | undefined;
      const restore = (save = true) => {
        if (done) return;
        done = true;
        tl?.kill();
        split?.revert();
        // Keep the inline --length used to size the title after the reveal.
        gsap.set(q(".poster"), { clearProps: "clipPath" });
        gsap.set(
          [
            ...q(
              ".heroCopy,.heroEnd,.heroBottom,.heroImage,.heroName,.sweep,.shape,.loader,.draw",
            ),
            nav,
          ],
          { clearProps: "all" },
        );
        skip.hidden = true;
        if (save)
          try {
            sessionStorage.setItem("sd-intro", "1");
          } catch {}
      };
      finish.current = restore;
      const timeout = window.setTimeout(() => restore(), 5000);
      skip.hidden = false;
      gsap.set(q(".loader"), { display: "grid" });
      gsap.set([nav, ...q(".heroCopy,.heroEnd,.heroBottom,.heroImage")], {
        opacity: 0,
      });
      gsap.set(q(".poster"), { clipPath: "inset(0 100% 0 0)" });
      const images = Array.from(el.querySelectorAll("img")).map((i) =>
        i.decode().catch(() => {}),
      );
      Promise.race([
        Promise.all([...images, document.fonts.ready]),
        new Promise((r) => setTimeout(r, 1400)),
      ]).then(() => {
        if (done) return;
        try {
          split = new SplitText(q(".heroName"), { type: "chars,words" });
          tl = gsap.timeline({
            defaults: { ease: "power3.out" },
            onComplete: () => restore(),
          });
          tl.to(q(".loader"), { yPercent: -100, duration: 0.4 })
            .to(
              q(".poster"),
              {
                clipPath: "inset(0 0% 0 0)",
                duration: 1,
                ease: "power2.inOut",
              },
              0.14,
            )
            .fromTo(
              q(".shape"),
              { yPercent: 100, opacity: 1 },
              { yPercent: 0, duration: 0.66 },
              0.58,
            )
            .fromTo(
              q(".heroImage"),
              { clipPath: "inset(100% 0 0 0)", opacity: 1 },
              {
                clipPath: "inset(0% 0 0 0)",
                duration: 0.58,
                ease: "power2.inOut",
              },
              1.16,
            )
            .to(q(".shape"), { opacity: 0, duration: 0.38 }, 1.28)
            .fromTo(
              q(".sweep"),
              { backgroundPosition: "150% center" },
              {
                backgroundPosition: "-50% center",
                duration: 1.3,
                ease: "power1.inOut",
              },
              0.94,
            )
            .to(q(".heroCopy"), { opacity: 1, duration: 0.5 }, 1.42)
            .from(
              split.chars,
              { opacity: 0, yPercent: 60, stagger: 0.033, duration: 0.52 },
              1.42,
            )
            .to(
              [nav, ...q(".heroEnd,.heroBottom")],
              { opacity: 1, duration: 0.7, stagger: 0.1 },
              1.83,
            );
          if (q(".draw").length)
            tl.from(q(".draw"), { drawSVG: "0%", duration: 0.75 }, 2);
        } catch {
          restore();
        }
      });
      const key = (e: KeyboardEvent) => {
        if (e.key === "Escape" || e.key === "Tab") restore();
      };
      window.addEventListener("keydown", key);
      window.addEventListener("wheel", restoreOnScroll, { once: true });
      window.addEventListener("touchmove", restoreOnScroll, {
        once: true,
        passive: true,
      });
      function restoreOnScroll() {
        restore();
      }
      return () => {
        clearTimeout(timeout);
        window.removeEventListener("keydown", key);
        window.removeEventListener("wheel", restoreOnScroll);
        window.removeEventListener("touchmove", restoreOnScroll);
        restore(false);
      };
    },
    { scope: root },
  );
  const slogan = (profile?.tagline || "").split(" ");
  const name = profile?.title?.split(" ") || [];
  const poster = home?.title || "Portfolio";
  return (
    <section className="hero" ref={root}>
      <div
        className="poster"
        aria-hidden
        style={{ "--length": poster.length } as React.CSSProperties}
      >
        <span>{poster}</span>
        <span className="sweep">{poster}</span>
      </div>
      {photo?.image && (
        <div
          className={
            "subject " +
            (photo.image === "/media/studio.webp" ? "masked" : "customPhoto")
          }
        >
          <div
            className="shape"
            style={
              photo.image !== "/media/studio.webp"
                ? { maskImage: 'url("' + photo.image + '")' }
                : {}
            }
          />
          <Image
            className="heroImage"
            src={photo.image}
            alt={photo.alt || photo.title}
            width={1299}
            height={1211}
            priority
            unoptimized
          />
        </div>
      )}
      <div className="heroCopy">
        <div className="eyebrow">{home?.label}</div>
        <h1 className="heroName">
          {name[0]}
          <br />
          {name.slice(1).join(" ")}
        </h1>
        <p>{profile?.designation}</p>
        <em className="mobileMotto">{profile?.tagline}</em>
        <div className="actions">
          <Action href="/projects">
            {home?.primary || "Explore Projects"}
          </Action>
          <Link className="btn outlineBtn" href="/resume">
            <FileText size={17} />
            {home?.secondary || "View Resume"}
          </Link>
        </div>
      </div>
      <div className="heroEnd">
        <div className="star" aria-hidden>
          ✦
        </div>
        <p>
          {slogan.length < 4 ? (
            profile?.tagline
          ) : (
            <>
              {slogan.slice(0, 2).join(" ")}
              <br />
              {slogan.slice(2, -1).join(" ")}
              <br />
              <em>
                {slogan.at(-1)}
                <svg viewBox="0 0 190 22" aria-hidden>
                  <path
                    className="draw"
                    d="M2 17Q89 -2 187 8 Q129 5 51 17"
                    stroke="currentColor"
                    fill="none"
                    strokeWidth="2"
                  />
                </svg>
              </em>
            </>
          )}
        </p>
        <Socials items={socials} />
      </div>
      <div className="heroBottom">
        <span />
        <a href="#explore">
          <ArrowDown size={16} /> Scroll to explore
        </a>
        <span />
      </div>
      <div className="loader" aria-hidden>
        <i />
      </div>
      <button className="skipIntro" hidden onClick={() => finish.current()}>
        Skip intro ↗
      </button>
    </section>
  );
}
