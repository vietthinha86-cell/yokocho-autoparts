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
  lumens: string;
  kelvin: string;
  cutoff: string;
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
    lumens: "9.800 LM",
    kelvin: "6000K",
    cutoff: "Z-STEP 0.7°",
    accentHue: "crimson",
    motionClass: "animate-cinematic-dolly-a",
  },
  {
    id: "civic-night",
    src: "/images/build-civic-night.jpg",
    alt: "Honda Civic nâng cấp Bi-LED Yami V9 cắt nét dưới mưa đêm",
    label: "Honda Civic RS",
    spec: "Yami V9 · 9.800 lm",
    lumens: "9.800 LM",
    kelvin: "5500K",
    cutoff: "LASER +80W",
    accentHue: "cool",
    motionClass: "animate-cinematic-dolly-b",
  },
  {
    id: "ranger-fog",
    src: "/images/build-ranger-rain.jpg",
    alt: "Bán tải lắp Bi-Gầm 3000K phá sương mù đèo núi",
    label: "Off-Road Fog Spec",
    spec: "Kitsune F30 · 3000K IP68",
    lumens: "6.400 LM",
    kelvin: "3000K",
    cutoff: "IP68 SEAL",
    accentHue: "amber",
    motionClass: "animate-cinematic-dolly-a",
  },
  {
    id: "mazda-tokyo",
    src: "/images/build-mazda3-tokyo.jpg",
    alt: "Mazda 3 lên bộ đèn hậu LED khói Oni Sequential",
    label: "Mazda 3 Midnight",
    spec: "Oni OLED · Sequential",
    lumens: "OLED 630nm",
    kelvin: "CRIMSON",
    cutoff: "CANBUS ZIN",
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
      className="relative overflow-hidden border-b border-white/[0.1] bg-[#07080c]"
    >
      {/* Multi-Scene Crossfade Animated Motion Backdrop */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden bg-black">
        {HERO_SCENES.map((scene, idx) => {
          const isActive = idx === activeIndex;
          return (
            <div
              key={scene.id}
              aria-hidden={!isActive}
              className={`absolute inset-0 transition-opacity duration-[1300ms] ease-in-out ${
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
                  className="photo-razor object-cover object-center opacity-92"
                />
              </div>
            </div>
          );
        })}

        {/* Live 60fps Adaptive Matrix-LED Scan, Rain & Bokeh Layer */}
        <HeroCinematicCanvas accentHue={currentScene.accentHue} />

        {/* Razor-sharp editorial scrim keeping vehicle vivid */}
        <div className="absolute inset-0 z-[3] bg-gradient-to-r from-[#07080c]/96 via-[#07080c]/72 to-[#07080c]/10" />
        <div className="absolute inset-0 z-[3] bg-gradient-to-t from-[#07080c] via-transparent to-[#07080c]/38" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 pt-16 pb-16 sm:px-6 lg:px-8 lg:pt-28 lg:pb-24">
        <div className="flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
          <div className="max-w-xl">
            <div className="mb-4 inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 backdrop-blur-xl">
              <span className="h-1.5 w-1.5 rounded-full bg-[#e11d2e]" />
              <span className="font-mono text-[10px] font-semibold tracking-[0.2em] text-slate-200 uppercase">
                AKARI YOKOCHO · ADAPTIVE JDM OPTICS
              </span>
            </div>

            <h1 className="font-display text-3xl leading-[1.08] font-bold tracking-[-0.03em] sm:text-5xl lg:text-[3.6rem]">
              <span className="text-titanium block">Quang học &amp; Phụ tùng</span>
              <span className="mt-1 block text-slate-200">
                ô tô chuẩn Nhật<span className="text-[#e11d2e]">.</span>
              </span>
            </h1>

            <p className="mt-4 font-mono text-xs tracking-wide text-slate-300 sm:text-sm">
              Bi-LED <span className="text-sky-300">Laser</span> · Bi-Gầm{" "}
              <span className="text-amber-300">3000K</span> · Giắc zin OEM · Đạt đăng kiểm
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="#catalog"
                className="btn-machined-red inline-flex items-center gap-2 rounded-md px-5 py-2.5 text-sm font-semibold text-white"
              >
                <span>Xem sản phẩm</span>
                <ArrowRight className="h-4 w-4" />
              </a>

              <Link
                href="/build-xe"
                className="inline-flex items-center gap-2 rounded-md border border-amber-400/45 bg-amber-500/12 px-5 py-2.5 text-sm font-semibold text-amber-200 backdrop-blur-xl transition hover:border-amber-300 hover:bg-amber-500/22 active:scale-[0.98]"
              >
                <Sliders className="h-4 w-4 text-amber-300" />
                <span>Phối xe</span>
              </Link>

              <a
                href="#simulator"
                className="px-2.5 py-2.5 text-sm font-medium text-sky-300 transition hover:text-white"
              >
                Thử đèn →
              </a>
            </div>
          </div>

          {/* VisionOS-style Frosted Glass Telemetry & Scene Switcher */}
          <div className="flex flex-col items-start gap-3 lg:items-end">
            <div className="rounded-xl border border-white/15 bg-[#0b0e16]/72 p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-2xl">
              <div className="flex items-center justify-between gap-6 border-b border-white/10 pb-2 font-mono text-[11px]">
                <span className="font-semibold text-white">
                  <span className="text-[#f43f5e]">0{activeIndex + 1}</span> / 0{HERO_SCENES.length} ·{" "}
                  {currentScene.label}
                </span>
                <span className="text-amber-300">{currentScene.spec}</span>
              </div>

              <div className="mt-2.5 grid grid-cols-3 gap-4 font-mono tabular-nums">
                <div>
                  <p className="text-[9px] tracking-wider text-slate-400 uppercase">Quang thông</p>
                  <p className="mt-0.5 text-xs font-bold text-white">{currentScene.lumens}</p>
                </div>
                <div>
                  <p className="text-[9px] tracking-wider text-slate-400 uppercase">Nhiệt màu</p>
                  <p className="mt-0.5 text-xs font-bold text-amber-300">{currentScene.kelvin}</p>
                </div>
                <div>
                  <p className="text-[9px] tracking-wider text-slate-400 uppercase">Chuẩn</p>
                  <p className="mt-0.5 text-xs font-bold text-sky-300">{currentScene.cutoff}</p>
                </div>
              </div>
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
                    className="group relative h-1.5 w-11 cursor-pointer overflow-hidden rounded-full bg-white/20 transition-all hover:bg-white/35"
                  >
                    {isActive && (
                      <span
                        key={activeIndex}
                        className="animate-scene-progress absolute inset-y-0 left-0 block rounded-full bg-[#e11d2e]"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 border-t border-white/12 pt-6 sm:grid-cols-3">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-rose-500/35 bg-rose-500/12">
              <Wrench className="h-4 w-4 text-[#f43f5e]" />
            </span>
            <div>
              <p className="text-xs font-semibold text-white">Plug &amp; Play 100%</p>
              <p className="text-xs text-slate-400">Giắc zin, không cắt dây</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-amber-500/35 bg-amber-500/12">
              <ShieldCheck className="h-4 w-4 text-amber-400" />
            </span>
            <div>
              <p className="text-xs font-semibold text-white">Bảo hành 36 tháng</p>
              <p className="text-xs text-slate-400">Điện tử · Đổi mới 1-1</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-sky-500/35 bg-sky-500/12">
              <CheckCircle2 className="h-4 w-4 text-sky-400" />
            </span>
            <div>
              <p className="text-xs font-semibold text-white">Mặt cắt Z-Step</p>
              <p className="text-xs text-slate-400">Chống chói · Chuẩn đăng kiểm</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
