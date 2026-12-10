"use client";

import { ArrowRight, CheckCircle2, ShieldCheck, Sliders, Wrench } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { HeroCinematicCanvas } from "./HeroCinematicCanvas";

interface HeroScene {
  id: string;
  src: string;
  alt: string;
  label: string;
  spec: string;
  accentHue: "crimson" | "cool" | "amber" | "ruby";
  motionClass: string;
}

const HERO_SCENES: HeroScene[] = [
  {
    id: "yokocho-alley",
    src: "/images/hero-yokocho.jpg",
    alt: "Xe JDM chạy đêm dưới mưa với đèn Bi-LED Akari Yokocho",
    label: "Tokyo Rain Spec",
    spec: "Bi-LED Laser · 6000K",
    accentHue: "crimson",
    motionClass: "animate-cinematic-dolly-a",
  },
  {
    id: "civic-night",
    src: "/images/build-civic-night.jpg",
    alt: "Honda Civic nâng cấp Bi-LED Yami V9 cắt nét dưới mưa đêm",
    label: "Honda Civic RS",
    spec: "Yami V9 · 9.800 lm",
    accentHue: "cool",
    motionClass: "animate-cinematic-dolly-b",
  },
  {
    id: "ranger-fog",
    src: "/images/build-ranger-rain.jpg",
    alt: "Bán tải lắp Bi-Gầm 3000K phá sương mù đèo núi",
    label: "Off-Road Fog Spec",
    spec: "Kitsune F30 · 3000K IP68",
    accentHue: "amber",
    motionClass: "animate-cinematic-dolly-a",
  },
  {
    id: "mazda-tokyo",
    src: "/images/build-mazda3-tokyo.jpg",
    alt: "Mazda 3 lên bộ đèn hậu LED khói Oni Sequential",
    label: "Mazda 3 Midnight",
    spec: "Oni OLED · Sequential",
    accentHue: "ruby",
    motionClass: "animate-cinematic-dolly-b",
  },
];

const SCENE_DURATION_MS = 6500;

export function HeroAlley() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SCENES.length);
    }, SCENE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, []);

  const currentScene = HERO_SCENES[activeIndex] ?? HERO_SCENES[0];

  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-white/[0.08] bg-[#09090b]"
    >
      {/* Multi-Scene Crossfade Animated Motion Backdrop */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden bg-black">
        {HERO_SCENES.map((scene, idx) => {
          const isActive = idx === activeIndex;
          return (
            <div
              key={scene.id}
              aria-hidden={!isActive}
              className={`absolute inset-0 transition-opacity duration-[1400ms] ease-in-out ${
                isActive ? "z-[1] opacity-100" : "z-0 opacity-0"
              }`}
            >
              <div className={`relative h-full w-full ${scene.motionClass}`}>
                <Image
                  src={scene.src}
                  alt={scene.alt}
                  fill
                  priority={idx === 0}
                  sizes="100vw"
                  className="object-cover object-center opacity-85"
                />
              </div>
            </div>
          );
        })}

        {/* Live 60fps Midnight Rain & Bokeh Atmospheric Layer */}
        <HeroCinematicCanvas accentHue={currentScene.accentHue} />

        {/* Editorial Readability Vignette (keeps right-side vehicle vivid & dramatic) */}
        <div className="absolute inset-0 z-[3] bg-gradient-to-r from-[#09090b] via-[#09090b]/78 to-[#09090b]/18" />
        <div className="absolute inset-0 z-[3] bg-gradient-to-t from-[#09090b] via-transparent to-[#09090b]/45" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 pt-16 pb-16 sm:px-6 lg:px-8 lg:pt-24 lg:pb-24">
        <div className="flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
          <div className="max-w-xl">
            <div className="mb-4 flex items-center gap-2.5">
              <span className="h-[2px] w-6 bg-[#dc2626]" />
              <span className="font-mono text-[11px] font-medium tracking-[0.2em] text-zinc-300 uppercase">
                AKARI YOKOCHO · JDM OPTICS
              </span>
            </div>

            <h1 className="font-display text-3xl leading-[1.12] font-bold tracking-[-0.025em] text-white sm:text-5xl">
              Quang học &amp; Phụ tùng
              <span className="mt-1 block text-zinc-300">ô tô chuẩn Nhật.</span>
            </h1>

            <p className="mt-4 font-mono text-xs tracking-wide text-zinc-300 sm:text-sm">
              Bi-LED Laser · Bi-Gầm 3000K · Cắm giắc zin OEM · Đạt đăng kiểm
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="#catalog"
                className="inline-flex items-center gap-2 rounded-md bg-[#dc2626] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#b91c1c]"
              >
                <span>Xem sản phẩm</span>
                <ArrowRight className="h-4 w-4" />
              </a>

              <Link
                href="/build-xe"
                className="inline-flex items-center gap-2 rounded-md border border-white/20 bg-black/45 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition hover:border-white/40 hover:bg-black/65"
              >
                <Sliders className="h-4 w-4 text-zinc-300" />
                <span>Phối xe</span>
              </Link>

              <a
                href="#simulator"
                className="px-2.5 py-2.5 text-sm font-medium text-zinc-200 transition hover:text-white"
              >
                Thử đèn →
              </a>
            </div>
          </div>

          {/* Minimalist Automotive Reel Scene Switcher (01 / 04) */}
          <div className="flex flex-col items-start gap-2.5 lg:items-end">
            <div className="text-left font-mono text-[11px] lg:text-right">
              <p className="font-semibold text-white">
                0{activeIndex + 1} / 0{HERO_SCENES.length} · {currentScene.label}
              </p>
              <p className="text-zinc-400">{currentScene.spec}</p>
            </div>
            <div className="flex items-center gap-2" role="tablist" aria-label="Chọn cảnh nền xe đêm">
              {HERO_SCENES.map((scene, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={scene.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={scene.label}
                    onClick={() => setActiveIndex(idx)}
                    className="group relative h-1 w-10 cursor-pointer overflow-hidden rounded-full bg-white/20 transition-all hover:bg-white/35"
                  >
                    {isActive && (
                      <span
                        key={activeIndex}
                        className="animate-scene-progress absolute inset-y-0 left-0 block rounded-full bg-white"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 border-t border-white/10 pt-6 sm:grid-cols-3">
          <div className="flex items-center gap-3">
            <Wrench className="h-4 w-4 shrink-0 text-zinc-400" />
            <div>
              <p className="text-xs font-semibold text-white">Plug &amp; Play 100%</p>
              <p className="text-xs text-zinc-400">Giắc zin, không cắt dây</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <ShieldCheck className="h-4 w-4 shrink-0 text-zinc-400" />
            <div>
              <p className="text-xs font-semibold text-white">Bảo hành 36 tháng</p>
              <p className="text-xs text-zinc-400">Điện tử · Đổi mới 1-1</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-zinc-400" />
            <div>
              <p className="text-xs font-semibold text-white">Mặt cắt Z-Step</p>
              <p className="text-xs text-zinc-400">Chống chói · Chuẩn đăng kiểm</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
