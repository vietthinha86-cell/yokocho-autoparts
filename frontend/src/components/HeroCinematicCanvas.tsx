"use client";

import { useEffect, useRef } from "react";

interface HeroCinematicCanvasProps {
  accentHue: "crimson" | "cool" | "amber" | "ruby";
}

interface RainDrop {
  x: number;
  y: number;
  len: number;
  speed: number;
  alpha: number;
  width: number;
}

interface BokehOrb {
  x: number;
  y: number;
  radius: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
  tint: "accent" | "white" | "amber";
}

const ACCENT_RGB: Record<HeroCinematicCanvasProps["accentHue"], [number, number, number]> = {
  crimson: [225, 29, 46],
  cool: [56, 189, 248],
  amber: [245, 158, 11],
  ruby: [244, 63, 94],
};

export function HeroCinematicCanvas({ accentHue }: HeroCinematicCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const accentRef = useRef<[number, number, number]>(ACCENT_RGB[accentHue]);

  useEffect(() => {
    accentRef.current = ACCENT_RGB[accentHue];
  }, [accentHue]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let rafId = 0;
    let drops: RainDrop[] = [];
    let orbs: BokehOrb[] = [];

    const pointer = { x: 0.72, y: 0.45, tx: 0.72, ty: 0.45 };

    function resize() {
      if (!canvas || !ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const dropCount = Math.min(100, Math.max(45, Math.floor(width / 14)));
      drops = Array.from({ length: dropCount }, () => {
        const depth = Math.random();
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          len: 14 + depth * 28,
          speed: 7.5 + depth * 11,
          alpha: 0.09 + depth * 0.17,
          width: 0.6 + depth * 0.75,
        };
      });

      const tints: BokehOrb["tint"][] = ["accent", "white", "amber"];
      orbs = Array.from({ length: 14 }, (_, idx) => ({
        x: width * (0.28 + Math.random() * 0.72),
        y: height * (0.12 + Math.random() * 0.76),
        radius: 26 + Math.random() * 68,
        vx: (Math.random() - 0.5) * 0.22,
        vy: -0.06 - Math.random() * 0.16,
        alpha: 0.038 + Math.random() * 0.055,
        phase: Math.random() * Math.PI * 2,
        tint: tints[idx % tints.length],
      }));
    }

    function onMouseMove(e: MouseEvent) {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      if (e.clientY > rect.bottom + 80) return;
      pointer.tx = Math.min(1, Math.max(0, (e.clientX - rect.left) / Math.max(1, rect.width)));
      pointer.ty = Math.min(1, Math.max(0, (e.clientY - rect.top) / Math.max(1, rect.height)));
    }

    resize();
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("mousemove", onMouseMove, { passive: true });

    let time = 0;

    const render = () => {
      rafId = window.requestAnimationFrame(render);
      if (document.hidden || !ctx) return;

      time += 0.016;
      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;

      ctx.clearRect(0, 0, width, height);

      const [ar, ag, ab] = accentRef.current;
      const gx = width * pointer.x;
      const gy = height * pointer.y;

      // 1. Adaptive Matrix-LED / LiDAR ultra-crisp optical scan beam (next-gen precision)
      const scanY = ((time * 42) % (height + 160)) - 80;
      const scanGrad = ctx.createLinearGradient(0, scanY - 36, 0, scanY + 36);
      scanGrad.addColorStop(0, "rgba(56, 189, 248, 0)");
      scanGrad.addColorStop(0.5, `rgba(${ar}, ${ag}, ${ab}, 0.08)`);
      scanGrad.addColorStop(1, "rgba(56, 189, 248, 0)");
      ctx.fillStyle = scanGrad;
      ctx.fillRect(0, scanY - 36, width, 72);

      // Hairline 0.75px optical laser scan edge
      ctx.strokeStyle = `rgba(${ar}, ${ag}, ${ab}, 0.24)`;
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      ctx.moveTo(width * 0.35, scanY);
      ctx.lineTo(width, scanY);
      ctx.stroke();

      // 2. Subtle cursor-reactive Adaptive Beam Cone + precision focal glint
      const glow = ctx.createRadialGradient(gx, gy, 0, gx, gy, Math.max(width, height) * 0.4);
      glow.addColorStop(0, `rgba(${ar}, ${ag}, ${ab}, 0.16)`);
      glow.addColorStop(0.35, `rgba(56, 189, 248, 0.05)`);
      glow.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      // Ultra-crisp optical lens flare crosshair glint around pointer on right stage
      if (pointer.x > 0.32) {
        const crossLen = 28;
        const flareGrad = ctx.createLinearGradient(gx - crossLen * 2, gy, gx + crossLen * 2, gy);
        flareGrad.addColorStop(0, "rgba(255,255,255,0)");
        flareGrad.addColorStop(0.5, "rgba(248,250,252,0.28)");
        flareGrad.addColorStop(1, "rgba(255,255,255,0)");
        ctx.strokeStyle = flareGrad;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(gx - crossLen * 2, gy);
        ctx.lineTo(gx + crossLen * 2, gy);
        ctx.stroke();
      }

      // 3. Soft out-of-focus cinematic night bokeh orbs
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (const orb of orbs) {
        orb.x += orb.vx + Math.sin(time * 0.45 + orb.phase) * 0.08;
        orb.y += orb.vy;
        if (orb.y + orb.radius < -20) {
          orb.y = height + orb.radius + 10;
          orb.x = width * (0.25 + Math.random() * 0.75);
        }
        if (orb.x < -orb.radius) orb.x = width + orb.radius;
        if (orb.x > width + orb.radius) orb.x = -orb.radius;

        const pulse = 0.75 + 0.25 * Math.sin(time * 1.1 + orb.phase);
        const a = orb.alpha * pulse;
        const color =
          orb.tint === "accent"
            ? `${ar}, ${ag}, ${ab}`
            : orb.tint === "amber"
              ? "245, 158, 11"
              : "226, 232, 240";

        const grad = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, orb.radius);
        grad.addColorStop(0, `rgba(${color}, ${a.toFixed(3)})`);
        grad.addColorStop(0.55, `rgba(${color}, ${(a * 0.35).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${color}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orb.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 4. Razor-crisp diagonal night rain streaks catching beam light
      ctx.save();
      ctx.lineCap = "round";
      const windX = -1.6;
      for (const d of drops) {
        d.x += windX * (d.speed * 0.14);
        d.y += d.speed;
        if (d.y - d.len > height) {
          d.y = -d.len - Math.random() * 60;
          d.x = Math.random() * (width + 120);
        }
        if (d.x < -40) {
          d.x = width + 40;
        }

        const dx = (d.x - gx) / width;
        const dy = (d.y - gy) / height;
        const nearLight = Math.max(0, 1 - Math.hypot(dx, dy) * 2.1);
        const alpha = Math.min(0.52, d.alpha + nearLight * 0.26);

        ctx.strokeStyle =
          nearLight > 0.22
            ? `rgba(${Math.round(220 + (ar - 220) * 0.38)}, ${Math.round(228 + (ag - 228) * 0.38)}, ${Math.round(240 + (ab - 240) * 0.38)}, ${alpha.toFixed(3)})`
            : `rgba(226, 232, 240, ${alpha.toFixed(3)})`;
        ctx.lineWidth = d.width;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - windX * (d.len * 0.11), d.y - d.len);
        ctx.stroke();
      }
      ctx.restore();
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMouseMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[2] h-full w-full"
    />
  );
}
