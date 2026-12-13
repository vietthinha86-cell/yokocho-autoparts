"use client";

import {
  Menu,
  MessageSquare,
  Search,
  ShoppingBag,
  User,
  UserCheck,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useCustomerSession } from "@/lib/useCustomerSession";
import { openCommandPalette } from "./CommandPalette";

interface NavbarProps {
  cartCount: number;
  apiConnected: boolean;
  onOpenCart: () => void;
  onOpenAi?: () => void;
}

const NAV_LINKS = [
  { href: "#catalog", label: "Sản phẩm", external: false },
  { href: "/build-xe", label: "Phối xe", external: true },
  { href: "#simulator", label: "Thử ánh sáng", external: false },
  { href: "/cam-nang", label: "Cẩm nang", external: true },
  { href: "#booking", label: "Đặt lịch", external: false },
  { href: "/bao-hanh", label: "Bảo hành", external: true },
  { href: "#order-lookup", label: "Tra đơn", external: false },
];

export function Navbar({ cartCount, onOpenCart, onOpenAi }: NavbarProps) {
  const { customer } = useCustomerSession();
  const [mobileOpen, setMobileOpen] = useState(false);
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
    <header className="sticky top-0 z-40 border-b border-white/[0.1] bg-[#07080c]/90 backdrop-blur-2xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Clean Japanese Brand Mark */}
        <a href="#top" className="group flex items-center gap-3">
          <span
            aria-hidden="true"
            className="font-jp flex h-8 w-8 items-center justify-center rounded-md bg-[#e11d2e] text-sm font-black text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] transition-colors group-hover:bg-[#f43f5e]"
          >
            赤
          </span>
          <div className="leading-none">
            <span className="font-display block text-[15px] font-bold tracking-[0.12em] text-white">
              AKARI YOKOCHO
            </span>
            <span className="mt-1 hidden text-[11px] font-medium text-slate-400 sm:block">
              Automotive Optics &amp; JDM Parts
            </span>
          </div>
        </a>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-5 text-[13px] font-medium text-slate-300 lg:flex">
          {NAV_LINKS.map((item) =>
            item.external ? (
              <Link
                key={item.href}
                href={item.href}
                className="transition-colors hover:text-white"
              >
                {item.label}
              </Link>
            ) : (
              <a
                key={item.href}
                href={item.href}
                className="transition-colors hover:text-white"
              >
                {item.label}
              </a>
            ),
          )}
        </nav>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {/* Quick Ctrl+K Spotlight Trigger */}
          <button
            type="button"
            onClick={openCommandPalette}
            title="Tìm kiếm nhanh (Ctrl+K)"
            aria-label="Tìm kiếm nhanh"
            className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-white/12 bg-white/[0.04] px-2.5 py-2 text-xs text-slate-300 transition hover:border-white/30 hover:text-white"
          >
            <Search className="h-3.5 w-3.5 text-slate-400" />
            <span className="hidden font-mono text-[10px] text-slate-400 md:inline">Ctrl K</span>
          </button>

          {onOpenAi && (
            <button
              type="button"
              onClick={onOpenAi}
              className="hidden cursor-pointer items-center gap-1.5 rounded-md border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-200 transition hover:border-amber-400 hover:bg-amber-500/20 xl:inline-flex"
            >
              <MessageSquare className="h-3.5 w-3.5 text-amber-300" />
              <span>Tư vấn AI</span>
            </button>
          )}

          {customer ? (
            <Link
              href="/tai-khoan"
              className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-2 text-xs font-medium text-emerald-200 transition hover:border-emerald-400 hover:bg-emerald-500/20"
              title={`Tài khoản ${customer.fullName}`}
            >
              <UserCheck className="h-3.5 w-3.5 text-emerald-400" />
              <span className="hidden max-w-20 truncate sm:inline">{customer.fullName}</span>
            </Link>
          ) : (
            <Link
              href="/dang-nhap"
              className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-white/[0.04] px-2.5 py-2 text-xs font-medium text-slate-200 transition hover:border-white/30 hover:text-white"
            >
              <User className="h-3.5 w-3.5 text-slate-400" />
              <span className="hidden sm:inline">Đăng nhập</span>
            </Link>
          )}

          <button
            type="button"
            onClick={onOpenCart}
            className="btn-machined-red inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold text-white"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Giỏ hàng</span>
            <span className="inline-flex h-4 min-w-4 items-center justify-center rounded bg-black/25 px-1 font-mono text-[11px] font-bold">
              {cartCount}
            </span>
          </button>

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Đóng menu" : "Mở menu"}
            aria-expanded={mobileOpen}
            className="inline-flex cursor-pointer items-center justify-center rounded-md border border-white/15 bg-white/[0.04] p-2 text-slate-200 transition hover:border-white/30 hover:text-white lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Panel */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#0b0e16]/98 px-4 py-4 backdrop-blur-2xl lg:hidden">
          <nav className="grid grid-cols-2 gap-2 text-xs font-medium">
            {NAV_LINKS.map((item) =>
              item.external ? (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-md border border-white/10 bg-white/[0.03] px-3 py-2.5 text-slate-200 transition hover:border-white/25 hover:text-white"
                >
                  {item.label}
                </Link>
              ) : (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-md border border-white/10 bg-white/[0.03] px-3 py-2.5 text-slate-200 transition hover:border-white/25 hover:text-white"
                >
                  {item.label}
                </a>
              ),
            )}
            {onOpenAi && (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenAi();
                }}
                className="flex cursor-pointer items-center gap-1.5 rounded-md border border-amber-500/35 bg-amber-500/10 px-3 py-2.5 text-amber-200"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                <span>Tư vấn AI</span>
              </button>
            )}
          </nav>
        </div>
      )}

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
