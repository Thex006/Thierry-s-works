"use client";

import { useEffect, useState } from "react";

/** A way back to the form from anywhere on the page. It steps aside while a form is on screen. */
export function TalkButton({ label }: { label: string }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const seen = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) seen.add(entry.target);
        else seen.delete(entry.target);
      }
      setShow(seen.size === 0);
    });
    document.querySelectorAll("[data-form-area]").forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);
  return (
    <a
      href="#talk"
      inert={!show}
      className={`btn btn-sun button-md fixed inset-x-5 bottom-4 z-30 border-2 border-night transition-[transform,opacity] duration-500 ease-out sm:left-auto sm:right-8 ${show ? "" : "translate-y-24 opacity-0"}`}
    >
      {label}
    </a>
  );
}
