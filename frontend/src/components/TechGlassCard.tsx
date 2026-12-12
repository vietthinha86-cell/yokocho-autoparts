"use client";

import { type ReactNode, useRef } from "react";

interface TechGlassCardProps {
  children: ReactNode;
  className?: string;
  maxTiltDeg?: number;
}

export function TechGlassCard({
  children,
  className = "",
  maxTiltDeg = 3.6,
}: TechGlassCardProps) {
  const cardRef = useRef<HTMLElement | null>(null);

  function handlePointerMove(e: React.PointerEvent<HTMLElement>) {
    if (e.pointerType !== "mouse") return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const nx = x / Math.max(1, rect.width) - 0.5;
    const ny = y / Math.max(1, rect.height) - 0.5;

    el.style.setProperty("--mx", `${x.toFixed(1)}px`);
    el.style.setProperty("--my", `${y.toFixed(1)}px`);
    el.style.setProperty("--rx", `${(-ny * maxTiltDeg * 2).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${(nx * maxTiltDeg * 2).toFixed(2)}deg`);
    el.style.setProperty("--ty", "-3px");
    el.style.setProperty("--spot-o", "1");
  }

  function handlePointerLeave() {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--ty", "0px");
    el.style.setProperty("--spot-o", "0");
  }

  return (
    <article
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`tech-glass-card group overflow-hidden ${className}`}
    >
      {children}
    </article>
  );
}
