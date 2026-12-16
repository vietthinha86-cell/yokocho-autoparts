"use client";

const HERITAGE_ITEMS = [
  { label: "KOITO OPTICAL SPEC", tag: "JAPAN" },
  { label: "OSRAM LASER DIODE", tag: "+80W" },
  { label: "PIAA TWIN-TONE", tag: "400/500Hz" },
  { label: "VALENTI OLED", tag: "SEQUENTIAL" },
  { label: "ECE R112 Z-CUTOFF", tag: "ĐĂNG KIỂM" },
  { label: "IP68 WATERPROOF", tag: "ALL-WEATHER" },
  { label: "FORGED 7075 CNC", tag: "4-PISTON" },
  { label: "PLUG & PLAY OEM", tag: "100% ZIN" },
];

export function OpticalHeritageMarquee() {
  const repeated = [...HERITAGE_ITEMS, ...HERITAGE_ITEMS];

  return (
    <div
      aria-label="Tiêu chuẩn quang học và đối tác JDM"
      className="relative overflow-hidden border-y border-white/[0.08] bg-[#0b0d14]/85 py-3.5"
    >
      {/* Left & right soft fade masks */}
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20 bg-gradient-to-r from-[#07080c] to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20 bg-gradient-to-l from-[#07080c] to-transparent" />

      <div className="animate-marquee items-center gap-8">
        {repeated.map((item, idx) => (
          <div
            key={`${item.label}-${idx}`}
            className="flex shrink-0 items-center gap-2.5 font-mono text-[11px] tracking-[0.18em] text-slate-400"
          >
            <span className="h-1 w-1 rounded-full bg-[#e11d2e]" />
            <span className="font-semibold text-slate-200">{item.label}</span>
            <span className="rounded border border-white/10 bg-white/[0.03] px-1.5 py-0.5 text-[9px] text-amber-300/90">
              {item.tag}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
