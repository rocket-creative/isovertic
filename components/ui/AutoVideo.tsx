"use client";
import { useEffect, useRef } from "react";

// A silent video that plays itself while it is on screen and pauses when it leaves, like a moving
// illustration. The controls stay, so a reader can pause, scrub or go full screen. Reduced motion
// leaves it paused on its poster until the reader presses play.
export function AutoVideo(props: React.VideoHTMLAttributes<HTMLVideoElement> & { children?: React.ReactNode }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || !window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
    let userPaused = false;
    const onPause = () => { if (!document.hidden && v.dataset.auto !== "1") userPaused = true; };
    v.addEventListener("pause", onPause);
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !userPaused) {
          v.play().catch(() => {});
        } else if (!e.isIntersecting && !v.paused) {
          v.dataset.auto = "1";
          v.pause();
          v.dataset.auto = "";
        }
      },
      { threshold: 0.5 },
    );
    io.observe(v);
    return () => { io.disconnect(); v.removeEventListener("pause", onPause); };
  }, []);
  return <video ref={ref} {...props} />;
}
