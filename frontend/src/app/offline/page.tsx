"use client";

import { RefreshCw, WifiOff } from "lucide-react";
import Link from "next/link";
import { ChochinLantern } from "@/components/ChochinLantern";

export default function OfflinePage() {
  return (
    <div className="kumiko-grid flex min-h-screen flex-col items-center justify-center bg-[#060406] px-4 text-center text-[#f3ede8]">
      <ChochinLantern kanji="雨" size="md" />
      <p className="mt-6 flex items-center gap-2 font-mono text-xs font-bold tracking-[0.22em] text-[#ff4d5e] uppercase">
        <WifiOff className="h-4 w-4" />
        <span>MẤT KẾT NỐI PHỐ ĐÊM · オフライン</span>
      </p>
      <h1 className="font-display mt-3 text-2xl font-extrabold text-white sm:text-3xl">
        Con Hẻm Akari Yokocho Đang Tạm Mất Sóng
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-zinc-400">
        Thiết bị của bạn hiện chưa có kết nối Internet. Giỏ hàng và danh sách Yêu thích đã được lưu an toàn trên máy — hãy thử tải lại ngay khi có mạng.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="chamfer-sm inline-flex cursor-pointer items-center gap-2 bg-[#e11d2e] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#ff2e43]"
        >
          <RefreshCw className="h-4 w-4" />
          Thử Kết Nối Lại
        </button>
        <Link
          href="/"
          className="chamfer-sm inline-flex items-center gap-2 border border-red-900/65 bg-[#12070b] px-5 py-2.5 text-xs font-semibold text-zinc-200 hover:border-red-400 hover:text-white"
        >
          Về Trang Chủ
        </Link>
      </div>
    </div>
  );
}
