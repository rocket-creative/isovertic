"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Makes every page section play like an explainer video: as a section scrolls into view, its headline,
// paragraphs, list items, cards, table rows and figures arrive one beat after another, and bold phrases
// get a highlighter sweep. Beats are marked here, in the browser, so the page without JavaScript (and every
// crawler) gets the full copy with nothing hidden. Reduced motion skips all of it.
const BEATS = [
  "h2", "h3", "p", "li", "blockquote", "figure", "tr", "fieldset", "form > div",
  ".copy-card", ".link-card", ".faq-item",
].join(",");
const STEP_MS = 110;
const MAX_STEPS = 8;

export function SceneMotion() {
  const pathname = usePathname();
  useEffect(() => {
    if (!window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
    const scenes = Array.from(document.querySelectorAll<HTMLElement>("[data-scene]"));
    const beats: HTMLElement[] = [];
    for (const scene of scenes) {
      for (const el of Array.from(scene.querySelectorAll<HTMLElement>(BEATS))) {
        // Skip anything inside a block that already animates itself, and anything inside another beat,
        // so a card and its own paragraphs do not each wait their turn.
        // A display: contents box (the list item around a link card) cannot fade, so its child takes the beat.
        // A closed FAQ answer never scrolls into view, so it is never a beat; its question row is.
        if (el.closest(".reveal, video, .hx, .faq-panel") ||getComputedStyle(el).display === "contents") continue;
        const parent = el.parentElement?.closest<HTMLElement>(BEATS);
        if (parent && scene.contains(parent) && getComputedStyle(parent).display !== "contents") continue;
        if (el.getBoundingClientRect().top < window.innerHeight * 0.9) continue; // already on screen at load
        el.classList.add("beat");
        beats.push(el);
      }
    }
    const io = new IntersectionObserver(
      (entries) => {
        // Everything that enters together plays in reading order, one beat apart.
        const arriving = entries.filter((e) => e.isIntersecting).map((e) => e.target as HTMLElement);
        arriving.sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top || a.getBoundingClientRect().left - b.getBoundingClientRect().left);
        arriving.forEach((el, i) => {
          el.style.setProperty("--beat-delay", `${Math.min(i, MAX_STEPS) * STEP_MS}ms`);
          el.classList.add("beat-in");
          io.unobserve(el);
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" },
    );
    beats.forEach((el) => io.observe(el));
    return () => {
      io.disconnect();
      beats.forEach((el) => el.classList.remove("beat", "beat-in"));
    };
  }, [pathname]);
  return null;
}
