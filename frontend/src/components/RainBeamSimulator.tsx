"use client";

import { CloudRain, Flame, Moon, SplitSquareHorizontal, Sun, Zap } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { MidnightRainCanvas, type RainBeamColorMode } from "./MidnightRainCanvas";
import { ScrollRevealStage } from "./ScrollRevealStage";

type BeamMode = RainBeamColorMode;

interface BeamProfile {
  id: BeamMode;
  label: string;
  kelvinText: string;
  rainPct: number;
  distanceMeters: number;
  leftBeamGradient: string;
  rightBeamGradient: string;
  fogCarpetGradient: string;
  cutLineColor: string;
  chromaRimColor: string;
  ambientClass: string;
}

const BEAM_PROFILES: BeamProfile[] = [
  {
    id: "off",
    label: "Tắt đèn",
    kelvinText: "0K · Chỉ ánh sáng môi trường",
    rainPct: 14,
    distanceMeters: 12,
    leftBeamGradient: "opacity-0",
    rightBeamGradient: "opacity-0",
    fogCarpetGradient: "opacity-0",
    cutLineColor: "transparent",
    chromaRimColor: "transparent",
    ambientClass: "brightness-[0.34] contrast-125",
  },
  {
    id: "3000k",
    label: "Bi-Gầm 3000K",
    kelvinText: "Vàng đậm · Phá sương & mưa lớn",
    rainPct: 96,
    distanceMeters: 95,
    leftBeamGradient: "opacity-0",
    rightBeamGradient: "opacity-0",
    fogCarpetGradient:
      "opacity-95 bg-[radial-gradient(ellipse_at_50%_94%,rgba(245,158,11,0.88)_0%,rgba(234,88,12,0.48)_42%,transparent_76%)]",
    cutLineColor: "rgba(251, 191, 36, 0.9)",
    chromaRimColor: "rgba(249, 115, 22, 0.65)",
    ambientClass: "brightness-[0.88] sepia-[0.22] contrast-110",
  },
  {
    id: "4300k",
    label: "Bi-LED 4300K",
    kelvinText: "Vàng nắng · Đi phố & đường trường",
    rainPct: 91,
    distanceMeters: 165,
    leftBeamGradient:
      "opacity-92 bg-[radial-gradient(ellipse_at_bottom,rgba(254,240,138,0.88)_0%,rgba(245,158,11,0.32)_55%,transparent_80%)]",
    rightBeamGradient:
      "opacity-92 bg-[radial-gradient(ellipse_at_bottom,rgba(254,240,138,0.88)_0%,rgba(245,158,11,0.32)_55%,transparent_80%)]",
    fogCarpetGradient:
      "opacity-40 bg-[radial-gradient(ellipse_at_50%_95%,rgba(251,191,36,0.4)_0%,transparent_68%)]",
    cutLineColor: "rgba(253, 224, 71, 0.9)",
    chromaRimColor: "rgba(96, 165, 250, 0.6)",
    ambientClass: "brightness-100 contrast-110",
  },
  {
    id: "6000k",
    label: "Bi-LED 6000K",
    kelvinText: "Trắng lạnh · 9.800 lm Laser",
    rainPct: 82,
    distanceMeters: 240,
    leftBeamGradient:
      "opacity-95 bg-[radial-gradient(ellipse_at_bottom,rgba(224,242,254,0.95)_0%,rgba(125,211,252,0.34)_54%,transparent_82%)]",
    rightBeamGradient:
      "opacity-95 bg-[radial-gradient(ellipse_at_bottom,rgba(224,242,254,0.95)_0%,rgba(125,211,252,0.34)_54%,transparent_82%)]",
    fogCarpetGradient:
      "opacity-28 bg-[radial-gradient(ellipse_at_50%_95%,rgba(186,230,253,0.36)_0%,transparent_65%)]",
    cutLineColor: "rgba(125, 211, 252, 0.98)",
    chromaRimColor: "rgba(129, 140, 248, 0.85)",
    ambientClass: "brightness-110 contrast-115",
  },
  {
    id: "combo",
    label: "Combo 5500K + 3000K",
    kelvinText: "Bi-LED chính + Bi-Gầm phá sương",
    rainPct: 99,
    distanceMeters: 280,
    leftBeamGradient:
      "opacity-95 bg-[radial-gradient(ellipse_at_bottom,rgba(248,250,252,0.92)_0%,rgba(147,197,253,0.32)_55%,transparent_80%)]",
    rightBeamGradient:
      "opacity-95 bg-[radial-gradient(ellipse_at_bottom,rgba(248,250,252,0.92)_0%,rgba(147,197,253,0.32)_55%,transparent_80%)]",
    fogCarpetGradient:
      "opacity-95 bg-[radial-gradient(ellipse_at_50%_95%,rgba(245,158,11,0.88)_0%,rgba(234,88,12,0.42)_44%,transparent_76%)]",
    cutLineColor: "rgba(224, 242, 254, 0.95)",
    chromaRimColor: "rgba(99, 102, 241, 0.82)",
    ambientClass: "brightness-115 contrast-115",
  },
];

interface RainBeamSimulatorProps {
  activeMode?: BeamMode;
  onModeChange?: (mode: BeamMode) => void;
}

export function RainBeamSimulator({
  activeMode,
  onModeChange,
}: RainBeamSimulatorProps = {}) {
  const [internalMode, setInternalMode] = useState<BeamMode>("combo");
  const mode = activeMode ?? internalMode;
  const [highBeam, setHighBeam] = useState(false);
  const [compareHalogen, setCompareHalogen] = useState(true);
  const [splitPct, setSplitPct] = useState(46);

  function selectMode(next: BeamMode) {
    setInternalMode(next);
    onModeChange?.(next);
  }

  const active = BEAM_PROFILES.find((p) => p.id === mode) ?? BEAM_PROFILES[4];
  const canHighBeam = mode !== "off";
  const highBeamActive = highBeam && canHighBeam;
  const effectiveDistance = highBeamActive ? active.distanceMeters + 140 : active.distanceMeters;

  return (
    <section
      id="simulator"
      className="border-y border-white/[0.09] bg-[#0e1017] py-14"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ScrollRevealStage variant="rise">
          <div className="mb-6 flex flex-col justify-between gap-2 md:flex-row md:items-end">
            <h2 className="font-display border-l-[3px] border-[#e11d2e] pl-3.5 text-2xl font-bold tracking-[-0.02em] text-white sm:text-3xl">
              Mô phỏng ánh sáng
            </h2>
            <p className="font-mono text-xs text-slate-300">
              Halogen 35W vs <span className="text-sky-300">Bi-LED</span> ·{" "}
              <span className="text-amber-300">Bi-Gầm 3000K</span> · Pha +80W
            </p>
          </div>
        </ScrollRevealStage>

        <ScrollRevealStage variant="rise">
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Optical Stage with 1px Rotating Laser Border Beam */}
            <div className="tech-beam-frame lg:col-span-8">
              <div className="tech-beam-inner relative overflow-hidden">
                <div className="relative h-80 w-full select-none sm:h-[430px]">
                <div className="relative h-full w-full">
                  <Image
                    src="/images/alley-beam-stage.jpg"
                    alt="Mô phỏng ánh sáng Bi-LED dưới mưa đêm"
                    fill
                    sizes="(max-width: 1024px) 100vw, 66vw"
                    className={`object-cover transition-all duration-500 ${active.ambientClass} ${
                      highBeamActive ? "brightness-125 contrast-120" : ""
                    }`}
                  />
                </div>

                {/* Dual Headlight Optical Projections */}
                <div
                  className={`animate-road-shimmer pointer-events-none absolute bottom-0 left-[7%] h-[78%] w-[46%] mix-blend-screen transition-all duration-500 ${active.leftBeamGradient}`}
                  style={{
                    clipPath: "polygon(32% 100%, 62% 100%, 96% 31%, 2% 38%)",
                  }}
                />
                <div
                  className={`animate-road-shimmer pointer-events-none absolute right-[7%] bottom-0 h-[78%] w-[46%] mix-blend-screen transition-all duration-500 ${active.rightBeamGradient}`}
                  style={{
                    clipPath: "polygon(38% 100%, 68% 100%, 98% 38%, 4% 31%)",
                    animationDelay: "0.4s",
                  }}
                />

                {/* Low-Mounted Bi-Fog */}
                <div
                  className={`animate-road-shimmer pointer-events-none absolute inset-x-0 bottom-0 h-[56%] mix-blend-screen transition-all duration-500 ${active.fogCarpetGradient}`}
                  style={{
                    clipPath: "polygon(16% 100%, 84% 100%, 100% 34%, 0% 34%)",
                  }}
                />

                {/* High-Beam Laser */}
                {highBeamActive && (
                  <>
                    <div
                      className="pointer-events-none absolute inset-x-[16%] bottom-0 h-[94%] bg-[radial-gradient(ellipse_at_50%_62%,rgba(224,242,254,0.96)_0%,rgba(56,189,248,0.46)_42%,transparent_76%)] mix-blend-screen transition-opacity duration-150"
                      style={{
                        clipPath: "polygon(36% 100%, 64% 100%, 84% 8%, 16% 8%)",
                      }}
                    />
                    <div
                      className="pointer-events-none absolute inset-x-[28%] bottom-0 h-[88%] bg-[radial-gradient(ellipse_at_50%_52%,rgba(255,255,255,0.9)_0%,rgba(125,211,252,0.35)_38%,transparent_72%)] mix-blend-screen"
                      style={{
                        clipPath: "polygon(43% 100%, 57% 100%, 72% 12%, 28% 12%)",
                      }}
                    />
                  </>
                )}

                {/* Z-Step Cut-off Line */}
                {mode !== "off" && (
                  <div className="pointer-events-none absolute top-[47%] right-[8%] left-[8%] h-3">
                    <svg
                      viewBox="0 0 800 24"
                      preserveAspectRatio="none"
                      className="h-full w-full overflow-visible"
                    >
                      <polyline
                        points="0,14 350,14 405,6 800,6"
                        fill="none"
                        stroke={active.chromaRimColor}
                        strokeWidth="3"
                        opacity="0.65"
                      />
                      <polyline
                        points="0,16 350,16 405,8 800,8"
                        fill="none"
                        stroke={active.cutLineColor}
                        strokeWidth="1.6"
                      />
                    </svg>
                  </div>
                )}

                {/* Rain Layer */}
                <div className="pointer-events-none absolute inset-0 z-10">
                  <MidnightRainCanvas
                    intensity="simulator"
                    beamMode={mode}
                    highBeam={highBeamActive}
                  />
                </div>

                {/* Before / After Halogen Split */}
                {compareHalogen && (
                  <>
                    <div
                      className="pointer-events-none absolute inset-0 z-20"
                      style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
                    >
                      <Image
                        src="/images/alley-beam-stage.jpg"
                        alt="Đèn Halogen Zin 35W"
                        fill
                        sizes="(max-width: 1024px) 100vw, 66vw"
                        className="object-cover brightness-[0.42] contrast-115 sepia-[0.28]"
                      />
                      <div
                        className="absolute inset-x-[12%] bottom-0 h-[44%] bg-[radial-gradient(ellipse_at_bottom,rgba(217,119,6,0.34)_0%,rgba(120,53,15,0.12)_52%,transparent_80%)] mix-blend-screen"
                        style={{
                          clipPath: "polygon(30% 100%, 70% 100%, 84% 45%, 16% 45%)",
                        }}
                      />
                      <span className="absolute top-14 left-4 rounded border border-white/15 bg-black/75 px-2.5 py-1 font-mono text-[10px] font-medium text-zinc-300 backdrop-blur-sm">
                        Halogen 35W · 38m
                      </span>
                    </div>

                    <div
                      className="pointer-events-none absolute inset-y-0 z-30 w-[1.5px] bg-white/80"
                      style={{ left: `${splitPct}%` }}
                    >
                      <div className="absolute top-1/2 left-1/2 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-[#09090b]/90 text-white shadow-lg">
                        <SplitSquareHorizontal className="h-3.5 w-3.5" />
                      </div>
                    </div>

                    <input
                      type="range"
                      min={12}
                      max={88}
                      value={splitPct}
                      onChange={(e) => setSplitPct(Number(e.target.value))}
                      aria-label="Kéo để so sánh đèn Halogen zin và đèn nâng cấp"
                      className="absolute inset-x-0 top-14 bottom-20 z-30 w-full cursor-ew-resize opacity-0"
                    />
                  </>
                )}

                {/* Top Controls */}
                <div className="absolute top-3.5 right-3.5 left-3.5 z-40 flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded border border-white/15 bg-black/75 px-2.5 py-1 font-mono text-[11px] font-medium text-white backdrop-blur-md">
                    {active.label}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCompareHalogen((prev) => !prev)}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium backdrop-blur-md transition ${
                        compareHalogen
                          ? "border-white bg-white text-zinc-950"
                          : "border-white/15 bg-black/75 text-zinc-200 hover:border-white/35"
                      }`}
                    >
                      <SplitSquareHorizontal className="h-3.5 w-3.5" />
                      <span>So sánh zin</span>
                    </button>

                    <button
                      type="button"
                      disabled={!canHighBeam}
                      onClick={() => setHighBeam((prev) => !prev)}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium backdrop-blur-md transition disabled:cursor-not-allowed disabled:opacity-40 ${
                        highBeamActive
                          ? "border-sky-300 bg-sky-300 text-zinc-950"
                          : "border-white/15 bg-black/75 text-zinc-200 hover:border-white/35"
                      }`}
                    >
                      <Zap className="h-3.5 w-3.5" />
                      <span>Pha +80W</span>
                    </button>
                  </div>
                </div>

                {/* Compact Telemetry Strip */}
                <div className="absolute right-3.5 bottom-3.5 left-3.5 z-40 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-white/12 bg-black/82 px-4 py-2.5 backdrop-blur-md">
                  <span className="font-mono text-xs text-slate-200">{active.kelvinText}</span>
                  <div className="flex items-center gap-5 font-mono text-xs">
                    <span className="text-slate-400">
                      Xuyên mưa <strong className="text-amber-300">{active.rainPct}%</strong>
                    </span>
                    <span className="text-slate-400">
                      Tầm xa <strong className="text-sky-300">{effectiveDistance}m</strong>
                    </span>
                  </div>
                </div>
              </div>
              </div>
            </div>

            {/* Right Clean Mode Switcher */}
            <div className="flex flex-col justify-between gap-3 rounded-xl border border-white/12 bg-[#12141c] p-4 lg:col-span-4">
              <div className="space-y-2">
                <p className="font-mono text-[11px] font-semibold tracking-wider text-slate-300 uppercase">
                  Chế độ chiếu sáng
                </p>
                {BEAM_PROFILES.map((profile) => {
                  const selected = mode === profile.id;
                  return (
                    <button
                      key={profile.id}
                      type="button"
                      onClick={() => {
                        selectMode(profile.id);
                        if (profile.id === "off") setHighBeam(false);
                      }}
                      className={`flex w-full cursor-pointer items-center justify-between rounded-lg border px-3.5 py-3 text-left transition ${
                        selected
                          ? "border-[#e11d2e] bg-[#e11d2e]/15"
                          : "border-white/[0.08] bg-[#0a0b0f] hover:border-white/25"
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          {profile.id === "off" ? (
                            <Moon className="h-3.5 w-3.5 text-slate-500" />
                          ) : profile.id === "3000k" ? (
                            <CloudRain className="h-3.5 w-3.5 text-amber-400" />
                          ) : profile.id === "combo" ? (
                            <Flame className="h-3.5 w-3.5 text-[#f43f5e]" />
                          ) : (
                            <Sun className="h-3.5 w-3.5 text-sky-300" />
                          )}
                          <span className="text-xs font-semibold text-white sm:text-sm">
                            {profile.label}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-slate-400">{profile.kelvinText}</p>
                      </div>
                      <span
                        className={`font-mono text-[11px] font-semibold ${
                          selected ? "text-amber-300" : "text-slate-400"
                        }`}
                      >
                        {profile.distanceMeters}m
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-2.5 font-mono text-[11px] text-amber-200">
                Gợi ý: <span className="font-semibold text-white">Combo 5500K + 3000K</span> cho phố &amp; mưa đèo.
              </div>
            </div>
          </div>
        </ScrollRevealStage>
      </div>
    </section>
  );
}
