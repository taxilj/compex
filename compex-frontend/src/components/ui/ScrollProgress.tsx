"use client";

import { ArrowUp } from "lucide-react";
import { useEffect, useRef, useState } from "react";

/**
 * Lightweight page motion affordances. The scroll listener is passive and
 * coalesced with requestAnimationFrame so progress never competes with paint.
 */
export default function ScrollProgress() {
  const [progress, setProgress] = useState(0);
  const [showTop, setShowTop] = useState(false);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    const update = () => {
      if (frameRef.current !== null) return;
      frameRef.current = window.requestAnimationFrame(() => {
        const documentHeight = document.documentElement.scrollHeight - window.innerHeight;
        const nextProgress = documentHeight > 0 ? window.scrollY / documentHeight : 0;
        setProgress(Math.min(1, Math.max(0, nextProgress)));
        setShowTop(window.scrollY > 520);
        frameRef.current = null;
      });
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      if (frameRef.current !== null) window.cancelAnimationFrame(frameRef.current);
    };
  }, []);

  return (
    <>
      <div className="scroll-progress" aria-hidden="true">
        <span style={{ transform: `scaleX(${progress})` }} />
      </div>
      <button
        type="button"
        aria-label="Back to top"
        className={`scroll-top-button ${showTop ? "is-visible" : ""}`}
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      >
        <ArrowUp size={17} aria-hidden="true" />
      </button>
    </>
  );
}
