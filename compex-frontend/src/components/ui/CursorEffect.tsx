"use client";

import { useEffect, useRef } from "react";

/** Desktop-only cursor ambience. The native cursor stays visible for clarity. */
export default function CursorEffect() {
  const effectRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const effect = effectRef.current;
    const finePointer = window.matchMedia?.("(pointer: fine)").matches;
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (!effect || !finePointer || reducedMotion) return;

    let frame: number | null = null;
    let x = 0;
    let y = 0;
    const render = () => {
      if (frame !== null) return;
      frame = window.requestAnimationFrame(() => {
        effect.style.setProperty("--cursor-x", `${x}px`);
        effect.style.setProperty("--cursor-y", `${y}px`);
        frame = null;
      });
    };
    const onMove = (event: PointerEvent) => {
      x = event.clientX;
      y = event.clientY;
      effect.classList.remove("is-hidden");
      render();
    };
    const onOver = (event: PointerEvent) => {
      const target = event.target as Element | null;
      effect.classList.toggle("is-target", Boolean(target?.closest("a, button, input, select, textarea, [role='button']")));
    };
    const onDown = () => effect.classList.add("is-pressed");
    const onUp = () => effect.classList.remove("is-pressed");
    const onLeave = () => {
      effect.classList.add("is-hidden");
      effect.classList.remove("is-target", "is-pressed");
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    document.addEventListener("pointerdown", onDown, { passive: true });
    document.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("blur", onLeave);
    document.documentElement.addEventListener("mouseleave", onLeave);
    return () => {
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointerup", onUp);
      window.removeEventListener("blur", onLeave);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={effectRef} className="cursor-effect is-hidden" aria-hidden="true">
      <span className="cursor-aura" />
      <span className="cursor-dot" />
    </div>
  );
}
