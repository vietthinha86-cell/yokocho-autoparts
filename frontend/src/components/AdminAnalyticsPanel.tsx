"use client";

import {
  BarChart3,
  Download,
  Flame,
  MapPin,
  Percent,
  Tag,
  TrendingUp,
} from "lucide-react";
import { useState } from "react";
import { formatVnd } from "@/lib/api";
import type { AdminAnalyticsResponse } from "@/types/autoparts";

interface AdminAnalyticsPanelProps {
  analytics: AdminAnalyticsResponse | null;
  exportingCsv: boolean;
  onExportCsv: () => void;
}

export function AdminAnalyticsPanel({
  analytics,
  exportingCsv,
  onExportCsv,
}: AdminAnalyticsPanelProps) {
  const [hoveredDate, setHoveredDate] = useState<string | null>(null);

  if (!analytics) {
    return (
      <div className="yokocho-panel chamfer-md mt-6 p-10 text-center font-mono text-xs text-zinc-400">
        Đang tổng hợp dữ liệu doanh thu &amp; vận hành từ PostgreSQL...
      </div>
    );
  }

  const { summary, revenueByDate, topProducts, revenueByCategory, bookingsByBranch } =
    analytics;
  const maxDayRev = Math.max(
    1,
    ...revenueByDate.map((d) => d.revenueVnd),
  );

  return (
    <div className="mt-6 space-y-6">
      {/* Header + CSV Export Action */}
      <div className="yokocho-panel chamfer-md flex flex-wrap items-center justify-between gap-4 border border-red-900/55 p-5">
        <div>
          <p className="flex items-center gap-2 font-mono text-[11px] font-bold tracking-widest text-[#ff4d5e] uppercase">
            <BarChart3 className="h-3.5 w-3.5" />
            <span>ADMIN PRO ANALYTICS // Báo Cáo Kinh Doanh &amp; Khoang Xưởng</span>
          </p>
          <p className="mt-1 text-xs text-zinc-300">
            Tổng hợp trực tiếp từ đơn hàng, mã giảm giá và lịch hẹn lắp đặt đang lưu trong cơ sở dữ liệu.
          </p>
        </div>

        <button
          type="button"
          disabled={exportingCsv}
          onClick={onExportCsv}
          className="chamfer-sm inline-flex cursor-pointer items-center gap-2 border border-emerald-500/75 bg-emerald-950/45 px-4 py-2 text-xs font-bold text-emerald-200 transition hover:bg-emerald-900/60 disabled:opacity-50"
        >
          <Download className="h-4 w-4" />
          <span>{exportingCsv ? "Đang xuất file..." : "Xuất Báo Cáo Đơn Hàng (.CSV Excel)"}</span>
        </button>
      </div>

      {/* Executive KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="yokocho-panel chamfer-sm border border-red-900/45 p-4">
          <div className="flex items-center justify-between font-mono text-[10px] text-zinc-400 uppercase">
            <span>Giá Trị Đơn Trung Bình</span>
            <TrendingUp className="h-3.5 w-3.5 text-[#ff4d5e]" />
          </div>
          <p className="mt-1.5 font-mono text-2xl font-bold text-white">
            {formatVnd(summary.avgOrderValueVnd)}
          </p>
          <p className="mt-1 text-[11px] text-zinc-400">
            {summary.totalUnitsSold} phụ tùng / {summary.totalOrders} đơn hàng
          </p>
        </div>

        <div className="yokocho-panel chamfer-sm border border-emerald-900/45 p-4">
          <div className="flex items-center justify-between font-mono text-[10px] text-zinc-400 uppercase">
            <span>Tỷ Lệ Thu VietQR</span>
            <Percent className="h-3.5 w-3.5 text-emerald-400" />
          </div>
          <p className="mt-1.5 font-mono text-2xl font-bold text-emerald-300">
            {summary.conversionPaidPct}%
          </p>
          <p className="mt-1 text-[11px] text-zinc-400">
            Đã thu: {formatVnd(summary.paidRevenueVnd)}
          </p>
        </div>

        <div className="yokocho-panel chamfer-sm border border-amber-900/45 p-4">
          <div className="flex items-center justify-between font-mono text-[10px] text-zinc-400 uppercase">
            <span>Ưu Đãi Voucher Đã Cấp</span>
            <Tag className="h-3.5 w-3.5 text-amber-400" />
          </div>
          <p className="mt-1.5 font-mono text-2xl font-bold text-amber-300">
            {formatVnd(summary.totalDiscountGivenVnd)}
          </p>
          <p className="mt-1 text-[11px] text-zinc-400">
            {summary.voucherOrdersCount} đơn dùng mã • {summary.activeVouchers} mã đang bật
          </p>
        </div>

        <div className="yokocho-panel chamfer-sm border border-red-900/45 p-4">
          <div className="flex items-center justify-between font-mono text-[10px] text-zinc-400 uppercase">
            <span>Thành Viên &amp; Lịch Xưởng</span>
            <MapPin className="h-3.5 w-3.5 text-[#ff4d5e]" />
          </div>
          <p className="mt-1.5 font-mono text-2xl font-bold text-white">
            {summary.totalCustomers} KH · {summary.totalBookings} lịch
          </p>
          <p className="mt-1 text-[11px] text-zinc-400">
            Còn chờ thu COD: {formatVnd(summary.unpaidRevenueVnd)}
          </p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Daily Revenue Bar Chart (SVG) */}
        <div className="yokocho-panel chamfer-md border border-red-900/50 p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-red-900/40 pb-3">
            <div>
              <h3 className="font-display text-base font-bold text-white">
                Biểu Đồ Doanh Thu Theo Ngày
              </h3>
              <p className="text-[11px] text-zinc-400">
                Cột đỏ: Tổng đơn tạo • Cột xanh: Đã xác nhận thanh toán VietQR
              </p>
            </div>
            <div className="flex items-center gap-3 font-mono text-[10px]">
              <span className="inline-flex items-center gap-1 text-[#ff4d5e]">
                <span className="h-2 w-2 bg-[#e11d2e]" /> Tổng doanh thu
              </span>
              <span className="inline-flex items-center gap-1 text-emerald-300">
                <span className="h-2 w-2 bg-emerald-400" /> Đã thu QR
              </span>
            </div>
          </div>

          {revenueByDate.length === 0 ? (
            <p className="py-12 text-center text-xs text-zinc-500">
              Chưa có dữ liệu đơn hàng để vẽ biểu đồ.
            </p>
          ) : (
            <div className="mt-5">
              <div className="flex h-52 items-end gap-3 border-b border-red-900/40 px-2 pb-2">
                {revenueByDate.map((day) => {
                  const totalPct = Math.max(8, Math.round((day.revenueVnd / maxDayRev) * 100));
                  const paidPct =
                    day.revenueVnd > 0
                      ? Math.round((day.paidVnd / day.revenueVnd) * totalPct)
                      : 0;
                  const isHovered = hoveredDate === day.date;
                  return (
                    <div
                      key={day.date}
                      onMouseEnter={() => setHoveredDate(day.date)}
                      onMouseLeave={() => setHoveredDate(null)}
                      className="group relative flex h-full flex-1 flex-col items-center justify-end"
                    >
                      {isHovered && (
                        <div className="pointer-events-none absolute -top-14 z-20 w-max border border-amber-500/70 bg-[#0d0407]/95 px-2.5 py-1.5 text-center font-mono text-[10px] shadow-xl">
                          <p className="font-bold text-amber-300">{day.date}</p>
                          <p className="text-white">{formatVnd(day.revenueVnd)}</p>
                          <p className="text-emerald-300">
                            {day.ordersCount} đơn • QR {formatVnd(day.paidVnd)}
                          </p>
                        </div>
                      )}
                      <div
                        className="relative flex w-full max-w-14 items-end overflow-hidden border border-red-500/50 bg-gradient-to-t from-[#991b1b] to-[#ff2e43] transition-all duration-300 group-hover:brightness-125"
                        style={{ height: `${totalPct}%` }}
                      >
                        {paidPct > 0 && (
                          <div
                            className="w-full bg-emerald-400/75 transition-all duration-300"
                            style={{
                              height: `${Math.min(100, Math.round((paidPct / totalPct) * 100))}%`,
                            }}
                          />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-2 flex gap-3 px-2 font-mono text-[10px] text-zinc-400">
                {revenueByDate.map((day) => (
                  <div key={day.date} className="flex-1 truncate text-center">
                    {day.date.slice(5)}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Category Revenue Mix + Branch Bookings */}
        <div className="space-y-6 lg:col-span-5">
          <div className="yokocho-panel chamfer-md border border-red-900/50 p-5">
            <h3 className="font-display text-base font-bold text-white">
              Tỷ Trọng Theo Danh Mục Phụ Tùng
            </h3>
            <div className="mt-4 space-y-3 text-xs">
              {revenueByCategory.length === 0 ? (
                <p className="text-zinc-500">Chưa có dữ liệu bán hàng.</p>
              ) : (
                revenueByCategory.map((cat) => (
                  <div key={cat.category} className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-zinc-200">{cat.label}</span>
                      <span className="font-mono text-[11px] text-amber-300">
                        {formatVnd(cat.revenueVnd)} ({cat.sharePct}%)
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden bg-zinc-900">
                      <div
                        className="h-full bg-gradient-to-r from-[#e11d2e] to-amber-400"
                        style={{ width: `${Math.max(4, cat.sharePct)}%` }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="yokocho-panel chamfer-md border border-red-900/50 p-5">
            <h3 className="font-display text-base font-bold text-white">
              Lịch Lắp Đặt Theo 3 Cơ Sở Xưởng
            </h3>
            <div className="mt-3 space-y-2.5 text-xs">
              {bookingsByBranch.map((b) => (
                <div
                  key={b.branch}
                  className="flex items-center justify-between border border-red-900/40 bg-[#090306] px-3 py-2.5"
                >
                  <div>
                    <p className="font-semibold text-white">{b.label}</p>
                    <p className="font-mono text-[10px] text-zinc-400">
                      Đã duyệt/lắp: {b.confirmedOrDone} • Chờ duyệt: {b.pending}
                    </p>
                  </div>
                  <span className="font-mono text-base font-bold text-amber-300">
                    {b.total}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Top Selling Products Table */}
      <div className="yokocho-panel chamfer-md overflow-x-auto border border-red-900/50 p-5">
        <div className="mb-3 flex items-center gap-2">
          <Flame className="h-4 w-4 text-[#ff4d5e]" />
          <h3 className="font-display text-base font-bold text-white">
            Top Phụ Tùng Doanh Thu Cao Nhất
          </h3>
        </div>
        {topProducts.length === 0 ? (
          <p className="text-xs text-zinc-500">Chưa có sản phẩm nào phát sinh đơn hàng.</p>
        ) : (
          <table className="w-full min-w-[600px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-red-900/45 font-mono text-[10px] text-amber-300 uppercase">
                <th className="py-2.5 pr-3">#</th>
                <th className="py-2.5 pr-3">SKU / Phụ Tùng</th>
                <th className="px-3 py-2.5 text-center">Đã Bán</th>
                <th className="px-3 py-2.5 text-center">Tồn Kho Hiện Tại</th>
                <th className="py-2.5 pl-3 text-right">Doanh Thu</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-red-950/50">
              {topProducts.map((prod, idx) => (
                <tr key={prod.productId} className="hover:bg-red-950/15">
                  <td className="py-2.5 pr-3 font-mono font-bold text-amber-300">
                    0{idx + 1}
                  </td>
                  <td className="py-2.5 pr-3">
                    <span className="font-mono text-[10px] text-[#ff4d5e]">{prod.sku}</span>
                    <p className="font-semibold text-white">{prod.nameVi}</p>
                  </td>
                  <td className="px-3 py-2.5 text-center font-mono font-bold text-white">
                    {prod.unitsSold}
                  </td>
                  <td className="px-3 py-2.5 text-center font-mono">
                    <span
                      className={
                        prod.stockQty <= 4 ? "font-bold text-amber-300" : "text-emerald-300"
                      }
                    >
                      {prod.stockQty}
                    </span>
                  </td>
                  <td className="py-2.5 pl-3 text-right font-mono font-bold text-[#ff4d5e]">
                    {formatVnd(prod.revenueVnd)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
