"use client";

import Image from "next/image";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Camera,
  CheckCircle2,
  Clock3,
  FileCheck2,
  Printer,
  Search,
  Send,
  ShieldCheck,
  Wrench,
  X,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { formatVnd, lookupWarranty, submitWarrantyClaim } from "@/lib/api";
import { compressImageFileToDataUrl } from "@/lib/imageUtils";
import { useCustomerSession } from "@/lib/useCustomerSession";
import type {
  AutoPartProduct,
  GarageBranchId,
  OrderRecord,
  WarrantyClaimRecord,
  WarrantyClaimStatus,
  WarrantyIssueType,
  WarrantyLookupResponse,
} from "@/types/autoparts";
import { InvoiceWarrantyModal } from "./InvoiceWarrantyModal";

interface WarrantyPortalClientProps {
  products: AutoPartProduct[];
  initialQuery?: string;
}

export const WARRANTY_ISSUE_OPTIONS: Array<{
  id: WarrantyIssueType;
  label: string;
  hint: string;
}> = [
  {
    id: "led_dim_dead",
    label: "Chip LED suy giảm sáng / tắt bóng",
    hint: "Đổi mới 1-đổi-1 cụm hoặc bóng lỗi trong thời hạn bảo hành",
  },
  {
    id: "condensation_ip68",
    label: "Hấp hơi nước bên trong thấu kính IP68",
    hint: "Vệ sinh chân không hoặc đổi mới cụm Bi-Gầm / Bi-LED kín nước",
  },
  {
    id: "fan_noise",
    label: "Quạt tản nhiệt kêu ồn / lỗi driver",
    hint: "Kiểm tra vòng bi quạt & nguồn driver, đổi mới ngay tại xưởng",
  },
  {
    id: "canbus_error",
    label: "Báo lỗi Canbus trên đồng hồ táp-lô",
    hint: "Cấp đổi bộ giải mã Canbus chuẩn zin theo đúng đời xe",
  },
  {
    id: "beam_realign",
    label: "Căn chỉnh đường cắt Cos Laser miễn phí",
    hint: "Hỗ trợ trọn đời miễn phí tại toàn bộ hệ thống Xưởng Đêm",
  },
];

export const WARRANTY_STATUS_META: Record<
  WarrantyClaimStatus,
  { label: string; cls: string; step: number }
> = {
  received: {
    label: "Đã tiếp nhận phiếu",
    cls: "border-amber-500/70 bg-amber-950/55 text-amber-300",
    step: 1,
  },
  inspecting: {
    label: "Kỹ thuật đang kiểm tra",
    cls: "border-sky-500/70 bg-sky-950/55 text-sky-300",
    step: 2,
  },
  replacing: {
    label: "Đang đổi mới 1-đổi-1",
    cls: "border-red-500/70 bg-red-950/55 text-red-200",
    step: 3,
  },
  resolved: {
    label: "Đã hoàn tất bảo hành",
    cls: "border-emerald-500/70 bg-emerald-950/55 text-emerald-300",
    step: 4,
  },
  rejected: {
    label: "Từ chối / Ngoài phạm vi",
    cls: "border-zinc-700 bg-zinc-900 text-zinc-400",
    step: 0,
  },
};

const BRANCH_OPTIONS: Array<{ id: GarageBranchId; label: string }> = [
  { id: "hcm_q7", label: "Xưởng Đêm Quận 7 (TP.HCM)" },
  { id: "hcm_binhthanh", label: "Xưởng Bình Thạnh (TP.HCM)" },
  { id: "hn_caugiay", label: "Xưởng Cầu Giấy (Hà Nội)" },
];

export function WarrantyPortalClient({
  products,
  initialQuery = "",
}: WarrantyPortalClientProps) {
  const { customer } = useCustomerSession();
  const [queryInput, setQueryInput] = useState(initialQuery);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [result, setResult] = useState<WarrantyLookupResponse | null>(null);
  const [invoiceOrder, setInvoiceOrder] = useState<OrderRecord | null>(null);

  // Claim Modal / Inline Form state
  const [claimTarget, setClaimTarget] = useState<{
    orderCode: string;
    phone: string;
    productId: string;
    productNameVi: string;
    vehicleInfo: string;
  } | null>(null);
  const [issueType, setIssueType] = useState<WarrantyIssueType>("beam_realign");
  const [description, setDescription] = useState("");
  const [preferredBranch, setPreferredBranch] = useState<GarageBranchId>("hcm_q7");
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [submittingClaim, setSubmittingClaim] = useState(false);
  const [claimError, setClaimError] = useState<string | null>(null);
  const [createdClaim, setCreatedClaim] = useState<WarrantyClaimRecord | null>(null);

  const runLookup = useCallback(async (q: string) => {
    const clean = q.trim();
    if (!clean) return;
    setQueryInput(clean);
    setSearchError(null);
    setSearching(true);
    const res = await lookupWarranty(clean);
    setSearching(false);
    if (!res.ok || !res.data) {
      setSearchError(res.error ?? "Tra cứu thất bại.");
      setResult(null);
      return;
    }
    setResult(res.data);
  }, []);

  useEffect(() => {
    if (initialQuery.trim()) {
      void runLookup(initialQuery);
    }
  }, [initialQuery, runLookup]);

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const { dataUrl } = await compressImageFileToDataUrl(file, 760, 0.8);
      setPhotoDataUrl(dataUrl);
    } catch {
      setClaimError("Không đọc được ảnh tải lên.");
    }
  }

  async function handleSubmitClaim(e: React.FormEvent) {
    e.preventDefault();
    if (!claimTarget) return;
    setClaimError(null);
    setSubmittingClaim(true);
    const res = await submitWarrantyClaim({
      orderCode: claimTarget.orderCode,
      phone: claimTarget.phone,
      productId: claimTarget.productId,
      issueType,
      description: description.trim(),
      photoUrl: photoDataUrl ?? undefined,
      preferredBranch,
    });
    setSubmittingClaim(false);
    if (!res.ok || !res.item) {
      setClaimError(res.error ?? "Gửi yêu cầu bảo hành thất bại.");
      return;
    }
    setCreatedClaim(res.item);
    setClaimTarget(null);
    setDescription("");
    setPhotoDataUrl(null);
    await runLookup(queryInput || res.item.orderCode);
  }

  return (
    <div className="kumiko-grid min-h-screen pb-20">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-white/[0.1] bg-[#070306]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="chamfer-sm inline-flex items-center gap-1.5 border border-white/[0.12] bg-[#12141c] px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:border-red-500"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-amber-300" />
              <span>Về Storefront</span>
            </Link>
            <div>
              <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-[#ff4d5e] uppercase">
                <span className="font-jp">電子保証ポータル</span> {"//"} AKARI E-WARRANTY
              </p>
              <h1 className="font-display text-base font-bold text-white sm:text-lg">
                Tra Cứu Bảo Hành Điện Tử &amp; Đổi Mới 1-Đổi-1
              </h1>
            </div>
          </div>

          <Link
            href="/#booking"
            className="chamfer-sm inline-flex items-center gap-1.5 border border-amber-500/70 bg-amber-950/35 px-3.5 py-1.5 text-xs font-bold text-amber-200 hover:bg-amber-950/60"
          >
            <Wrench className="h-3.5 w-3.5" />
            <span>Đặt Lịch Ghé Xưởng</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 lg:px-8">
        {/* Hero Search Card */}
        <section className="yokocho-panel chamfer-md border border-white/[0.12] p-6 sm:p-8">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 font-mono text-[11px] font-bold tracking-[0.18em] text-emerald-300 uppercase">
              <ShieldCheck className="h-4 w-4" />
              <span>KHÔNG CẦN GIỮ HỘP GIẤY · KÍCH HOẠT TỰ ĐỘNG THEO SĐT</span>
            </p>
            <h2 className="font-display mt-2 text-2xl font-bold text-white sm:text-3xl">
              Kiểm Tra Hạn Bảo Hành &amp; Gửi Yêu Cầu Đổi Mới
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-zinc-300 sm:text-sm">
              Nhập <strong className="text-amber-300">Số điện thoại mua hàng</strong>,{" "}
              <strong className="text-amber-300">Mã đơn (YKC-...)</strong> hoặc{" "}
              <strong className="text-amber-300">Mã phiếu bảo hành (WR-...)</strong> để xem thời hạn 1-đổi-1 còn lại, tải lại Phiếu Bảo Hành PDF hoặc gửi yêu cầu bảo hành / canh tiêu cự Laser miễn phí.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void runLookup(queryInput);
            }}
            className="mt-5 flex flex-col gap-2.5 sm:flex-row"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                value={queryInput}
                onChange={(e) => setQueryInput(e.target.value)}
                placeholder="VD: 0909888777 hoặc YKC-DEMO-01 hoặc WR-DEMO-01..."
                className="w-full border border-red-800/70 bg-[#0b0e16] py-3 pr-4 pl-10 font-mono text-sm text-white placeholder:text-zinc-500 focus:border-[#ff2e43] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={searching}
              className="chamfer-sm cursor-pointer bg-gradient-to-r from-[#b91c1c] to-[#ff2e43] px-6 py-3 text-xs font-bold tracking-wider text-white uppercase shadow-[0_0_24px_rgba(225,29,46,0.45)] transition hover:brightness-115 disabled:opacity-50"
            >
              {searching ? "Đang Tra Cứu..." : "Tra Cứu Bảo Hành"}
            </button>
          </form>

          {/* Quick Demo & Member Phone Chips */}
          <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px]">
            <span className="font-mono text-zinc-500">Thử nhanh:</span>
            <button
              type="button"
              onClick={() => void runLookup("0909888777")}
              className="cursor-pointer border border-white/[0.12] bg-[#12060a] px-2.5 py-1 font-mono text-amber-300 hover:border-amber-400"
            >
              SĐT Demo: 0909888777
            </button>
            <button
              type="button"
              onClick={() => void runLookup("YKC-DEMO-01")}
              className="cursor-pointer border border-white/[0.12] bg-[#12060a] px-2.5 py-1 font-mono text-zinc-200 hover:border-red-400"
            >
              Đơn: YKC-DEMO-01
            </button>
            {customer?.phone && (
              <button
                type="button"
                onClick={() => void runLookup(customer.phone!)}
                className="cursor-pointer border border-emerald-700/70 bg-emerald-950/40 px-2.5 py-1 font-mono text-emerald-200 hover:border-emerald-400"
              >
                SĐT của bạn: {customer.phone}
              </button>
            )}
          </div>

          {searchError && (
            <p className="mt-4 border border-red-700/70 bg-red-950/60 px-3.5 py-2.5 text-xs text-red-200">
              {searchError}
            </p>
          )}
        </section>

        {/* Newly Created Claim Banner */}
        {createdClaim && (
          <div className="mt-6 border border-emerald-500/75 bg-emerald-950/35 p-5 text-xs">
            <div className="flex items-center gap-2 font-bold text-emerald-300">
              <CheckCircle2 className="h-4 w-4" />
              <span>Đã Tiếp Nhận Yêu Cầu Bảo Hành {createdClaim.claimCode}!</span>
            </div>
            <p className="mt-1.5 text-zinc-200">
              Phiếu bảo hành cho <strong>{createdClaim.productNameVi}</strong> (đơn{" "}
              <span className="font-mono text-amber-300">{createdClaim.orderCode}</span>) đã được chuyển thẳng tới Kỹ Thuật Viên Trưởng. Bạn có thể theo dõi phản hồi trực tiếp ở mục Tiến Độ bên dưới.
            </p>
          </div>
        )}

        {/* Inline Claim Filing Modal/Drawer */}
        {claimTarget && (
          <section className="yokocho-panel chamfer-md mt-6 border border-amber-500/75 bg-[#0e0509] p-6 text-xs">
            <div className="flex items-start justify-between gap-3 border-b border-white/[0.09] pb-4">
              <div>
                <p className="font-mono text-[10px] font-bold tracking-widest text-amber-300 uppercase">
                  NEW WARRANTY CLAIM // Gửi Yêu Cầu Bảo Hành 1-Đổi-1
                </p>
                <h3 className="font-display mt-1 text-lg font-bold text-white">
                  {claimTarget.productNameVi}
                </h3>
                <p className="mt-0.5 font-mono text-[11px] text-zinc-400">
                  Đơn {claimTarget.orderCode} • Xe: {claimTarget.vehicleInfo} • SĐT: {claimTarget.phone}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setClaimTarget(null)}
                aria-label="Đóng biểu mẫu bảo hành"
                className="cursor-pointer border border-white/[0.12] p-1.5 text-zinc-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitClaim} className="mt-4 grid gap-5 lg:grid-cols-12">
              <div className="space-y-3 lg:col-span-7">
                <p className="font-semibold text-zinc-200">1. Chọn tình trạng cần hỗ trợ *</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {WARRANTY_ISSUE_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setIssueType(opt.id)}
                      className={`chamfer-sm cursor-pointer border p-3 text-left transition ${
                        issueType === opt.id
                          ? "border-amber-400 bg-amber-950/40 text-white"
                          : "border-white/[0.1] bg-[#0b0e16] text-zinc-300 hover:border-red-500"
                      }`}
                    >
                      <p className="font-bold text-white">{opt.label}</p>
                      <p className="mt-0.5 text-[11px] text-zinc-400">{opt.hint}</p>
                    </button>
                  ))}
                </div>

                <div>
                  <label className="mb-1 block font-semibold text-zinc-200">
                    2. Mô tả chi tiết hiện tượng (tối thiểu 8 ký tự) *
                  </label>
                  <textarea
                    required
                    minLength={8}
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="VD: Đèn bên phụ bị hấp hơi nhẹ sau khi đi mưa lớn, hoặc muốn canh hạ góc Cos..."
                    className="w-full border border-white/[0.12] bg-[#0b0e16] px-3 py-2 text-white placeholder:text-zinc-500 focus:border-[#ff2e43] focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-3.5 lg:col-span-5">
                <div>
                  <label className="mb-1 block font-semibold text-zinc-200">
                    3. Chọn cơ sở xưởng thuận tiện nhất
                  </label>
                  <select
                    value={preferredBranch}
                    onChange={(e) => setPreferredBranch(e.target.value as GarageBranchId)}
                    className="w-full border border-white/[0.12] bg-[#0b0e16] px-3 py-2 text-white focus:border-red-500 focus:outline-none"
                  >
                    {BRANCH_OPTIONS.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block font-semibold text-zinc-200">
                    4. Ảnh hiện trạng đèn (tùy chọn, giúp duyệt đổi nhanh hơn)
                  </label>
                  <label className="chamfer-sm flex cursor-pointer items-center justify-center gap-2 border border-dashed border-amber-500/60 bg-amber-950/20 px-4 py-3 font-bold text-amber-200 hover:bg-amber-950/40">
                    <Camera className="h-4 w-4" />
                    <span>{photoDataUrl ? "Đổi Ảnh Hiện Trạng" : "Tải Ảnh Hiện Trạng"}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>
                  {photoDataUrl && (
                    <div className="mt-2 flex items-center gap-2 border border-white/[0.1] bg-black/60 p-2">
                      <Image
                        src={photoDataUrl}
                        alt="Ảnh hiện trạng bảo hành"
                        width={64}
                        height={48}
                        unoptimized
                        className="h-12 w-16 object-cover"
                      />
                      <span className="flex-1 text-[11px] text-emerald-300">
                        Đã nén sẵn ảnh đính kèm
                      </span>
                      <button
                        type="button"
                        onClick={() => setPhotoDataUrl(null)}
                        className="cursor-pointer text-zinc-400 hover:text-red-400"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>

                {claimError && (
                  <p className="border border-red-700/70 bg-red-950/60 px-3 py-2 text-red-200">
                    {claimError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submittingClaim}
                  className="chamfer-sm inline-flex w-full cursor-pointer items-center justify-center gap-2 bg-gradient-to-r from-[#b91c1c] to-[#ff2e43] py-3 font-bold text-white shadow-[0_0_20px_rgba(225,29,46,0.45)] disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{submittingClaim ? "Đang Gửi Phiếu..." : "Gửi Yêu Cầu Bảo Hành Ngay"}</span>
                </button>
              </div>
            </form>
          </section>
        )}

        {/* Lookup Results */}
        {result && (
          <div className="mt-8 space-y-8">
            {result.orders.length === 0 && result.claims.length === 0 ? (
              <div className="yokocho-panel chamfer-md p-10 text-center text-xs text-zinc-400">
                <AlertCircle className="mx-auto mb-3 h-8 w-8 text-[#ff4d5e]" />
                <p className="text-sm font-bold text-white">
                  Không tìm thấy hồ sơ bảo hành khớp với &ldquo;{result.query}&rdquo;
                </p>
                <p className="mt-1">
                  Hãy kiểm tra lại SĐT đặt hàng hoặc mã đơn <code className="text-amber-300">YKC-...</code>, hoặc bấm thử SĐT Demo <code className="text-amber-300">0909888777</code>.
                </p>
              </div>
            ) : (
              <>
                {/* 1. Active Electronic Warranty Items */}
                {result.orders.length > 0 && (
                  <section className="space-y-4">
                    <div className="flex items-center gap-2">
                      <FileCheck2 className="h-5 w-5 text-emerald-400" />
                      <h3 className="font-display text-lg font-bold text-white">
                        Danh Sách Sản Phẩm &amp; Thời Hạn Bảo Hành Điện Tử ({result.orders.length} đơn)
                      </h3>
                    </div>

                    {result.orders.map(({ order, items }) => (
                      <div
                        key={order.orderCode}
                        className="yokocho-panel chamfer-md border border-white/[0.1] p-5 text-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.09] pb-3.5">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-sm font-bold text-amber-300">
                                {order.orderCode}
                              </span>
                              <span className="font-semibold text-white">
                                {order.customerName}
                              </span>
                              <span className="font-mono text-zinc-400">• {order.phone}</span>
                            </div>
                            <p className="mt-1 text-zinc-300">
                              Xe: <strong>{order.vehicleInfo}</strong> • Mua ngày:{" "}
                              {new Date(order.createdAt).toLocaleDateString("vi-VN")} • Tổng:{" "}
                              <span className="font-mono text-[#ff4d5e]">
                                {formatVnd(order.totalVnd)}
                              </span>
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => setInvoiceOrder(order)}
                            className="chamfer-sm inline-flex cursor-pointer items-center gap-1.5 border border-emerald-600/70 bg-emerald-950/40 px-3.5 py-2 font-bold text-emerald-200 hover:bg-emerald-900/60"
                          >
                            <Printer className="h-3.5 w-3.5" />
                            <span>In Phiếu Bảo Hành PDF</span>
                          </button>
                        </div>

                        <div className="mt-4 space-y-3">
                          {items.map((item, idx) => (
                            <div
                              key={`${order.orderCode}-${item.productId}-${idx}`}
                              className="flex flex-col justify-between gap-4 border border-white/[0.09] bg-[#0b0e16] p-4 sm:flex-row sm:items-center"
                            >
                              <div className="min-w-0 flex-1 space-y-1.5">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span
                                    className={`border px-2 py-0.5 font-mono text-[10px] font-bold ${
                                      item.warrantyActive
                                        ? "border-emerald-600/70 bg-emerald-950/60 text-emerald-300"
                                        : "border-red-700/70 bg-red-950/60 text-red-300"
                                    }`}
                                  >
                                    {item.warrantyActive
                                      ? `CÒN BẢO HÀNH · ${item.daysRemaining} NGÀY`
                                      : "HẾT HẠN BẢO HÀNH"}
                                  </span>
                                  <span className="font-mono text-[10px] text-amber-300">
                                    Gói {item.warrantyMonths} tháng (đến{" "}
                                    {new Date(item.expiresAt).toLocaleDateString("vi-VN")})
                                  </span>
                                </div>
                                <p className="font-display text-sm font-bold text-white">
                                  {item.nameVi} × {item.quantity}
                                </p>
                                <div className="h-1.5 max-w-md overflow-hidden bg-zinc-900">
                                  <div
                                    className={`h-full ${
                                      item.warrantyActive
                                        ? "bg-gradient-to-r from-emerald-500 to-amber-400"
                                        : "bg-red-700"
                                    }`}
                                    style={{ width: `${Math.max(4, item.warrantyProgressPct)}%` }}
                                  />
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={() => {
                                  setCreatedClaim(null);
                                  setClaimTarget({
                                    orderCode: order.orderCode,
                                    phone: order.phone,
                                    productId: item.productId,
                                    productNameVi: item.nameVi,
                                    vehicleInfo: order.vehicleInfo,
                                  });
                                }}
                                className="chamfer-sm shrink-0 cursor-pointer border border-amber-500/75 bg-amber-950/40 px-4 py-2 font-bold text-amber-200 transition hover:bg-amber-900/60"
                              >
                                Gửi Yêu Cầu Đổi 1-1 / Canh Đèn
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </section>
                )}

                {/* 2. Submitted Warranty Claims Timeline */}
                <section className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Clock3 className="h-5 w-5 text-amber-300" />
                    <h3 className="font-display text-lg font-bold text-white">
                      Tiến Độ Phiếu Yêu Cầu Bảo Hành ({result.claims.length})
                    </h3>
                  </div>

                  {result.claims.length === 0 ? (
                    <div className="yokocho-panel chamfer-sm p-6 text-xs text-zinc-400">
                      Chưa có phiếu yêu cầu bảo hành nào phát sinh cho hồ sơ này.
                    </div>
                  ) : (
                    result.claims.map((claim) => {
                      const meta = WARRANTY_STATUS_META[claim.status];
                      const issueMeta = WARRANTY_ISSUE_OPTIONS.find(
                        (o) => o.id === claim.issueType,
                      );
                      return (
                        <div
                          key={claim.claimCode}
                          className="yokocho-panel chamfer-md space-y-3 border border-white/[0.1] p-5 text-xs"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.09] pb-3">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-sm font-bold text-amber-300">
                                {claim.claimCode}
                              </span>
                              <span
                                className={`border px-2 py-0.5 font-mono text-[10px] font-bold ${meta.cls}`}
                              >
                                {meta.label}
                              </span>
                              <span className="font-mono text-[11px] text-zinc-400">
                                Đơn {claim.orderCode}
                              </span>
                            </div>
                            <span className="font-mono text-[10px] text-zinc-500">
                              Cập nhật: {new Date(claim.updatedAt).toLocaleString("vi-VN")}
                            </span>
                          </div>

                          <div className="flex flex-col gap-4 sm:flex-row">
                            {claim.photoUrl && (
                              <div className="relative h-24 w-36 shrink-0 overflow-hidden border border-white/[0.12] bg-black">
                                <Image
                                  src={claim.photoUrl}
                                  alt="Ảnh hiện trạng bảo hành"
                                  fill
                                  sizes="144px"
                                  unoptimized={!claim.photoUrl.startsWith("/")}
                                  className="object-cover"
                                />
                              </div>
                            )}
                            <div className="flex-1 space-y-1.5">
                              <p className="font-display text-sm font-bold text-white">
                                {claim.productNameVi}
                              </p>
                              <p className="font-mono text-[11px] text-[#ff4d5e]">
                                Hạng mục: {issueMeta?.label ?? claim.issueType}
                              </p>
                              <p className="leading-relaxed text-zinc-300">
                                {claim.description}
                              </p>
                            </div>
                          </div>

                          {/* 4-Step Progress Strip */}
                          {claim.status !== "rejected" && (
                            <div className="grid grid-cols-4 gap-1.5 pt-1 font-mono text-[10px]">
                              {[
                                { s: 1, label: "1. Tiếp nhận" },
                                { s: 2, label: "2. Kiểm tra" },
                                { s: 3, label: "3. Đổi 1-1" },
                                { s: 4, label: "4. Hoàn tất" },
                              ].map((st) => (
                                <div
                                  key={st.s}
                                  className={`border px-2 py-1 text-center ${
                                    meta.step >= st.s
                                      ? "border-emerald-500/70 bg-emerald-950/50 font-bold text-emerald-200"
                                      : "border-zinc-800 bg-black/50 text-zinc-500"
                                  }`}
                                >
                                  {st.label}
                                </div>
                              ))}
                            </div>
                          )}

                          {claim.adminResponse && (
                            <div className="border-l-2 border-emerald-400 bg-emerald-950/25 px-3.5 py-2.5 text-emerald-100">
                              <p className="font-mono text-[10px] font-bold text-emerald-300 uppercase">
                                Phản hồi từ Kỹ Thuật Viên Xưởng AKARI:
                              </p>
                              <p className="mt-0.5">{claim.adminResponse}</p>
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </section>
              </>
            )}
          </div>
        )}
      </main>

      <InvoiceWarrantyModal
        order={invoiceOrder}
        products={products}
        onClose={() => setInvoiceOrder(null)}
      />
    </div>
  );
}
