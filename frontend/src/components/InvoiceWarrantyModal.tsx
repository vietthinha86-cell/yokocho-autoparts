"use client";

import { Printer, ShieldCheck, X } from "lucide-react";
import { formatVnd } from "@/lib/api";
import type { AutoPartProduct, OrderRecord } from "@/types/autoparts";

interface InvoiceWarrantyModalProps {
  order: OrderRecord | null;
  products: AutoPartProduct[];
  onClose: () => void;
}

function addMonthsLabel(isoDate: string, months: number): string {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return "—";
  d.setMonth(d.getMonth() + months);
  return d.toLocaleDateString("vi-VN");
}

export function InvoiceWarrantyModal({
  order,
  products,
  onClose,
}: InvoiceWarrantyModalProps) {
  if (!order) return null;

  const createdDateStr = new Date(order.createdAt).toLocaleString("vi-VN");

  return (
    <div
      className="warranty-print-overlay fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/85 p-4 backdrop-blur-md print:static print:block print:bg-white print:p-0"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="warranty-print-sheet relative my-auto w-full max-w-3xl border border-red-700/70 bg-[#0b0407] text-zinc-100 shadow-[0_0_70px_rgba(225,29,46,0.42)] print:max-w-none print:border-0 print:bg-white print:text-black print:shadow-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Action Bar (hidden when printing) */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-red-900/50 bg-[#12060a] px-6 py-3.5 print:hidden">
          <div className="flex items-center gap-2 font-mono text-xs font-bold text-amber-300">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span>HÓA ĐƠN &amp; PHIẾU BẢO HÀNH ĐIỆN TỬ · {order.orderCode}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="chamfer-sm inline-flex cursor-pointer items-center gap-1.5 bg-gradient-to-r from-[#c81628] to-[#ff2e43] px-4 py-1.5 text-xs font-bold text-white shadow-[0_0_16px_rgba(225,29,46,0.45)] hover:brightness-115"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>In / Lưu PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng phiếu bảo hành"
              className="chamfer-sm cursor-pointer border border-red-800/70 bg-black/70 p-1.5 text-zinc-300 hover:border-red-500 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Printable Document Body */}
        <div className="space-y-6 p-6 sm:p-8 print:p-6">
          {/* Header with Japanese Hanko Stamp */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-red-900/45 pb-5 print:border-zinc-300">
            <div>
              <p className="font-mono text-[11px] font-bold tracking-[0.22em] text-[#ff4d5e] uppercase print:text-red-700">
                AKARI YOKOCHO GARAGE // <span className="font-jp">赤灯横丁</span>
              </p>
              <h2 className="font-display mt-1 text-2xl font-bold text-white print:text-black">
                Hóa Đơn &amp; Chứng Nhận Bảo Hành Điện Tử
              </h2>
              <p className="mt-1 text-xs text-zinc-400 print:text-zinc-600">
                88 Nguyễn Thị Thập, Q.7, TP.HCM • 18 Hoàng Quốc Việt, Cầu Giấy, HN • Hotline: 0901 889 900
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right font-mono text-xs">
                <p className="text-zinc-400 print:text-zinc-600">Mã chứng từ</p>
                <p className="text-base font-bold text-amber-300 print:text-black">
                  {order.orderCode}
                </p>
                <p className="text-[11px] text-zinc-400 print:text-zinc-600">{createdDateStr}</p>
              </div>
              <div
                aria-hidden="true"
                className="font-jp flex h-14 w-14 flex-col items-center justify-center rounded-sm border-2 border-[#e11d2e] text-center text-sm leading-none font-black text-[#e11d2e] print:border-red-700 print:text-red-700"
              >
                <span>赤灯</span>
                <span className="mt-0.5 text-[10px]">保証</span>
              </div>
            </div>
          </div>

          {/* Customer & Vehicle Meta */}
          <div className="grid gap-4 border border-red-900/45 bg-[#11060a] p-4 text-xs sm:grid-cols-2 print:border-zinc-300 print:bg-zinc-50">
            <div className="space-y-1">
              <p className="font-mono text-[10px] font-bold tracking-wider text-amber-300 uppercase print:text-red-700">
                Thông Tin Chủ Xe
              </p>
              <p className="text-sm font-bold text-white print:text-black">
                {order.customerName}
              </p>
              <p className="font-mono text-zinc-300 print:text-zinc-700">SĐT: {order.phone}</p>
              <p className="text-zinc-400 print:text-zinc-700">{order.shippingAddress}</p>
            </div>

            <div className="space-y-1">
              <p className="font-mono text-[10px] font-bold tracking-wider text-amber-300 uppercase print:text-red-700">
                Thông Tin Xe &amp; Thanh Toán
              </p>
              <p className="text-sm font-bold text-white print:text-black">
                Xe: {order.vehicleInfo}
              </p>
              <p className="text-zinc-300 print:text-zinc-700">
                Thanh toán:{" "}
                <strong className="text-emerald-300 print:text-emerald-800">
                  {order.paymentStatus === "paid"
                    ? `Đã thanh toán VietQR (${order.paymentRef ?? "OK"})`
                    : "Thanh toán khi nhận hàng (COD / Chờ CK)"}
                </strong>
              </p>
              {order.note && (
                <p className="text-zinc-400 print:text-zinc-700">Ghi chú: {order.note}</p>
              )}
            </div>
          </div>

          {/* Items & Warranty Table */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-red-900/50 font-mono text-[10px] text-amber-300 uppercase print:border-zinc-400 print:text-zinc-700">
                  <th className="py-2.5 pr-3">Phụ Tùng / Spec</th>
                  <th className="px-2 py-2.5 text-center">SL</th>
                  <th className="px-2 py-2.5">Bảo Hành 1 Đổi 1</th>
                  <th className="px-2 py-2.5 text-right">Đơn Giá</th>
                  <th className="py-2.5 pl-2 text-right">Thành Tiền</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-red-950/60 print:divide-zinc-200">
                {order.items.map((item, idx) => {
                  const catalogMatch = products.find((p) => p.id === item.productId);
                  const warrantyMonths = catalogMatch?.specs.warrantyMonths ?? 24;
                  const expiresLabel = addMonthsLabel(order.createdAt, warrantyMonths);
                  return (
                    <tr key={`${item.productId}-${idx}`}>
                      <td className="py-3 pr-3">
                        <p className="font-semibold text-white print:text-black">{item.nameVi}</p>
                        <p className="font-mono text-[10px] text-zinc-400 print:text-zinc-600">
                          SKU: {item.sku}
                          {item.selectedKelvin ? ` • ${item.selectedKelvin}` : ""}
                        </p>
                      </td>
                      <td className="px-2 py-3 text-center font-mono">{item.quantity}</td>
                      <td className="px-2 py-3">
                        <span className="font-semibold text-emerald-300 print:text-emerald-800">
                          {warrantyMonths} tháng
                        </span>
                        <span className="block font-mono text-[10px] text-zinc-400 print:text-zinc-600">
                          Đến {expiresLabel}
                        </span>
                      </td>
                      <td className="px-2 py-3 text-right font-mono text-zinc-300 print:text-zinc-700">
                        {formatVnd(item.unitPriceVnd)}
                      </td>
                      <td className="py-3 pl-2 text-right font-mono font-bold text-white print:text-black">
                        {formatVnd(item.lineTotalVnd)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Totals Breakdown */}
          <div className="ml-auto max-w-xs space-y-1.5 border-t border-red-900/45 pt-3 text-xs print:border-zinc-300">
            <div className="flex justify-between text-zinc-300 print:text-zinc-700">
              <span>Tạm tính</span>
              <span className="font-mono">{formatVnd(order.subtotalVnd)}</span>
            </div>
            {(order.discountVnd ?? 0) > 0 && (
              <div className="flex justify-between text-emerald-300 print:text-emerald-800">
                <span>Mã giảm giá ({order.voucherCode})</span>
                <span className="font-mono font-bold">
                  -{formatVnd(order.discountVnd ?? 0)}
                </span>
              </div>
            )}
            <div className="flex justify-between text-zinc-300 print:text-zinc-700">
              <span>Phí vận chuyển</span>
              <span className="font-mono">
                {order.shippingFeeVnd === 0 ? "Miễn phí" : formatVnd(order.shippingFeeVnd)}
              </span>
            </div>
            <div className="flex justify-between border-t border-red-900/45 pt-2 text-base font-bold text-white print:border-zinc-400 print:text-black">
              <span>Tổng thanh toán</span>
              <span className="font-mono text-[#ff4d5e] print:text-red-700">
                {formatVnd(order.totalVnd)}
              </span>
            </div>
          </div>

          {/* Warranty Policy Footer */}
          <div className="border-t border-dashed border-red-900/50 pt-4 text-[11px] leading-relaxed text-zinc-400 print:border-zinc-300 print:text-zinc-600">
            <p className="font-bold text-zinc-200 print:text-black">
              Điều khoản bảo hành điện tử AKARI YOKOCHO:
            </p>
            <ul className="mt-1 list-disc space-y-0.5 pl-4">
              <li>
                Bảo hành điện tử theo SĐT <strong>{order.phone}</strong> &amp; mã đơn{" "}
                <strong>{order.orderCode}</strong> — không cần giữ hộp giấy.
              </li>
              <li>
                Đổi mới 1-đổi-1 nếu phát sinh lỗi chip LED, quạt tản nhiệt, hấp hơi nước vào thấu kính IP68 hoặc lỗi Canbus.
              </li>
              <li>
                Miễn phí căn chỉnh đường cắt Cos Laser định kỳ tại toàn bộ hệ thống Xưởng Đêm AKARI YOKOCHO.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
