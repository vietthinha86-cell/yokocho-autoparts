"use client";

import { RefreshCw, WifiOff } from "lucide-react";
import Link from "next/link";

export default function OfflinePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#07080c] px-4 text-center text-slate-100">
      <span
        aria-hidden="true"
        className="font-jp flex h-12 w-12 items-center justify-center rounded-xl bg-[#e11d2e] text-xl font-black text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]"
      >
        赤
      </span>
      <p className="mt-5 flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.2em] text-[#f43f5e] uppercase">
        <WifiOff className="h-4 w-4" />
        <span>OFFLINE</span>
      </p>
      <h1 className="font-display mt-2 text-2xl font-bold text-white sm:text-3xl">
        Không có kết nối mạng
      </h1>
      <p className="mt-2 max-w-sm text-xs leading-relaxed text-slate-400">
        Giỏ hàng và danh sách Yêu thích của bạn vẫn được lưu an toàn trên thiết bị.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="btn-machined-red inline-flex cursor-pointer items-center gap-2 rounded-md px-5 py-2.5 text-xs font-semibold text-white"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Thử kết nối lại
        </button>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-md border border-white/15 bg-white/[0.04] px-5 py-2.5 text-xs font-medium text-slate-200 hover:border-white/30 hover:text-white"
        >
          Về trang chủ
        </Link>
      </div>
    </div>
  );
}
