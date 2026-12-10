"use client";

import { CloudRain, Download, Volume2, VolumeX } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

interface RainAudioNodes {
  ctx: AudioContext;
  masterGain: GainNode;
  sources: AudioBufferSourceNode[];
}

function createStereoNoiseBuffer(
  ctx: AudioContext,
  durationSeconds: number,
  mode: "pink" | "brown",
): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * durationSeconds);
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);

  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
    let lastBrown = 0;

    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      if (mode === "pink") {
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.969 * b2 + white * 0.153852;
        b3 = 0.8665 * b3 + white * 0.3104856;
        b4 = 0.55 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.016898;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
        b6 = white * 0.115926;
      } else {
        lastBrown = (lastBrown + 0.02 * white) / 1.02;
        data[i] = lastBrown * 1.4;
      }
    }

    // Smooth crossfade at loop boundaries to avoid clicks
    const fadeSamples = Math.min(2048, Math.floor(length / 10));
    for (let i = 0; i < fadeSamples; i++) {
      const t = i / fadeSamples;
      const tailIdx = length - fadeSamples + i;
      data[i] = data[i] * t + data[tailIdx] * (1 - t);
    }
  }
  return buffer;
}

export function YokochoAmbientDock() {
  const pathname = usePathname();
  const [rainPlaying, setRainPlaying] = useState(false);
  const [volumeLevel, setVolumeLevel] = useState<"soft" | "full">("soft");
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installedHint, setInstalledHint] = useState(false);
  const audioRef = useRef<RainAudioNodes | null>(null);

  // Register Service Worker & listen for PWA install prompt
  useEffect(() => {
    if (typeof window === "undefined") return;

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Ignore registration issues in restricted private modes
      });
    }

    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };

    const onAppInstalled = () => {
      setDeferredPrompt(null);
      setInstalledHint(true);
      window.setTimeout(() => setInstalledHint(false), 3500);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onAppInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, []);

  // Cleanup AudioContext on unmount
  useEffect(() => {
    return () => {
      const nodes = audioRef.current;
      if (nodes) {
        nodes.sources.forEach((src) => {
          try {
            src.stop();
          } catch {
            // Already stopped
          }
        });
        nodes.ctx.close().catch(() => {});
        audioRef.current = null;
      }
    };
  }, []);

  // Hide dock on admin pages to keep admin tables clean
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  function ensureRainGraph(): RainAudioNodes | null {
    if (audioRef.current) return audioRef.current;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    masterGain.connect(ctx.destination);

    // Layer 1: Mid rain shower on alley asphalt (pink noise -> bandpass)
    const rainSource = ctx.createBufferSource();
    rainSource.buffer = createStereoNoiseBuffer(ctx, 4, "pink");
    rainSource.loop = true;

    const rainFilter = ctx.createBiquadFilter();
    rainFilter.type = "bandpass";
    rainFilter.frequency.setValueAtTime(1150, ctx.currentTime);
    rainFilter.Q.setValueAtTime(0.55, ctx.currentTime);

    const rainGain = ctx.createGain();
    rainGain.gain.setValueAtTime(0.65, ctx.currentTime);

    rainSource.connect(rainFilter);
    rainFilter.connect(rainGain);
    rainGain.connect(masterGain);

    // Layer 2: Warm low alley rumble (brown noise -> lowpass)
    const rumbleSource = ctx.createBufferSource();
    rumbleSource.buffer = createStereoNoiseBuffer(ctx, 5, "brown");
    rumbleSource.loop = true;

    const rumbleFilter = ctx.createBiquadFilter();
    rumbleFilter.type = "lowpass";
    rumbleFilter.frequency.setValueAtTime(240, ctx.currentTime);

    const rumbleGain = ctx.createGain();
    rumbleGain.gain.setValueAtTime(0.42, ctx.currentTime);

    rumbleSource.connect(rumbleFilter);
    rumbleFilter.connect(rumbleGain);
    rumbleGain.connect(masterGain);

    // Layer 3: Fine droplet shimmer (pink noise -> highpass)
    const mistSource = ctx.createBufferSource();
    mistSource.buffer = createStereoNoiseBuffer(ctx, 3.2, "pink");
    mistSource.loop = true;

    const mistFilter = ctx.createBiquadFilter();
    mistFilter.type = "highpass";
    mistFilter.frequency.setValueAtTime(3400, ctx.currentTime);

    const mistGain = ctx.createGain();
    mistGain.gain.setValueAtTime(0.14, ctx.currentTime);

    mistSource.connect(mistFilter);
    mistFilter.connect(mistGain);
    mistGain.connect(masterGain);

    rainSource.start();
    rumbleSource.start();
    mistSource.start();

    const nodes: RainAudioNodes = {
      ctx,
      masterGain,
      sources: [rainSource, rumbleSource, mistSource],
    };
    audioRef.current = nodes;
    return nodes;
  }

  async function toggleMidnightRain() {
    const nodes = ensureRainGraph();
    if (!nodes) return;

    if (nodes.ctx.state === "suspended") {
      await nodes.ctx.resume();
    }

    const now = nodes.ctx.currentTime;
    const targetVol = volumeLevel === "soft" ? 0.24 : 0.48;

    if (!rainPlaying) {
      nodes.masterGain.gain.cancelScheduledValues(now);
      nodes.masterGain.gain.setValueAtTime(Math.max(0.0001, nodes.masterGain.gain.value), now);
      nodes.masterGain.gain.linearRampToValueAtTime(targetVol, now + 0.45);
      setRainPlaying(true);
    } else {
      nodes.masterGain.gain.cancelScheduledValues(now);
      nodes.masterGain.gain.setValueAtTime(nodes.masterGain.gain.value, now);
      nodes.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.35);
      setRainPlaying(false);
    }
  }

  function cycleVolumeLevel() {
    const nextLevel = volumeLevel === "soft" ? "full" : "soft";
    setVolumeLevel(nextLevel);
    const nodes = audioRef.current;
    if (nodes && rainPlaying) {
      const now = nodes.ctx.currentTime;
      nodes.masterGain.gain.cancelScheduledValues(now);
      nodes.masterGain.gain.setValueAtTime(nodes.masterGain.gain.value, now);
      nodes.masterGain.gain.linearRampToValueAtTime(
        nextLevel === "soft" ? 0.24 : 0.48,
        now + 0.25,
      );
    }
  }

  async function handleInstallPwa() {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === "accepted") {
      setDeferredPrompt(null);
    }
  }

  return (
    <div
      className="fixed bottom-4 left-4 z-40 flex items-center gap-2 print:hidden"
      aria-label="Điều khiển âm thanh mưa đêm và cài đặt ứng dụng"
    >
      <div className="chamfer-sm flex items-center overflow-hidden border border-red-800/65 bg-[#090407]/90 shadow-[0_8px_28px_rgba(0,0,0,0.65)] backdrop-blur-md">
        <button
          type="button"
          onClick={toggleMidnightRain}
          title={rainPlaying ? "Tắt tiếng mưa đêm Tokyo" : "Bật tiếng mưa đêm Tokyo (Web Audio)"}
          className={`flex cursor-pointer items-center gap-2 px-3 py-2 text-xs font-semibold transition ${
            rainPlaying
              ? "bg-[#e11d2e]/25 text-amber-200"
              : "text-zinc-300 hover:bg-red-950/40 hover:text-white"
          }`}
        >
          {rainPlaying ? (
            <CloudRain className="h-3.5 w-3.5 animate-pulse text-[#ff4d5e]" />
          ) : (
            <VolumeX className="h-3.5 w-3.5 text-zinc-400" />
          )}
          <span className="hidden sm:inline">
            {rainPlaying ? "Mưa Đêm: Bật" : "Mưa Đêm"}
          </span>
        </button>

        {rainPlaying && (
          <button
            type="button"
            onClick={cycleVolumeLevel}
            title="Chuyển mức âm lượng mưa đêm"
            className="flex cursor-pointer items-center gap-1 border-l border-red-900/60 px-2.5 py-2 font-mono text-[10px] font-bold text-amber-300 transition hover:bg-red-950/50"
          >
            <Volume2 className="h-3 w-3" />
            <span>{volumeLevel === "soft" ? "NHẸ" : "VỪA"}</span>
          </button>
        )}
      </div>

      {deferredPrompt && (
        <button
          type="button"
          onClick={handleInstallPwa}
          className="chamfer-sm inline-flex cursor-pointer items-center gap-1.5 border border-amber-500/70 bg-amber-950/80 px-3 py-2 text-xs font-bold text-amber-200 shadow-[0_8px_24px_rgba(245,158,11,0.2)] backdrop-blur-md transition hover:border-amber-400 hover:text-white"
        >
          <Download className="h-3.5 w-3.5 text-amber-300" />
          <span>Cài App</span>
        </button>
      )}

      {installedHint && (
        <span className="chamfer-sm border border-emerald-600/65 bg-emerald-950/85 px-3 py-2 font-mono text-[11px] font-semibold text-emerald-200">
          Đã cài App Akari Yokocho!
        </span>
      )}
    </div>
  );
}
