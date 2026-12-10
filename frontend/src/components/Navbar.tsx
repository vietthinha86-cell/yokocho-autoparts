"use client";

import { MessageSquare, ShoppingBag, User, UserCheck } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { useCustomerSession } from "@/lib/useCustomerSession";

interface NavbarProps {
  cartCount: number;
  apiConnected: boolean;
  onOpenCart: () => void;
  onOpenAi?: () => void;
}

export function Navbar({ cartCount, onOpenCart, onOpenAi }: NavbarProps) {
  const { customer } = useCustomerSession();
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let rafId = 0;
    const updateProgress = () => {
      rafId = 0;
      const bar = progressBarRef.current;
      if (!bar) return;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.1] bg-[#0a0b0f]/92 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Clean Japanese Brand Mark */}
        <a href="#top" className="group flex items-center gap-3">
          <span
            aria-hidden="true"
            className="font-jp flex h-8 w-8 items-center justify-center rounded-md bg-[#e11d2e] text-sm font-black text-white transition-colors group-hover:bg-[#f43f5e]"
          >
            赤
          </span>
          <div className="leading-none">
            <span className="font-display block text-[15px] font-bold tracking-[0.12em] text-white">
              AKARI YOKOCHO
            </span>
            <span className="mt-1 block text-[11px] font-medium text-slate-400">
              Automotive Optics &amp; JDM Parts
            </span>
          </div>
        </a>

        {/* Clean High-Contrast Navigation */}
        <nav className="hidden items-center gap-6 text-[13px] font-medium text-slate-300 lg:flex">
          <a href="#catalog" className="transition-colors hover:text-white">
            Sản phẩm
          </a>
          <Link href="/build-xe" className="transition-colors hover:text-amber-300">
            Phối xe
          </Link>
          <a href="#simulator" className="transition-colors hover:text-sky-300">
            Thử ánh sáng
          </a>
          <Link href="/cam-nang" className="transition-colors hover:text-white">
            Cẩm nang
          </Link>
          <a href="#booking" className="transition-colors hover:text-white">
            Đặt lịch xưởng
          </a>
          <Link href="/bao-hanh" className="transition-colors hover:text-emerald-300">
            Bảo hành
          </Link>
          <a href="#order-lookup" className="transition-colors hover:text-white">
            Tra đơn
          </a>
        </nav>

        {/* Action Controls */}
        <div className="flex items-center gap-2.5">
          {onOpenAi && (
            <button
              type="button"
              onClick={onOpenAi}
              className="hidden cursor-pointer items-center gap-1.5 rounded-md border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-200 transition hover:border-amber-400 hover:bg-amber-500/20 xl:inline-flex"
            >
              <MessageSquare className="h-3.5 w-3.5 text-amber-300" />
              <span>Tư vấn kỹ thuật</span>
            </button>
          )}

          {customer ? (
            <Link
              href="/tai-khoan"
              className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-200 transition hover:border-emerald-400 hover:bg-emerald-500/20"
              title={`Tài khoản ${customer.fullName}`}
            >
              <UserCheck className="h-3.5 w-3.5 text-emerald-400" />
              <span className="max-w-24 truncate">{customer.fullName}</span>
            </Link>
          ) : (
            <Link
              href="/dang-nhap"
              className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-white/[0.04] px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-white/30 hover:text-white"
            >
              <User className="h-3.5 w-3.5 text-slate-400" />
              <span className="hidden sm:inline">Đăng nhập</span>
            </Link>
          )}

          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-[#e11d2e] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#f43f5e]"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>Giỏ hàng</span>
            <span className="inline-flex h-4 min-w-4 items-center justify-center rounded bg-black/25 px-1 font-mono text-[11px] font-bold">
              {cartCount}
            </span>
          </button>
        </div>
      </div>

      {/* Crisp 2px Racing Crimson scroll progress bar */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] overflow-hidden bg-transparent"
      >
        <div
          ref={progressBarRef}
          className="h-full w-full origin-left scale-x-0 bg-[#e11d2e]"
        />
      </div>
    </header>
  );
}
