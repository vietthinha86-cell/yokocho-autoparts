"use client";

import {
  BellRing,
  CarFront,
  CheckCircle2,
  ExternalLink,
  Plus,
  ShieldCheck,
  X,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { formatVnd, submitRestockAlert } from "@/lib/api";
import { useCustomerSession } from "@/lib/useCustomerSession";
import type { AutoPartProduct } from "@/types/autoparts";
import { AnimatedProductVisual } from "./AnimatedProductVisual";

interface ProductModalProps {
  product: AutoPartProduct | null;
  onClose: () => void;
  onAddToCart: (product: AutoPartProduct, selectedKelvin: string) => void;
}

export function ProductModal({ product, onClose, onAddToCart }: ProductModalProps) {
  const { customer } = useCustomerSession();
  const kelvinOptions = product?.specs.kelvin ?? ["Tiêu chuẩn"];
  const [selectedKelvin, setSelectedKelvin] = useState<string>(kelvinOptions[0] ?? "Tiêu chuẩn");
  const [showRestockForm, setShowRestockForm] = useState(false);
  const [alertName, setAlertName] = useState<string | null>(null);
  const [alertContact, setAlertContact] = useState<string | null>(null);
  const [alertSending, setAlertSending] = useState(false);
  const [alertDoneMsg, setAlertDoneMsg] = useState<string | null>(null);
  const [alertErr, setAlertErr] = useState<string | null>(null);

  if (!product) {
    return null;
  }

  const activeKelvin = kelvinOptions.includes(selectedKelvin)
    ? selectedKelvin
    : kelvinOptions[0];
  const needsRestockAlert =
    product.stockStatus === "jdm_preorder" || product.stockStatus === "low_stock";
  const effectiveAlertName = alertName ?? customer?.fullName ?? "";
  const effectiveAlertContact = alertContact ?? customer?.phone ?? customer?.email ?? "";

  async function handleRestockSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!product) return;
    setAlertErr(null);
    setAlertSending(true);
    const res = await submitRestockAlert({
      productId: product.id,
      customerName: effectiveAlertName,
      contact: effectiveAlertContact,
    });
    setAlertSending(false);
    if (!res.ok) {
      setAlertErr(res.error ?? "Đăng ký thất bại.");
      return;
    }
    setAlertDoneMsg(
      res.alreadyRegistered
        ? "Bạn đã đăng ký nhận tin hàng về cho mã này rồi — xưởng sẽ nhắn Zalo ngay khi cập bến!"
        : "Đã lưu đăng ký! Kỹ thuật viên sẽ nhắn Zalo/SĐT cho bạn ngay khi lô hàng Nhật cập kho.",
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-white/15 bg-[#111114] shadow-2xl shadow-black/90">
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng thông số sản phẩm"
          className="absolute top-3.5 right-3.5 z-30 cursor-pointer rounded-md border border-white/15 bg-black/80 p-2 text-zinc-300 transition hover:border-white/35 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="grid md:grid-cols-12">
          <div className="group relative min-h-72 border-b border-white/[0.08] bg-[#09090b] md:col-span-5 md:border-r md:border-b-0">
            <AnimatedProductVisual
              productId={product.id}
              category={product.category}
              src={product.image}
              alt={product.nameVi}
              kanjiMark={product.kanjiMark}
              sizes="(max-width: 768px) 100vw, 40vw"
              variant="modal"
            />
            <div className="pointer-events-none absolute right-4 bottom-3.5 left-4 z-20">
              <p className="font-mono text-[11px] text-zinc-300">
                {product.sku} · {product.oemRef}
              </p>
            </div>
          </div>

          <div className="p-6 md:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
              <span className="font-semibold tracking-wider text-zinc-400 uppercase">
                {product.brand}
              </span>
              <span className="text-zinc-500">
                Kho: {product.stockQty}
              </span>
            </div>
            <h3 className="font-display mt-1 text-lg font-bold tracking-tight text-white">
              {product.nameVi}
            </h3>

            {/* Highlights */}
            <ul className="mt-3 space-y-1">
              {product.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2 text-xs text-zinc-300">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            {/* Spec Table */}
            <div className="mt-4 rounded-lg border border-white/[0.08] bg-[#09090b] p-3.5 text-xs">
              <p className="mb-2 font-mono text-[10px] font-semibold tracking-[0.16em] text-zinc-400 uppercase">
                Thông số kỹ thuật
              </p>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-2">
                {product.specs.wattage && (
                  <>
                    <dt className="text-zinc-500">Công suất</dt>
                    <dd className="font-mono text-zinc-100">{product.specs.wattage}</dd>
                  </>
                )}
                {product.specs.voltage && (
                  <>
                    <dt className="text-zinc-500">Điện áp</dt>
                    <dd className="font-mono text-zinc-100">{product.specs.voltage}</dd>
                  </>
                )}
                {product.specs.lumens && (
                  <>
                    <dt className="text-zinc-500">Quang thông</dt>
                    <dd className="font-mono text-zinc-100">{product.specs.lumens}</dd>
                  </>
                )}
                {product.specs.socket && (
                  <>
                    <dt className="text-zinc-500">Chân lắp</dt>
                    <dd className="font-mono text-zinc-100">{product.specs.socket}</dd>
                  </>
                )}
                <dt className="text-zinc-500">Xuất xứ / Tiêu chuẩn</dt>
                <dd className="text-zinc-100">{product.specs.origin}</dd>
                <dt className="text-zinc-500">Bảo hành</dt>
                <dd className="inline-flex items-center gap-1 font-semibold text-emerald-300">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {product.specs.warrantyMonths} tháng (1 đổi 1)
                </dd>
              </dl>
            </div>

            {/* Compatible Vehicles */}
            {product.compatibleVehicles.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-1.5">
                <CarFront className="h-3.5 w-3.5 text-zinc-500" />
                {product.compatibleVehicles.map((make) => (
                  <span
                    key={make}
                    className="rounded border border-white/10 bg-[#09090b] px-2 py-0.5 font-mono text-[10px] text-zinc-300"
                  >
                    {make}
                  </span>
                ))}
              </div>
            )}

            {/* Kelvin / Variant selector */}
            <div className="mt-4">
              <p className="text-xs font-medium text-zinc-400">Phiên bản / Nhiệt màu:</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {kelvinOptions.map((k) => {
                  const chosen = activeKelvin === k;
                  return (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setSelectedKelvin(k)}
                      className={`cursor-pointer rounded-md border px-3 py-1.5 font-mono text-xs font-medium transition ${
                        chosen
                          ? "border-white bg-white text-zinc-950"
                          : "border-white/10 bg-[#09090b] text-zinc-300 hover:border-white/30"
                      }`}
                    >
                      {k}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Restock Notification Box for JDM Preorder / Low Stock items */}
            {needsRestockAlert && (
              <div className="mt-4 border border-amber-600/50 bg-amber-950/20 p-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-amber-200">
                    <BellRing className="h-3.5 w-3.5 text-amber-400" />
                    {product.stockStatus === "jdm_preorder"
                      ? "Hàng Đặt Nhật số lượng ít — nhận báo Zalo ngay khi về kho?"
                      : `Chỉ còn ${product.stockQty} bộ trong kho — đăng ký giữ suất đợt mới`}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowRestockForm((v) => !v)}
                    className="cursor-pointer font-mono text-[11px] font-bold text-amber-300 underline"
                  >
                    {showRestockForm ? "Ẩn" : "Báo Tôi Khi Có Hàng →"}
                  </button>
                </div>

                {showRestockForm && (
                  <form onSubmit={handleRestockSubmit} className="mt-3 space-y-2">
                    {alertDoneMsg ? (
                      <p className="border border-emerald-600/60 bg-emerald-950/50 px-3 py-2 text-emerald-200">
                        ✓ {alertDoneMsg}
                      </p>
                    ) : (
                      <>
                        <div className="grid gap-2 sm:grid-cols-2">
                          <input
                            required
                            value={effectiveAlertName}
                            onChange={(e) => setAlertName(e.target.value)}
                            placeholder="Tên của bạn *"
                            className="border border-red-900/60 bg-[#080305] px-2.5 py-1.5 text-white placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none"
                          />
                          <input
                            required
                            value={effectiveAlertContact}
                            onChange={(e) => setAlertContact(e.target.value)}
                            placeholder="SĐT (Zalo) hoặc Email *"
                            className="border border-red-900/60 bg-[#080305] px-2.5 py-1.5 font-mono text-white placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none"
                          />
                        </div>
                        {alertErr && <p className="text-red-300">{alertErr}</p>}
                        <button
                          type="submit"
                          disabled={alertSending}
                          className="chamfer-sm cursor-pointer border border-amber-400/80 bg-amber-950/50 px-3.5 py-1.5 font-bold text-amber-200 hover:bg-amber-900/60 disabled:opacity-50"
                        >
                          {alertSending ? "Đang đăng ký..." : "Đăng Ký Nhận Báo Hàng Về"}
                        </button>
                      </>
                    )}
                  </form>
                )}
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-4">
              <div>
                <p className="text-[11px] text-zinc-500">Giá niêm yết</p>
                <p className="font-mono text-xl font-bold text-white">
                  {formatVnd(product.priceVnd)}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={`/san-pham/${product.slug}`}
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-zinc-200 transition hover:border-white/30 hover:text-white"
                >
                  <span>Chi tiết</span>
                  <ExternalLink className="h-3.5 w-3.5 text-zinc-400" />
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    onAddToCart(product, activeKelvin);
                    onClose();
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#dc2626] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#b91c1c]"
                >
                  <Plus className="h-4 w-4" />
                  <span>Thêm vào giỏ</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
