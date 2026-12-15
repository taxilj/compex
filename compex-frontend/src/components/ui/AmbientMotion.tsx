"use client";

import { useEffect, useRef } from "react";

/** Lightweight ambient motion layer for public pages. */
export default function AmbientMotion() {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    let frame: number | null = null;
    let pointerX = 0;
    let pointerY = 0;
    const update = () => {
      if (frame !== null) return;
      frame = window.requestAnimationFrame(() => {
        layer.style.setProperty("--motion-x", `${pointerX}px`);
        layer.style.setProperty("--motion-y", `${pointerY}px`);
        frame = null;
      });
    };
    const onPointerMove = (event: PointerEvent) => {
      pointerX = (event.clientX / window.innerWidth - 0.5) * 26;
      pointerY = (event.clientY / window.innerHeight - 0.5) * 18;
      update();
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={layerRef} className="ambient-motion" aria-hidden="true">
      <span className="ambient-orb ambient-orb-one" />
      <span className="ambient-orb ambient-orb-two" />
      <span className="ambient-orb ambient-orb-three" />
      <span className="ambient-grid" />
    </div>
  );
}
