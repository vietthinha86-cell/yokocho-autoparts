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
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#09090b]/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Clean Japanese Brand Mark */}
        <a href="#top" className="group flex items-center gap-3">
          <span
            aria-hidden="true"
            className="font-jp flex h-8 w-8 items-center justify-center rounded-md bg-[#dc2626] text-sm font-black text-white transition-colors group-hover:bg-[#ef4444]"
          >
            赤
          </span>
          <div className="leading-none">
            <span className="font-display block text-[15px] font-bold tracking-[0.12em] text-white">
              AKARI YOKOCHO
            </span>
            <span className="mt-1 block text-[11px] font-medium text-zinc-400">
              Automotive Optics &amp; JDM Parts
            </span>
          </div>
        </a>

        {/* Unified, Restrained Navigation */}
        <nav className="hidden items-center gap-6 text-[13px] font-medium text-zinc-400 lg:flex">
          <a href="#catalog" className="transition-colors hover:text-white">
            Sản phẩm
          </a>
          <Link href="/build-xe" className="transition-colors hover:text-white">
            Phối xe
          </Link>
          <a href="#simulator" className="transition-colors hover:text-white">
            Thử ánh sáng
          </a>
          <Link href="/cam-nang" className="transition-colors hover:text-white">
            Cẩm nang
          </Link>
          <a href="#booking" className="transition-colors hover:text-white">
            Đặt lịch xưởng
          </a>
          <Link href="/bao-hanh" className="transition-colors hover:text-white">
            Bảo hành
          </Link>
          <a href="#order-lookup" className="transition-colors hover:text-white">
            Tra đơn
          </a>
        </nav>

        {/* Clean Action Controls */}
        <div className="flex items-center gap-2.5">
          {onOpenAi && (
            <button
              type="button"
              onClick={onOpenAi}
              className="hidden cursor-pointer items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.03] px-3 py-2 text-xs font-medium text-zinc-200 transition hover:border-white/25 hover:bg-white/[0.07] hover:text-white xl:inline-flex"
            >
              <MessageSquare className="h-3.5 w-3.5 text-zinc-400" />
              <span>Tư vấn kỹ thuật</span>
            </button>
          )}

          {customer ? (
            <Link
              href="/tai-khoan"
              className="inline-flex items-center gap-1.5 rounded-md border border-white/12 bg-white/[0.04] px-3 py-2 text-xs font-medium text-zinc-100 transition hover:border-white/25 hover:bg-white/[0.08]"
              title={`Tài khoản ${customer.fullName}`}
            >
              <UserCheck className="h-3.5 w-3.5 text-emerald-400" />
              <span className="max-w-24 truncate">{customer.fullName}</span>
            </Link>
          ) : (
            <Link
              href="/dang-nhap"
              className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-transparent px-3 py-2 text-xs font-medium text-zinc-300 transition hover:border-white/25 hover:text-white"
            >
              <User className="h-3.5 w-3.5 text-zinc-400" />
              <span className="hidden sm:inline">Đăng nhập</span>
            </Link>
          )}

          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-[#dc2626] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#b91c1c]"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>Giỏ hàng</span>
            <span className="inline-flex h-4 min-w-4 items-center justify-center rounded bg-black/25 px-1 font-mono text-[11px] font-bold">
              {cartCount}
            </span>
          </button>
        </div>
      </div>

      {/* Minimal 1px scroll reading indicator */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[1px] overflow-hidden bg-transparent"
      >
        <div
          ref={progressBarRef}
          className="h-full w-full origin-left scale-x-0 bg-[#dc2626]/85"
        />
      </div>
    </header>
  );
}
