"use client";

import { ArrowRight, CheckCircle2, ShieldCheck, Sliders, Wrench } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export function HeroAlley() {
  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-white/[0.08] bg-[#09090b]"
    >
      <div className="pointer-events-none absolute inset-0">
        <Image
          src="/images/hero-yokocho.jpg"
          alt="Hệ thống đèn Bi-LED và phụ tùng ô tô JDM Akari Yokocho"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#09090b] via-[#09090b]/80 to-[#09090b]/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-transparent to-[#09090b]/50" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 pt-16 pb-16 sm:px-6 lg:px-8 lg:pt-24 lg:pb-24">
        <div className="max-w-xl">
          <div className="mb-4 flex items-center gap-2.5">
            <span className="h-[2px] w-6 bg-[#dc2626]" />
            <span className="font-mono text-[11px] font-medium tracking-[0.2em] text-zinc-400 uppercase">
              AKARI YOKOCHO · JDM OPTICS
            </span>
          </div>

          <h1 className="font-display text-3xl leading-[1.12] font-bold tracking-[-0.025em] text-white sm:text-5xl">
            Quang học &amp; Phụ tùng
            <span className="mt-1 block text-zinc-400">ô tô chuẩn Nhật.</span>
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
              className="inline-flex items-center gap-2 rounded-md border border-white/20 bg-white/[0.04] px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:border-white/35 hover:bg-white/[0.08]"
            >
              <Sliders className="h-4 w-4 text-zinc-300" />
              <span>Phối xe</span>
            </Link>

            <a
              href="#simulator"
              className="px-2.5 py-2.5 text-sm font-medium text-zinc-300 transition hover:text-white"
            >
              Thử đèn →
            </a>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 border-t border-white/10 pt-6 sm:grid-cols-3">
          <div className="flex items-center gap-3">
            <Wrench className="h-4 w-4 shrink-0 text-zinc-400" />
            <div>
              <p className="text-xs font-semibold text-white">Plug &amp; Play 100%</p>
              <p className="text-xs text-zinc-500">Giắc zin, không cắt dây</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <ShieldCheck className="h-4 w-4 shrink-0 text-zinc-400" />
            <div>
              <p className="text-xs font-semibold text-white">Bảo hành 36 tháng</p>
              <p className="text-xs text-zinc-500">Điện tử · Đổi mới 1-1</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-zinc-400" />
            <div>
              <p className="text-xs font-semibold text-white">Mặt cắt Z-Step</p>
              <p className="text-xs text-zinc-500">Chống chói · Chuẩn đăng kiểm</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
