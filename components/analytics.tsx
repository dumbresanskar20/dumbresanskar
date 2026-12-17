"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
export function track(name = "view") {
  try {
    if (localStorage.getItem("sd-consent") !== "yes") return;
    const visitor = sessionStorage.getItem("sd-visitor") || crypto.randomUUID();
    sessionStorage.setItem("sd-visitor", visitor);
    const host = document.referrer ? new URL(document.referrer).host : "";
    const referrer = !host
      ? "direct"
      : host === location.host
        ? "internal"
        : /google|bing|duckduckgo/.test(host)
          ? "search"
          : /linkedin|github|instagram/.test(host)
            ? "social"
            : "other";
    fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        path: location.pathname,
        visitor,
        referrer,
        consent: true,
      }),
      keepalive: true,
    }).catch(() => {});
  } catch {}
}
export default function Privacy() {
  const route = usePathname(),
    dialog = useRef<HTMLDialogElement>(null);
  const [choice, set] = useState("");
  useEffect(() => {
    track();
  }, [route]);
  function choose(value: string) {
    try {
      localStorage.setItem("sd-consent", value);
      if (value === "yes") track();
      else sessionStorage.removeItem("sd-visitor");
      set(value);
    } catch {
      set("");
    }
    dialog.current?.close();
  }
  return (
    <>
      <button
        className="privacy"
        onClick={() => {
          try {
            set(localStorage.getItem("sd-consent") || "");
          } catch {}
          dialog.current?.showModal();
        }}
      >
        Privacy & analytics
      </button>
      <dialog className="paper" ref={dialog} aria-label="Privacy preferences">
        <button
          className="close"
          aria-label="Close"
          onClick={() => dialog.current?.close()}
        >
          <X />
        </button>
        <h2>Privacy</h2>
        <p>
          Optional analytics are {choice === "yes" ? "on" : "off"}. With your
          permission, this site records page paths, referral categories and
          resume downloads. A random session identifier estimates visitors. No
          precise location or fingerprint is collected.
        </p>
        <p>
          Enquiries are stored to respond to your request. Short-lived rate
          limits help prevent spam.
        </p>
        <div className="actions">
          <button className="btn" onClick={() => choose("yes")}>
            Allow analytics
          </button>
          <button className="btn outlineBtn" onClick={() => choose("no")}>
            Keep off
          </button>
        </div>
      </dialog>
    </>
  );
}
