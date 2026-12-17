"use client";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import Link from "next/link";
import { ArrowUpRight, X, ArrowUp } from "lucide-react";
import { nav, type Row } from "@/lib/forms";
import { Brand, Socials } from "./brand";
import { gsap, ScrollTrigger, SplitText, useGSAP, calm } from "./motion";
import Privacy from "./analytics";
export default function Frame({
  children,
  name,
  mark,
  socials,
}: {
  children: React.ReactNode;
  name?: string;
  mark?: string;
  socials: Row[];
}) {
  const path = usePathname(),
    router = useRouter(),
    dialog = useRef<HTMLDialogElement>(null),
    curtain = useRef<HTMLDivElement>(null),
    shell = useRef<HTMLDivElement>(null),
    busy = useRef(false),
    timeout = useRef(0),
    last = useRef(path);
  function open() {
    dialog.current?.showModal();
    if (!calm() && dialog.current) {
      const split = SplitText.create(dialog.current.querySelectorAll("a em"), {
        type: "words",
      });
      const tl = gsap.timeline({ onComplete: () => split.revert() });
      tl.fromTo(
        dialog.current,
        { clipPath: "inset(100% 0 0)" },
        { clipPath: "inset(0% 0 0)", duration: 0.42, ease: "power3.inOut" },
      ).from(
        split.words,
        { yPercent: 110, stagger: 0.025, duration: 0.4, ease: "power3.out" },
        0.18,
      );
      dialog.current.onclose = () => {
        tl.kill();
        split.revert();
        gsap.set(dialog.current, { clearProps: "clipPath" });
      };
    }
  }
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const lenis = new Lenis({
        anchors: true,
        autoRaf: false,
        smoothWheel: true,
        lerp: 0.115,
        prevent: (el) =>
          !!el.closest("dialog,textarea,input,select,[data-lenis-prevent]"),
      });
      lenis.on("scroll", ScrollTrigger.update);
      const tick = (t: number) => lenis.raf(t * 1000);
      gsap.ticker.add(tick);
      const observer = new MutationObserver(() =>
        document.querySelector("dialog[open]") ? lenis.stop() : lenis.start(),
      );
      observer.observe(document.body, {
        subtree: true,
        attributes: true,
        attributeFilter: ["open"],
      });
      return () => {
        observer.disconnect();
        gsap.ticker.remove(tick);
        lenis.destroy();
      };
    });
    function scroll() {
      shell.current?.classList.toggle("scrolled", scrollY > 55);
      shell.current?.style.setProperty(
        "--progress",
        String(
          scrollY /
            Math.max(1, document.documentElement.scrollHeight - innerHeight),
        ),
      );
    }
    function navigate(e: MouseEvent) {
      const link = (e.target as Element).closest("a");
      if (
        !link ||
        link.target ||
        link.hasAttribute("download") ||
        e.defaultPrevented ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey ||
        e.button !== 0
      )
        return;
      const u = new URL(link.href);
      if (u.origin !== location.origin) return;
      dialog.current?.close();
      if (
        u.pathname === location.pathname ||
        u.pathname.startsWith("/media/") ||
        u.pathname.startsWith("/api/") ||
        calm()
      )
        return;
      e.preventDefault();
      if (busy.current) return;
      busy.current = true;
      const url = u.pathname + u.search + u.hash;
      router.prefetch(url);
      const layer = curtain.current;
      gsap.fromTo(
        layer,
        { visibility: "visible", y: 0, yPercent: 101 },
        {
          yPercent: 0,
          duration: 0.42,
          ease: "power3.inOut",
          overwrite: true,
          onComplete: () => router.push(url),
        },
      );
      window.clearTimeout(timeout.current);
      timeout.current = window.setTimeout(() => {
        busy.current = false;
        gsap.set(layer, {
          visibility: "hidden",
          y: 0,
          yPercent: -101,
          overwrite: true,
        });
      }, 3500);
    }
    function pop() {
      dialog.current?.close();
      busy.current = false;
      gsap.killTweensOf(curtain.current);
      gsap.set(curtain.current, { visibility: "hidden", y: 0, yPercent: -101 });
    }
    document.addEventListener("click", navigate, true);
    window.addEventListener("popstate", pop);
    window.addEventListener("scroll", scroll, { passive: true });
    scroll();
    return () => {
      mm.revert();
      clearTimeout(timeout.current);
      document.removeEventListener("click", navigate, true);
      window.removeEventListener("popstate", pop);
      window.removeEventListener("scroll", scroll);
    };
  }, [router]);
  useGSAP(
    () => {
      const changed = last.current !== path;
      last.current = path;
      const layer = curtain.current;
      clearTimeout(timeout.current);
      if (changed) {
        const covered = busy.current;
        busy.current = false;
        if (calm())
          gsap.set(layer, {
            visibility: "hidden",
            y: 0,
            yPercent: -101,
            overwrite: true,
          });
        else
          gsap.fromTo(
            layer,
            { visibility: "visible", y: 0, yPercent: covered ? 0 : 101 },
            {
              yPercent: -101,
              duration: covered ? 0.48 : 0.6,
              ease: "power3.inOut",
              overwrite: true,
              onComplete: () => {
                if (layer) layer.style.visibility = "hidden";
              },
            },
          );
        document.getElementById("main")?.focus({ preventScroll: true });
      }
      if (calm()) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const heading = document.querySelector(".pageHead h1");
        if (heading) {
          const split = new SplitText(heading, {
            type: "words",
            mask: "words",
          });
          gsap.from(split.words, {
            yPercent: 110,
            stagger: 0.045,
            duration: 0.8,
            delay: changed ? 0.18 : 0,
            ease: "power4.out",
          });
        }

        gsap.utils.toArray<HTMLElement>(".heading,.pageHead").forEach((el) => {
          const target = el.querySelector(".eyebrow");
          if (target)
            gsap.from(target, {
              clipPath: "inset(0 100% 0 0)",
              duration: 0.75,
              ease: "power2.inOut",
              scrollTrigger: { trigger: el, start: "top 96%", once: true },
            });
        });
        gsap.utils
          .toArray<HTMLElement>(".timeline li,.skills section,.credential")
          .forEach((el, i) =>
            gsap.from(el, {
              opacity: 0,
              y: 20,
              duration: 0.5,
              delay: (i % 3) * 0.075,
              scrollTrigger: { trigger: el, start: "top 98%", once: true },
              clearProps: "opacity,transform",
            }),
          );
        gsap.utils.toArray<HTMLElement>("[data-enter]").forEach((el) => {
          gsap.from(el, {
            y: 36,
            autoAlpha: 0,
            duration: 0.7,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 96%", once: true },
            clearProps: "transform,opacity,visibility",
          });
        });
        gsap.utils.toArray<HTMLElement>(".projectVisual").forEach((el) => {
          gsap.from(el, {
            rotation: -3,
            xPercent: 8,
            yPercent: 14,
            clipPath: "inset(12% 0 0 0)",
            duration: 1,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 95%", once: true },
            clearProps: "transform,clipPath",
          });
        });
        gsap.utils
          .toArray<HTMLElement>(".portrait img")
          .forEach((el) =>
            gsap.fromTo(
              el,
              { yPercent: -3, scale: 1.08 },
              { yPercent: 3, scrollTrigger: { trigger: el, scrub: true } },
            ),
          );
        gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
          const target = { val: 0 };
          gsap.to(target, {
            val: Number(el.dataset.count),
            duration: 1.1,
            ease: "power2.out",
            onUpdate: () => {
              el.textContent = String(Math.round(target.val)).padStart(2, "0");
            },
            scrollTrigger: { trigger: el, once: true },
          });
        });
      });
      mm.add(
        "(pointer:fine) and (prefers-reduced-motion: no-preference)",
        () => {
          const root = shell.current!;
          const move = (e: PointerEvent) => {
            const btn = (e.target as HTMLElement).closest<HTMLElement>(
              ".btn,.tilt",
            );
            if (!btn) return;
            const r = btn.getBoundingClientRect(),
              x = (e.clientX - r.left) / r.width - 0.5,
              y = (e.clientY - r.top) / r.height - 0.5;
            btn.style.setProperty("--mx", (x + 0.5) * 100 + "%");
            btn.style.setProperty("--my", (y + 0.5) * 100 + "%");
            btn.style.transform = btn.matches(".btn")
              ? "translate(" + x * 7 + "px," + y * 7 + "px)"
              : "perspective(850px) rotateY(" +
                x * 6 +
                "deg) rotateX(" +
                -y * 6 +
                "deg)";
          };
          const out = (e: PointerEvent) => {
            const el = (e.target as HTMLElement).closest<HTMLElement>(
              ".btn,.tilt",
            );
            if (el && !el.contains(e.relatedTarget as Node))
              el.style.transform = "";
          };
          root.addEventListener("pointermove", move);
          root.addEventListener("pointerout", out);
          return () => {
            root.removeEventListener("pointermove", move);
            root.removeEventListener("pointerout", out);
          };
        },
      );
      const id = requestAnimationFrame(() => ScrollTrigger.refresh());
      return () => {
        cancelAnimationFrame(id);
        mm.revert();
      };
    },
    { scope: shell, dependencies: [path], revertOnUpdate: true },
  );
  return (
    <div id="top" ref={shell}>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="mast">
        <Brand name={name} mark={mark} />
        <nav aria-label="Main">
          {[nav[0], nav[1], nav[2], nav[3], nav[10]].map(([n, h]) => (
            <Link
              key={h}
              aria-current={path === h ? "page" : undefined}
              href={h}
            >
              {n}
            </Link>
          ))}
        </nav>
        <button className="menubtn" aria-haspopup="dialog" onClick={open}>
          Menu <span />
        </button>
      </header>
      <dialog
        className="menu"
        ref={dialog}
        aria-label="Site menu"
        data-lenis-prevent
      >
        <div className="footrow">
          <Brand name={name} mark={mark} />
          <button className="menubtn" onClick={() => dialog.current?.close()}>
            Close <X size={19} />
          </button>
        </div>
        <nav>
          {nav.map(([n, h], i) => (
            <Link
              key={h}
              aria-current={path === h ? "page" : undefined}
              href={h}
            >
              <small>{String(i + 1).padStart(2, "0")}</small>
              <em>{n}</em>
              <ArrowUpRight />
            </Link>
          ))}
        </nav>
        <Socials items={socials} />
      </dialog>
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <Privacy />
      <button
        aria-label="Back to top"
        className="up"
        onClick={() =>
          window.scrollTo({ top: 0, behavior: calm() ? "instant" : "smooth" })
        }
      >
        <ArrowUp size={18} />
      </button>
      <div aria-hidden ref={curtain} className="curtain">
        <span>{mark || "SD"}</span>
      </div>
    </div>
  );
}
