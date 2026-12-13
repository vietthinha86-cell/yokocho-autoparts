"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowDownRight,
  CarFront,
  Check,
  CheckCircle2,
  Copy,
  Minus,
  Plus,
  QrCode,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  UserCheck,
  Wrench,
  X,
} from "lucide-react";
import QRCode from "qrcode";
import { useMemo, useState } from "react";
import {
  FALLBACK_VOUCHERS,
  formatVnd,
  submitOrder,
  validateVoucherCode,
} from "@/lib/api";
import { useCustomerSession } from "@/lib/useCustomerSession";
import type { CartItem, OrderRecord, VoucherRecord } from "@/types/autoparts";

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  availableVouchers?: VoucherRecord[];
  onClose: () => void;
  onUpdateQty: (productId: string, selectedKelvin: string, delta: number) => void;
  onRemove: (productId: string, selectedKelvin: string) => void;
  onClearCart: () => void;
  onOrderCreated: (order: OrderRecord) => void;
  onJumpToLookup?: (orderCode: string) => void;
  onJumpToBooking?: (orderCode: string) => void;
}

const BANK_INFO = {
  bankCode: "MBBANK",
  bankName: "MB Bank (Quân Đội)",
  accountNumber: "0901889900",
  accountHolder: "AKARI YOKOCHO GARAGE",
};

const FREE_SHIP_THRESHOLD = 3_000_000;
const SHIPPING_FEE = 45_000;

function tlv(tag: string, value: string): string {
  return `${tag}${String(value.length).padStart(2, "0")}${value}`;
}

function crc16Ccitt(input: string): string {
  let crc = 0xffff;
  for (let i = 0; i < input.length; i += 1) {
    crc ^= input.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc & 0x8000) !== 0 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

function buildVietQrPayload(accountNumber: string, amountVnd: number, memo: string): string {
  const beneficiary = tlv("00", "970422") + tlv("01", accountNumber);
  const merchantInfo = tlv("00", "A000000727") + tlv("01", beneficiary) + tlv("02", "QRIBFTTA");
  const extraData = tlv("08", memo);
  const body =
    tlv("00", "01") +
    tlv("01", "12") +
    tlv("38", merchantInfo) +
    tlv("53", "704") +
    tlv("54", String(Math.round(amountVnd))) +
    tlv("58", "VN") +
    tlv("62", extraData) +
    "6304";
  return body + crc16Ccitt(body);
}

export function CartDrawer({
  open,
  items,
  availableVouchers = FALLBACK_VOUCHERS,
  onClose,
  onUpdateQty,
  onRemove,
  onClearCart,
  onOrderCreated,
  onJumpToLookup,
  onJumpToBooking,
}: CartDrawerProps) {
  const { customer, reloadSession } = useCustomerSession();
  const [draftName, setDraftName] = useState<string | null>(null);
  const [draftPhone, setDraftPhone] = useState<string | null>(null);
  const [draftVehicle, setDraftVehicle] = useState<string | null>(null);
  const [draftAddress, setDraftAddress] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [voucherInput, setVoucherInput] = useState("");
  const [appliedVoucher, setAppliedVoucher] = useState<VoucherRecord | null>(null);
  const [voucherError, setVoucherError] = useState<string | null>(null);
  const [checkingVoucher, setCheckingVoucher] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successOrder, setSuccessOrder] = useState<OrderRecord | null>(null);
  const [copiedField, setCopiedField] = useState<"account" | "memo" | null>(null);

  const defaultVehicle = customer?.garageVehicles?.[0]
    ? `${customer.garageVehicles[0].make} ${customer.garageVehicles[0].model} ${customer.garageVehicles[0].year}`.trim()
    : "";
  const effectiveCustomerName = draftName ?? customer?.fullName ?? "";
  const effectivePhone = draftPhone ?? customer?.phone ?? "";
  const effectiveVehicleInfo = draftVehicle ?? defaultVehicle;
  const effectiveShippingAddress = draftAddress ?? customer?.shippingAddress ?? "";

  const qrSvg = useMemo(() => {
    if (!successOrder) return null;
    const payload = buildVietQrPayload(
      BANK_INFO.accountNumber,
      successOrder.totalVnd,
      successOrder.orderCode,
    );
    const symbol = QRCode.create(payload, { errorCorrectionLevel: "M" });
    const size = symbol.modules.size;
    let pathData = "";
    for (let r = 0; r < size; r += 1) {
      for (let c = 0; c < size; c += 1) {
        if (symbol.modules.get(r, c)) {
          pathData += `M${c} ${r}h1v1h-1z`;
        }
      }
    }
    return { size, pathData };
  }, [successOrder]);

  function copyValue(field: "account" | "memo", value: string) {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    void navigator.clipboard.writeText(value);
    setCopiedField(field);
    window.setTimeout(() => setCopiedField(null), 1800);
  }

  if (!open) {
    return null;
  }

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.priceVnd * item.quantity,
    0,
  );
  const shippingFee = subtotal === 0 || subtotal >= FREE_SHIP_THRESHOLD ? 0 : SHIPPING_FEE;

  // Compute live discount when applied voucher still satisfies minOrderVnd
  const voucherEligible = Boolean(appliedVoucher && subtotal >= appliedVoucher.minOrderVnd);
  let discountVnd = 0;
  if (appliedVoucher && subtotal >= appliedVoucher.minOrderVnd) {
    if (appliedVoucher.discountType === "percent") {
      const pct = Math.round((subtotal * appliedVoucher.discountValue) / 100);
      discountVnd = appliedVoucher.maxDiscountVnd
        ? Math.min(pct, appliedVoucher.maxDiscountVnd)
        : Math.min(pct, subtotal);
    } else {
      discountVnd = Math.min(subtotal, appliedVoucher.discountValue);
    }
  }

  const total = Math.max(0, subtotal - discountVnd + shippingFee);
  const freeShipProgress = Math.min(100, Math.round((subtotal / FREE_SHIP_THRESHOLD) * 100));

  async function handleApplyVoucher(codeToCheck?: string) {
    const code = (codeToCheck ?? voucherInput).trim().toUpperCase();
    if (!code) {
      setVoucherError("Vui lòng nhập mã giảm giá.");
      return;
    }
    setVoucherInput(code);
    setVoucherError(null);
    setCheckingVoucher(true);
    const res = await validateVoucherCode(code, subtotal);
    setCheckingVoucher(false);
    if (!res.ok || !res.voucher) {
      setAppliedVoucher(null);
      setVoucherError(res.error ?? "Mã giảm giá chưa áp dụng được.");
      return;
    }
    setAppliedVoucher(res.voucher);
  }

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const result = await submitOrder({
      customerName: effectiveCustomerName,
      phone: effectivePhone,
      vehicleInfo: effectiveVehicleInfo,
      shippingAddress: effectiveShippingAddress,
      note: note || undefined,
      voucherCode: voucherEligible && appliedVoucher ? appliedVoucher.code : undefined,
      items: items.map((i) => ({
        productId: i.product.id,
        quantity: i.quantity,
        selectedKelvin: i.selectedKelvin,
      })),
    });
    setSubmitting(false);

    if (!result.ok || !result.order) {
      setError(result.error ?? "Đặt hàng thất bại.");
      return;
    }

    setSuccessOrder(result.order);
    setAppliedVoucher(null);
    setVoucherInput("");
    onOrderCreated(result.order);
    onClearCart();
    if (customer) {
      reloadSession();
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/80 backdrop-blur-sm">
      <div className="flex h-full w-full max-w-md flex-col border-l border-red-700/60 bg-[#0b0e16] shadow-[-20px_0_60px_rgba(225,29,46,0.34)]">
        <div className="flex items-center justify-between border-b border-white/[0.09] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#ff4d5e]" />
            <div>
              <h2 className="font-display text-base font-bold tracking-wide text-white">
                Giỏ Hàng Đêm <span className="font-jp text-xs text-red-400">{"//"} 買物籠</span>
              </h2>
              <p className="text-[11px] text-zinc-400">
                Miễn phí vận chuyển cho đơn từ {formatVnd(FREE_SHIP_THRESHOLD)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setSuccessOrder(null);
              onClose();
            }}
            aria-label="Đóng giỏ hàng"
            className="chamfer-sm cursor-pointer border border-white/[0.12] p-1.5 text-zinc-300 hover:border-red-500 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {successOrder ? (
            <div className="chamfer-md border border-emerald-600/60 bg-emerald-950/25 p-5">
              <div className="flex items-center gap-2 text-emerald-300">
                <CheckCircle2 className="h-5 w-5" />
                <h3 className="font-display text-base font-bold">Đặt Hàng Thành Công!</h3>
              </div>
              <p className="mt-2 text-xs text-zinc-200">
                Mã đơn của bạn là{" "}
                <span className="border border-amber-500/40 bg-black/70 px-2 py-0.5 font-mono font-bold text-amber-300">
                  {successOrder.orderCode}
                </span>
                . Kỹ thuật viên sẽ gọi xác nhận giắc cắm đúng đời xe trước khi xuất kho.
              </p>

              {/* VietQR Bank Transfer Box */}
              <div className="mt-4 border border-white/[0.1] bg-[#0b0e16] p-3.5">
                <div className="mb-2.5 flex items-center justify-between text-[11px] font-bold tracking-wider text-amber-300 uppercase">
                  <span className="inline-flex items-center gap-1.5">
                    <QrCode className="h-3.5 w-3.5 text-[#ff4d5e]" />
                    VietQR Thanh Toán Nhanh (Hoặc COD)
                  </span>
                  <span className="font-mono text-zinc-400">{BANK_INFO.bankCode}</span>
                </div>

                {qrSvg && (
                  <div className="mx-auto w-fit border-2 border-red-500/70 bg-white p-2.5 shadow-[0_0_24px_rgba(225,29,46,0.35)]">
                    <svg
                      viewBox={`0 0 ${qrSvg.size} ${qrSvg.size}`}
                      className="h-40 w-40"
                      role="img"
                      aria-label={`Mã VietQR thanh toán đơn ${successOrder.orderCode}`}
                    >
                      <rect width={qrSvg.size} height={qrSvg.size} fill="#ffffff" />
                      <path d={qrSvg.pathData} fill="#0c0407" />
                    </svg>
                  </div>
                )}

                <div className="mt-3 space-y-2 border-t border-white/[0.09] pt-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-zinc-400">Ngân hàng</span>
                    <span className="font-semibold text-zinc-100">{BANK_INFO.bankName}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-zinc-400">Chủ TK</span>
                    <span className="font-mono text-zinc-100">{BANK_INFO.accountHolder}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-zinc-400">Số TK</span>
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono font-bold text-white">
                        {BANK_INFO.accountNumber}
                      </span>
                      <button
                        type="button"
                        onClick={() => copyValue("account", BANK_INFO.accountNumber)}
                        className="cursor-pointer border border-white/[0.12] bg-black/70 px-1.5 py-0.5 font-mono text-[10px] text-amber-300 hover:border-amber-400"
                      >
                        {copiedField === "account" ? (
                          <Check className="inline h-3 w-3 text-emerald-300" />
                        ) : (
                          <Copy className="inline h-3 w-3" />
                        )}
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-zinc-400">Nội dung CK</span>
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono font-bold text-amber-300">
                        {successOrder.orderCode}
                      </span>
                      <button
                        type="button"
                        onClick={() => copyValue("memo", successOrder.orderCode)}
                        className="cursor-pointer border border-white/[0.12] bg-black/70 px-1.5 py-0.5 font-mono text-[10px] text-amber-300 hover:border-amber-400"
                      >
                        {copiedField === "memo" ? (
                          <Check className="inline h-3 w-3 text-emerald-300" />
                        ) : (
                          <Copy className="inline h-3 w-3" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 space-y-1 border-t border-emerald-800/40 pt-3 text-xs text-zinc-200">
                <p>Khách hàng: {successOrder.customerName}</p>
                <p>Xe: {successOrder.vehicleInfo}</p>
                {successOrder.voucherCode && (successOrder.discountVnd ?? 0) > 0 && (
                  <p className="font-mono text-emerald-300">
                    Mã {successOrder.voucherCode}: -{formatVnd(successOrder.discountVnd ?? 0)}
                  </p>
                )}
                <p className="font-mono font-bold text-[#ff4d5e]">
                  Tổng thanh toán: {formatVnd(successOrder.totalVnd)}
                </p>
              </div>

              <div className="mt-4 flex flex-col gap-2">
                {onJumpToBooking && (
                  <button
                    type="button"
                    onClick={() => {
                      const code = successOrder.orderCode;
                      setSuccessOrder(null);
                      onClose();
                      onJumpToBooking(code);
                    }}
                    className="chamfer-sm inline-flex w-full cursor-pointer items-center justify-center gap-1.5 border border-emerald-500/70 bg-emerald-950/35 py-2.5 text-xs font-bold text-emerald-200 transition hover:bg-emerald-900/50"
                  >
                    <Wrench className="h-3.5 w-3.5" />
                    <span>Đặt Lịch Lắp Đặt Miễn Công Kèm Đơn Này</span>
                  </button>
                )}
                {onJumpToLookup && (
                  <button
                    type="button"
                    onClick={() => {
                      const code = successOrder.orderCode;
                      setSuccessOrder(null);
                      onClose();
                      onJumpToLookup(code);
                    }}
                    className="chamfer-sm inline-flex w-full cursor-pointer items-center justify-center gap-1.5 border border-amber-400/70 bg-amber-950/35 py-2.5 text-xs font-bold text-amber-300 transition hover:bg-amber-950/60"
                  >
                    <span>Theo Dõi Tiến Độ Đơn Này</span>
                    <ArrowDownRight className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setSuccessOrder(null);
                    onClose();
                  }}
                  className="chamfer-sm w-full cursor-pointer bg-[#e11d2e] py-2.5 text-xs font-bold text-white"
                >
                  Tiếp Tục Xem Phụ Tùng
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="chamfer-md flex h-56 flex-col items-center justify-center border border-dashed border-white/[0.1] text-center">
              <ShoppingBag className="h-8 w-8 text-red-900" />
              <p className="mt-3 text-sm font-medium text-zinc-200">Giỏ hàng đang trống</p>
              <p className="mt-1 text-xs text-zinc-500">
                Hãy chọn bộ đèn Bi-LED hoặc phụ tùng JDM từ kệ hàng đêm.
              </p>
            </div>
          ) : (
            <>
              {/* Free ship progress */}
              <div className="mb-4 border border-white/[0.09] bg-[#12141c] p-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 text-zinc-200">
                    <Truck className="h-3.5 w-3.5 text-amber-400" />
                    {subtotal >= FREE_SHIP_THRESHOLD
                      ? "Đã đạt Freeship Toàn Quốc!"
                      : `Thêm ${formatVnd(FREE_SHIP_THRESHOLD - subtotal)} để Freeship`}
                  </span>
                  <span className="font-mono text-amber-300">{freeShipProgress}%</span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden bg-zinc-900">
                  <div
                    className="h-full bg-gradient-to-r from-[#e11d2e] to-amber-400 transition-all duration-300"
                    style={{ width: `${freeShipProgress}%` }}
                  />
                </div>
              </div>

              <div className="space-y-3">
                {items.map((item) => (
                  <div
                    key={`${item.product.id}-${item.selectedKelvin}`}
                    className="flex gap-3 border border-white/[0.09] bg-[#12141c] p-3"
                  >
                    <Image
                      src={item.product.image}
                      alt={item.product.nameVi}
                      width={64}
                      height={64}
                      unoptimized={!item.product.image.startsWith("/")}
                      className="photo-razor h-16 w-16 border border-white/[0.1] object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-[#f3ede8]">
                        {item.product.nameVi}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-amber-300">
                        Nhiệt màu / Spec: {item.selectedKelvin}
                      </p>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-[#ff4d5e]">
                          {formatVnd(item.product.priceVnd * item.quantity)}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateQty(item.product.id, item.selectedKelvin, -1)
                            }
                            className="cursor-pointer border border-white/[0.12] p-1 text-zinc-200 hover:border-red-500 hover:text-white"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-5 text-center font-mono text-xs">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateQty(item.product.id, item.selectedKelvin, 1)
                            }
                            className="cursor-pointer border border-white/[0.12] p-1 text-zinc-200 hover:border-red-500 hover:text-white"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemove(item.product.id, item.selectedKelvin)}
                            className="ml-1 cursor-pointer text-zinc-500 hover:text-red-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <form onSubmit={handleCheckout} className="mt-6 space-y-3 border-t border-white/[0.09] pt-5">
                <p className="font-mono text-xs font-bold tracking-wider text-[#ff4d5e] uppercase">
                  Thông Tin Giao Hàng &amp; Xác Nhận Chân Giắc
                </p>

                {customer ? (
                  <div className="border border-emerald-700/60 bg-emerald-950/30 p-2.5 text-[11px] text-emerald-200">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-semibold">
                        <UserCheck className="h-3.5 w-3.5 text-emerald-300" />
                        Tự điền theo TK {customer.fullName}
                      </span>
                      <Link
                        href="/tai-khoan"
                        onClick={onClose}
                        className="font-mono text-[10px] text-amber-300 underline"
                      >
                        Quản lý
                      </Link>
                    </div>
                    {customer.garageVehicles.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {customer.garageVehicles.map((v) => {
                          const label = `${v.make} ${v.model} ${v.year}`.trim();
                          return (
                            <button
                              key={v.id}
                              type="button"
                              onClick={() => setDraftVehicle(label)}
                              className={`inline-flex cursor-pointer items-center gap-1 border px-2 py-0.5 font-mono text-[10px] transition ${
                                effectiveVehicleInfo === label
                                  ? "border-amber-400 bg-amber-500/20 text-amber-200"
                                  : "border-emerald-800/60 bg-black/50 text-zinc-300 hover:border-amber-400"
                              }`}
                            >
                              <CarFront className="h-3 w-3" />
                              <span>{label}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-2 border border-white/[0.1] bg-[#12141c] px-3 py-2 text-[11px] text-zinc-300">
                    <span>Mua nhanh không cần tài khoản</span>
                    <Link
                      href="/dang-nhap?next=/"
                      onClick={onClose}
                      className="font-bold text-amber-300 hover:underline"
                    >
                      Đăng nhập tự điền →
                    </Link>
                  </div>
                )}

                <input
                  required
                  type="text"
                  value={effectiveCustomerName}
                  onChange={(e) => setDraftName(e.target.value)}
                  placeholder="Họ và tên người nhận *"
                  className="w-full border border-white/[0.1] bg-[#14090e] px-3.5 py-2.5 text-xs text-white placeholder:text-zinc-500 focus:border-[#ff2e43] focus:outline-none"
                />
                <input
                  required
                  type="tel"
                  value={effectivePhone}
                  onChange={(e) => setDraftPhone(e.target.value)}
                  placeholder="Số điện thoại (Zalo) *"
                  className="w-full border border-white/[0.1] bg-[#14090e] px-3.5 py-2.5 text-xs text-white placeholder:text-zinc-500 focus:border-[#ff2e43] focus:outline-none"
                />
                <input
                  type="text"
                  value={effectiveVehicleInfo}
                  onChange={(e) => setDraftVehicle(e.target.value)}
                  placeholder="Dòng xe & đời xe (VD: Honda Civic 2022)"
                  className="w-full border border-white/[0.1] bg-[#14090e] px-3.5 py-2.5 text-xs text-white placeholder:text-zinc-500 focus:border-[#ff2e43] focus:outline-none"
                />
                <input
                  required
                  type="text"
                  value={effectiveShippingAddress}
                  onChange={(e) => setDraftAddress(e.target.value)}
                  placeholder="Địa chỉ nhận hàng *"
                  className="w-full border border-white/[0.1] bg-[#14090e] px-3.5 py-2.5 text-xs text-white placeholder:text-zinc-500 focus:border-[#ff2e43] focus:outline-none"
                />
                <textarea
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Ghi chú lắp đặt / chân bóng..."
                  className="w-full border border-white/[0.1] bg-[#14090e] px-3.5 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-[#ff2e43] focus:outline-none"
                />

                {/* Voucher Promo Box */}
                <div className="space-y-2 border border-amber-600/40 bg-[#12141c] p-3">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="inline-flex items-center gap-1.5 font-mono font-bold text-amber-300 uppercase">
                      <Tag className="h-3.5 w-3.5 text-[#ff4d5e]" />
                      Mã Giảm Giá / Voucher
                    </span>
                    {appliedVoucher && voucherEligible && (
                      <button
                        type="button"
                        onClick={() => {
                          setAppliedVoucher(null);
                          setVoucherInput("");
                          setVoucherError(null);
                        }}
                        className="cursor-pointer font-mono text-[10px] text-zinc-400 underline hover:text-white"
                      >
                        Bỏ mã
                      </button>
                    )}
                  </div>

                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={voucherInput}
                      onChange={(e) => setVoucherInput(e.target.value.toUpperCase())}
                      placeholder="Nhập mã (VD: YOKOCHO10)"
                      className="min-w-0 flex-1 border border-white/[0.1] bg-[#0b0e16] px-3 py-1.5 font-mono text-xs text-amber-200 uppercase placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none"
                    />
                    <button
                      type="button"
                      disabled={checkingVoucher}
                      onClick={() => handleApplyVoucher()}
                      className="chamfer-sm shrink-0 cursor-pointer border border-amber-500/75 bg-amber-950/45 px-3 py-1.5 font-mono text-[11px] font-bold text-amber-200 hover:bg-amber-900/60 disabled:opacity-50"
                    >
                      {checkingVoucher ? "..." : "Áp Mã"}
                    </button>
                  </div>

                  {availableVouchers.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {availableVouchers.slice(0, 3).map((v) => {
                        const isSelected = appliedVoucher?.code === v.code && voucherEligible;
                        return (
                          <button
                            key={v.code}
                            type="button"
                            onClick={() => handleApplyVoucher(v.code)}
                            title={v.descriptionVi}
                            className={`cursor-pointer border px-2 py-0.5 font-mono text-[10px] transition ${
                              isSelected
                                ? "border-emerald-400 bg-emerald-950/70 font-bold text-emerald-200"
                                : "border-white/[0.12] bg-black/50 text-zinc-300 hover:border-amber-400 hover:text-amber-200"
                            }`}
                          >
                            {v.code} ·{" "}
                            {v.discountType === "percent"
                              ? `-${v.discountValue}%`
                              : `-${Math.round(v.discountValue / 1000)}K`}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {appliedVoucher && voucherEligible && (
                    <p className="font-mono text-[11px] text-emerald-300">
                      ✓ Đã áp mã <strong>{appliedVoucher.code}</strong>: giảm{" "}
                      <strong>{formatVnd(discountVnd)}</strong>
                    </p>
                  )}
                  {appliedVoucher && !voucherEligible && (
                    <p className="text-[11px] text-amber-300">
                      Cần thêm {formatVnd(appliedVoucher.minOrderVnd - subtotal)} để đủ điều kiện mã{" "}
                      {appliedVoucher.code}.
                    </p>
                  )}
                  {voucherError && (
                    <p className="text-[11px] text-red-300">{voucherError}</p>
                  )}
                </div>

                {error && (
                  <p className="border border-red-700/70 bg-red-950/70 px-3 py-2 text-xs text-red-200">
                    {error}
                  </p>
                )}

                <div className="space-y-1.5 border border-white/[0.09] bg-[#12141c] p-3 text-xs">
                  <div className="flex justify-between text-zinc-300">
                    <span>Tạm tính</span>
                    <span className="font-mono">{formatVnd(subtotal)}</span>
                  </div>
                  {discountVnd > 0 && appliedVoucher && (
                    <div className="flex justify-between text-emerald-300">
                      <span>Giảm giá ({appliedVoucher.code})</span>
                      <span className="font-mono font-bold">-{formatVnd(discountVnd)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-zinc-300">
                    <span>Phí vận chuyển</span>
                    <span className="font-mono">
                      {shippingFee === 0 ? "Miễn phí" : formatVnd(shippingFee)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-red-900/35 pt-2 text-sm font-bold text-white">
                    <span>Tổng cộng</span>
                    <span className="font-mono text-[#ff4d5e]">{formatVnd(total)}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="chamfer-sm w-full cursor-pointer bg-gradient-to-r from-[#b91c1c] to-[#ff2e43] py-3 text-sm font-bold text-white shadow-[0_0_26px_rgba(225,29,46,0.5)] transition hover:brightness-115 disabled:opacity-60"
                >
                  {submitting ? "Đang Gửi Đơn..." : "Xác Nhận Đặt Hàng (COD / CK)"}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
