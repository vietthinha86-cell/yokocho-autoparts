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
      {/* Full-bleed crisp automotive photography */}
      <div className="pointer-events-none absolute inset-0">
        <Image
          src="/images/hero-yokocho.jpg"
          alt="Hệ thống đèn Bi-LED và phụ tùng ô tô JDM Akari Yokocho"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#09090b] via-[#09090b]/82 to-[#09090b]/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-transparent to-[#09090b]/55" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 pt-16 pb-16 sm:px-6 lg:px-8 lg:pt-24 lg:pb-24">
        <div className="max-w-2xl">
          <div className="mb-5 flex items-center gap-3">
            <span className="h-[2px] w-7 bg-[#dc2626]" />
            <span className="font-mono text-[11px] font-medium tracking-[0.2em] text-zinc-300 uppercase">
              AKARI YOKOCHO · JAPANESE AUTOMOTIVE OPTICS
            </span>
          </div>

          <h1 className="font-display text-3xl leading-[1.12] font-bold tracking-[-0.025em] text-white sm:text-5xl lg:text-[3.35rem]">
            Ánh sáng chuẩn quang học
            <span className="mt-1 block text-zinc-300">
              cho những cung đường đêm.
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-sm leading-relaxed text-zinc-300 sm:text-base">
            Chuyên hệ thống Bi-LED Laser, Bi-Gầm phá sương 3000K và phụ tùng hiệu năng JDM lắp đặt
            chuẩn giắc zin OEM — đường cắt chống chói sắc nét, an toàn dưới mưa lớn và đạt chuẩn đăng kiểm.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#catalog"
              className="inline-flex items-center gap-2 rounded-md bg-[#dc2626] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#b91c1c]"
            >
              <span>Khám phá sản phẩm</span>
              <ArrowRight className="h-4 w-4" />
            </a>

            <Link
              href="/build-xe"
              className="inline-flex items-center gap-2 rounded-md border border-white/20 bg-white/[0.04] px-5 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:border-white/35 hover:bg-white/[0.09]"
            >
              <Sliders className="h-4 w-4 text-zinc-300" />
              <span>Phối cấu hình theo xe</span>
            </Link>

            <a
              href="#simulator"
              className="px-3 py-3 text-sm font-medium text-zinc-300 transition hover:text-white"
            >
              Thử tia đèn mưa đêm →
            </a>
          </div>
        </div>

        {/* Clean 3-column specification & warranty strip */}
        <div className="mt-14 grid grid-cols-1 gap-6 border-t border-white/10 pt-7 sm:grid-cols-3">
          <div className="flex items-start gap-3">
            <Wrench className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" />
            <div>
              <p className="text-sm font-semibold text-white">Lắp đặt giắc zin 100%</p>
              <p className="mt-0.5 text-xs leading-relaxed text-zinc-400">
                Plug &amp; Play theo pat từng dòng xe, không cắt nối dây điện nguyên bản.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" />
            <div>
              <p className="text-sm font-semibold text-white">Bảo hành điện tử tới 36 tháng</p>
              <p className="mt-0.5 text-xs leading-relaxed text-zinc-400">
                Đổi mới 1-1 chính hãng, tra cứu và xuất phiếu trực tuyến theo số điện thoại.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" />
            <div>
              <p className="text-sm font-semibold text-white">Canh đường cắt Laser chuẩn đăng kiểm</p>
              <p className="mt-0.5 text-xs leading-relaxed text-zinc-400">
                Mặt cắt Cos Z-Step chống chói xe ngược chiều, căn chỉnh miễn phí tại xưởng.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
