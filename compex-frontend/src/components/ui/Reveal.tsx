"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

/**
 * Small, dependency-free entrance animation for content that enters the viewport.
 * It stays visible when JavaScript is unavailable and respects reduced-motion.
 */
export function Reveal({ children, className = "", delay = 0 }: RevealProps) {
  const elementRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    const reveal = () => {
      element.classList.remove("is-hidden");
      element.classList.add("is-revealed");
    };

    const prefersReducedMotion = typeof window.matchMedia === "function"
      && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion || typeof IntersectionObserver === "undefined") {
      reveal();
      return;
    }

    // Keep the SSR/no-JavaScript state visible, then hide only after the
    // browser has mounted and an observer is ready. This avoids a blank page
    // while keeping the reveal animation independent of React re-renders.
    element.classList.add("is-hidden");
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        reveal();
        observer.disconnect();
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const style = { "--reveal-delay": `${delay}ms` } as CSSProperties;

  return (
    <div ref={elementRef} className={`reveal-on-scroll ${className}`} style={style}>
      {children}
    </div>
  );
}
