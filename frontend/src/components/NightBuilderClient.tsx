"use client";

import Image from "next/image";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  CarFront,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  Flame,
  Gauge,
  Link2,
  RotateCcw,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Wrench,
  X,
  Zap,
} from "lucide-react";
import { useMemo, useState } from "react";
import { formatVnd, shareNightBuild } from "@/lib/api";
import {
  addProductsToStoredCart,
  clearStoredCart,
  removeStoredCartItem,
  updateStoredCartQty,
  usePersistentCart,
} from "@/lib/cartStorage";
import { useCustomerSession } from "@/lib/useCustomerSession";
import type {
  AutoPartProduct,
  BuildSlotKey,
  BuildSlotMap,
  DrivingProfile,
  SavedBuildRecord,
  VehicleFitment,
  VoucherRecord,
} from "@/types/autoparts";
import { CartDrawer } from "./CartDrawer";

interface NightBuilderClientProps {
  products: AutoPartProduct[];
  fitments: VehicleFitment[];
  vouchers: VoucherRecord[];
  initialSharedBuild: SavedBuildRecord | null;
  communityBuilds: SavedBuildRecord[];
}

interface SlotDefinition {
  key: BuildSlotKey;
  code: string;
  label: string;
  jpLabel: string;
  description: string;
  categories: AutoPartProduct["category"][];
}

const SLOT_DEFINITIONS: SlotDefinition[] = [
  {
    key: "headlight",
    code: "01",
    label: "Đèn Pha Cốt Chính (Bi-LED / Bóng LED)",
    jpLabel: "主灯・ヘッドライト",
    description: "Quyết định mặt cắt Z-Step chống chói & tầm chiếu xa cao tốc.",
    categories: ["bi-led"],
  },
  {
    key: "fog",
    code: "02",
    label: "Bi-Gầm Phá Sương 3000K / 3 Nhiệt Màu",
    jpLabel: "霧灯・フォグ",
    description: "Xuyên màn mưa lớn & sương mù đèo dốc, bám vạch kẻ đường ướt.",
    categories: ["bi-fog"],
  },
  {
    key: "rear",
    code: "03",
    label: "Đèn Hậu Khói / Còi Nhật & Phanh Hiệu Suất",
    jpLabel: "尾灯・制動",
    description: "Tăng độ nhận diện đuôi xe ban đêm, tiếng còi ấm hoặc phanh 4-piston.",
    categories: ["tail-light", "chassis-brake"],
  },
  {
    key: "night_jdm",
    code: "04",
    label: "Ánh Sáng Gầm & Đồ Chơi Phố Đêm JDM",
    jpLabel: "夜光・ドレスアップ",
    description: "Tạo vầng sáng đỏ huyết mặt đường chuẩn phong cách Tokyo Midnight.",
    categories: ["jdm-aero"],
  },
];

const DRIVING_STYLES: Array<{
  id: DrivingProfile;
  label: string;
  hint: string;
}> = [
  { id: "city", label: "Phố Mưa Đêm", hint: "Cos phẳng 4300K–6000K, không chói" },
  { id: "mountain_rain", label: "Đèo Sương Mù", hint: "Ưu tiên Bi-Gầm 3000K + Còi PIAA" },
  { id: "highway", label: "Cao Tốc Đường Dài", hint: "Laser Pha 80W + Bi-Gầm 4300K" },
  { id: "showcar", label: "Full Tokyo Showcar", hint: "Đủ 4 khe giảm 10% + Miễn công lắp" },
];

function parseWatts(raw?: string): number {
  if (!raw) return 0;
  const matches = Array.from(raw.matchAll(/(\d+(?:\.\d+)?)\s*W/gi)).map((m) => Number(m[1]));
  if (matches.length === 0) return 0;
  const peak = Math.max(...matches);
  return /\/\s*bóng/i.test(raw) ? Math.round(peak * 2) : Math.round(peak);
}

function parseLumens(raw?: string): number {
  if (!raw) return 0;
  const match = /(\d{1,3}(?:[.,]\d{3})+|\d{3,6})\s*lm/i.exec(raw);
  if (!match) return 0;
  return Number(match[1].replace(/[.,]/g, "")) || 0;
}

function kelvinToBeamColor(kelvin?: string): string {
  const k = (kelvin ?? "").toLowerCase();
  if (k.includes("3000")) return "#f59e0b";
  if (k.includes("4300")) return "#fde68a";
  if (k.includes("5500")) return "#f8fafc";
  if (k.includes("crimson") || k.includes("red")) return "#ff2e43";
  return "#7dd3fc";
}

export function NightBuilderClient({
  products,
  fitments,
  vouchers,
  initialSharedBuild,
  communityBuilds: initialCommunity,
}: NightBuilderClientProps) {
  const { customer } = useCustomerSession();
  const cart = usePersistentCart();
  const [cartOpen, setCartOpen] = useState(false);

  const [vehicleMake, setVehicleMake] = useState(
    initialSharedBuild?.vehicleMake ?? fitments[1]?.make ?? "Honda",
  );
  const [vehicleModel, setVehicleModel] = useState(
    initialSharedBuild?.vehicleModel ?? "Civic RS Turbo",
  );
  const [vehicleYear, setVehicleYear] = useState(initialSharedBuild?.vehicleYear ?? "2023");
  const [drivingStyle, setDrivingStyle] = useState<DrivingProfile>(
    (initialSharedBuild?.drivingStyle as DrivingProfile) ?? "city",
  );
  const [buildTitle, setBuildTitle] = useState(initialSharedBuild?.title ?? "");
  const [slots, setSlots] = useState<BuildSlotMap>(
    initialSharedBuild?.slots ?? {
      headlight: { productId: "akari-biled-yami-v9", selectedKelvin: "6000K" },
      fog: { productId: "kuro-fog-kitsune-f30", selectedKelvin: "3000K" },
    },
  );
  const [activeSlot, setActiveSlot] = useState<BuildSlotKey>("headlight");
  const [communityBuilds, setCommunityBuilds] = useState<SavedBuildRecord[]>(initialCommunity);

  const [sharing, setSharing] = useState(false);
  const [sharedResult, setSharedResult] = useState<SavedBuildRecord | null>(
    initialSharedBuild,
  );
  const [copiedLink, setCopiedLink] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  function showToast(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  }

  const matchedFitment = useMemo(
    () => fitments.find((f) => f.make.toLowerCase() === vehicleMake.toLowerCase()),
    [fitments, vehicleMake],
  );

  // Real-time local evaluation matching backend formula identically
  const evaluation = useMemo(() => {
    const equipped = SLOT_DEFINITIONS.map((def) => {
      const sel = slots[def.key];
      if (!sel) return null;
      const product = products.find((p) => p.id === sel.productId);
      if (!product) return null;
      const compatible = product.compatibleVehicles.some(
        (v) => v.toLowerCase() === vehicleMake.toLowerCase(),
      );
      return {
        slot: def.key,
        slotLabel: def.label,
        product,
        selectedKelvin: sel.selectedKelvin ?? product.specs.kelvin?.[0],
        compatible,
        watts: parseWatts(product.specs.wattage),
        lumens: parseLumens(product.specs.lumens),
      };
    }).filter((x): x is NonNullable<typeof x> => Boolean(x));

    const equippedCount = equipped.length;
    const subtotalVnd = equipped.reduce((sum, e) => sum + e.product.priceVnd, 0);
    const discountPct =
      equippedCount >= 4 ? 10 : equippedCount === 3 ? 8 : equippedCount === 2 ? 5 : 0;
    const discountVnd = Math.round((subtotalVnd * discountPct) / 100);
    const totalVnd = Math.max(0, subtotalVnd - discountVnd);
    const totalWatts = equipped.reduce((sum, e) => sum + e.watts, 0);
    const totalLumens = equipped.reduce((sum, e) => sum + e.lumens, 0);
    const electricalLoadPct = Math.min(100, Math.round((totalWatts / 260) * 100));
    const incompatibleCount = equipped.filter((e) => !e.compatible).length;

    return {
      equipped,
      equippedCount,
      subtotalVnd,
      discountPct,
      discountVnd,
      totalVnd,
      totalWatts,
      totalLumens,
      electricalLoadPct,
      incompatibleCount,
      freeInstallation: equippedCount >= 3,
    };
  }, [products, slots, vehicleMake]);

  function handleSelectPart(slotKey: BuildSlotKey, product: AutoPartProduct) {
    setSlots((prev) => ({
      ...prev,
      [slotKey]: {
        productId: product.id,
        selectedKelvin: product.specs.kelvin?.[0],
      },
    }));
  }

  function handleSelectKelvin(slotKey: BuildSlotKey, kelvin: string) {
    setSlots((prev) => {
      const cur = prev[slotKey];
      if (!cur) return prev;
      return {
        ...prev,
        [slotKey]: { ...cur, selectedKelvin: kelvin },
      };
    });
  }

  function handleClearSlot(slotKey: BuildSlotKey) {
    setSlots((prev) => {
      const next = { ...prev };
      delete next[slotKey];
      return next;
    });
  }

  function handleAutoBuild(style: DrivingProfile) {
    setDrivingStyle(style);
    if (style === "mountain_rain") {
      setSlots({
        headlight: { productId: "akari-biled-yami-v9", selectedKelvin: "4300K" },
        fog: { productId: "kuro-fog-kitsune-f30", selectedKelvin: "3000K" },
        rear: { productId: "piaa-horn-kabuki" },
      });
      showToast("Đã phối bộ Đèo Sương Mù 3000K + 4300K + Còi PIAA (-8%)!");
      return;
    }
    if (style === "highway") {
      setSlots({
        headlight: { productId: "akari-biled-yami-v9", selectedKelvin: "6000K" },
        fog: { productId: "kuro-fog-kitsune-f30", selectedKelvin: "4300K" },
        rear: { productId: "piaa-horn-kabuki" },
      });
      showToast("Đã phối bộ Cao Tốc Đêm Laser 6000K + Bi-Gầm 4300K (-8%)!");
      return;
    }
    if (style === "showcar") {
      setSlots({
        headlight: { productId: "akari-biled-yami-v9", selectedKelvin: "6000K" },
        fog: { productId: "kuro-fog-kitsune-f30", selectedKelvin: "3000K" },
        rear: { productId: "yokocho-tail-oni-seq", selectedKelvin: "Crimson 630nm" },
        night_jdm: { productId: "yokocho-underbody-amber", selectedKelvin: "Crimson Red" },
      });
      showToast("Đã kích hoạt Full 4 Khe Tokyo Showcar (-10% + Miễn công lắp)!");
      return;
    }
    // city default
    setSlots({
      headlight: { productId: "yokocho-miniz-h4", selectedKelvin: "5500K" },
      fog: { productId: "kuro-fog-kitsune-f30", selectedKelvin: "4300K" },
    });
    showToast("Đã phối bộ Phố Mưa Gọn Nhẹ không cắt chóa (-5%)!");
  }

  function handleLoadCommunityBuild(saved: SavedBuildRecord) {
    setVehicleMake(saved.vehicleMake);
    setVehicleModel(saved.vehicleModel);
    setVehicleYear(saved.vehicleYear);
    setDrivingStyle((saved.drivingStyle as DrivingProfile) || "city");
    setBuildTitle(saved.title);
    setSlots({ ...saved.slots });
    setSharedResult(saved);
    showToast(`Đã nạp cấu hình ${saved.shareCode} (${saved.vehicleMake} ${saved.vehicleModel})!`);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function handleAddWholeBuildToCart() {
    if (evaluation.equipped.length === 0) {
      showToast("Hãy chọn ít nhất 1 phụ tùng vào khe lắp đặt trước!");
      return;
    }
    addProductsToStoredCart(
      evaluation.equipped.map((e) => ({
        product: e.product,
        quantity: 1,
        selectedKelvin: e.selectedKelvin,
      })),
    );
    setCartOpen(true);
    showToast(`Đã thêm ${evaluation.equipped.length} phụ tùng từ cấu hình vào Giỏ hàng!`);
  }

  async function handleSaveAndShare() {
    if (evaluation.equippedCount === 0) {
      showToast("Hãy chọn ít nhất 1 phụ tùng để lưu & chia sẻ!");
      return;
    }
    setSharing(true);
    const res = await shareNightBuild({
      title: buildTitle.trim() || undefined,
      vehicleMake,
      vehicleModel: vehicleModel.trim() || "Custom",
      vehicleYear: vehicleYear.trim() || "2024",
      drivingStyle,
      slots,
    });
    setSharing(false);
    if (!res.ok || !res.item) {
      showToast(res.error ?? "Lưu cấu hình thất bại.");
      return;
    }
    setSharedResult(res.item);
    setCommunityBuilds((prev) => [
      res.item!,
      ...prev.filter((b) => b.shareCode !== res.item!.shareCode),
    ]);
    const shareUrl = `${window.location.origin}/build-xe?code=${res.item.shareCode}`;
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2600);
    }
    showToast(`Đã lưu mã ${res.item.shareCode} & sao chép link chia sẻ!`);
  }

  const headColor = kelvinToBeamColor(slots.headlight?.selectedKelvin ?? "6000K");
  const fogColor = kelvinToBeamColor(slots.fog?.selectedKelvin ?? "3000K");
  const hasHeadlight = Boolean(slots.headlight);
  const hasFog = Boolean(slots.fog);
  const hasRear = Boolean(slots.rear);
  const hasNightJdm = Boolean(slots.night_jdm);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="kumiko-grid min-h-screen pb-20">
      {/* Top Configurator Bar */}
      <header className="sticky top-0 z-40 border-b border-white/[0.1] bg-[#070306]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="chamfer-sm inline-flex items-center gap-1.5 border border-white/[0.12] bg-[#12141c] px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:border-red-500"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-amber-300" />
              <span>Storefront</span>
            </Link>
            <div>
              <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-[#ff4d5e] uppercase">
                <span className="font-jp">夜間カスタム構成</span> {"//"} AKARI NIGHT BUILDER
              </p>
              <h1 className="font-display text-base font-bold text-white sm:text-lg">
                Bộ Phối Cấu Hình Xe Đêm Tương Tác
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 text-xs">
            <button
              type="button"
              onClick={() => {
                setSlots({});
                setSharedResult(null);
                showToast("Đã làm trống cả 4 khe lắp đặt.");
              }}
              className="chamfer-sm inline-flex cursor-pointer items-center gap-1 border border-zinc-700 bg-[#12141c] px-3 py-1.5 font-semibold text-zinc-300 hover:border-red-500 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Đặt Lại</span>
            </button>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="chamfer-sm inline-flex cursor-pointer items-center gap-2 border border-red-500/75 bg-gradient-to-b from-red-950/90 to-[#14060a] px-3.5 py-1.5 font-semibold text-white"
            >
              <ShoppingBag className="h-4 w-4 text-[#ff4d5e]" />
              <span>Giỏ Hàng</span>
              <span className="inline-flex h-5 min-w-5 items-center justify-center bg-[#e11d2e] px-1.5 font-mono text-xs font-bold">
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {toast && (
        <div className="fixed right-5 bottom-5 z-50 border border-amber-400/80 bg-[#16080b]/95 px-4 py-2.5 font-mono text-xs font-bold text-amber-200 shadow-[0_0_24px_rgba(245,158,11,0.35)]">
          {toast}
        </div>
      )}

      <main className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        {/* Shared Build Banner */}
        {initialSharedBuild && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border border-amber-500/70 bg-amber-950/35 px-4 py-2.5 text-xs text-amber-200">
            <span className="inline-flex items-center gap-2">
              <Link2 className="h-4 w-4 text-amber-300" />
              <span>
                Đang xem cấu hình chia sẻ{" "}
                <strong className="font-mono text-white">{initialSharedBuild.shareCode}</strong> —{" "}
                {initialSharedBuild.title} ({initialSharedBuild.viewCount} lượt xem)
              </span>
            </span>
            <span className="font-mono text-[11px] text-emerald-300">
              Bạn có thể tùy biến thêm hoặc đặt thẳng bộ này
            </span>
          </div>
        )}

        {/* Top Optical Lab Blueprint Stage + Telemetry */}
        <section className="yokocho-panel chamfer-md relative overflow-hidden border border-white/[0.12] bg-[#060205] p-5 sm:p-6">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
            {/* Interactive Top-Down JDM Car Optical Blueprint (7 cols) */}
            <div className="relative overflow-hidden border border-white/[0.1] bg-[radial-gradient(ellipse_at_center,#17070c_0%,#050204_75%)] p-4 lg:col-span-7">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-zinc-400">
                <span className="inline-flex items-center gap-1.5 text-amber-300">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#ff2e43]" />
                  OPTICAL BAY BLUEPRINT // {vehicleMake.toUpperCase()} {vehicleModel.toUpperCase()} {vehicleYear}
                </span>
                <span>Bấm khe trên xe để đổi phụ tùng</span>
              </div>

              <svg
                viewBox="0 0 680 260"
                className="h-auto w-full"
                role="img"
                aria-label="Sơ đồ ánh sáng 4 khe lắp đặt trên xe ô tô"
              >
                <defs>
                  <linearGradient id="headBeamGrad" x1="0%" y1="50%" x2="100%" y2="50%">
                    <stop offset="0%" stopColor={headColor} stopOpacity="0.82" />
                    <stop offset="55%" stopColor={headColor} stopOpacity="0.28" />
                    <stop offset="100%" stopColor={headColor} stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="fogBeamGrad" x1="0%" y1="50%" x2="100%" y2="50%">
                    <stop offset="0%" stopColor={fogColor} stopOpacity="0.72" />
                    <stop offset="65%" stopColor={fogColor} stopOpacity="0.22" />
                    <stop offset="100%" stopColor={fogColor} stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="tailGlowGrad" x1="100%" y1="50%" x2="0%" y2="50%">
                    <stop offset="0%" stopColor="#ff2e43" stopOpacity="0.85" />
                    <stop offset="100%" stopColor="#ff2e43" stopOpacity="0" />
                  </linearGradient>
                  <radialGradient id="underglowGrad" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#ff2e43" stopOpacity="0.48" />
                    <stop offset="70%" stopColor="#e11d2e" stopOpacity="0.16" />
                    <stop offset="100%" stopColor="#e11d2e" stopOpacity="0" />
                  </radialGradient>
                </defs>

                {/* Grid Lines */}
                <g stroke="#3f1420" strokeOpacity="0.35" strokeWidth="1">
                  <line x1="0" y1="130" x2="680" y2="130" strokeDasharray="4 6" />
                  <line x1="170" y1="10" x2="170" y2="250" strokeDasharray="3 7" />
                  <line x1="340" y1="10" x2="340" y2="250" strokeDasharray="3 7" />
                  <line x1="510" y1="10" x2="510" y2="250" strokeDasharray="3 7" />
                </g>

                {/* Slot 4: Night JDM Underglow Aura */}
                {hasNightJdm && (
                  <ellipse
                    cx="310"
                    cy="130"
                    rx="178"
                    ry="86"
                    fill="url(#underglowGrad)"
                  />
                )}

                {/* Slot 1: Headlight Twin Beams projecting right */}
                {hasHeadlight && (
                  <g>
                    <polygon points="445,84 675,26 675,112 445,102" fill="url(#headBeamGrad)" />
                    <polygon points="445,158 675,148 675,234 445,176" fill="url(#headBeamGrad)" />
                  </g>
                )}

                {/* Slot 2: Wide Fog Light Beams */}
                {hasFog && (
                  <g>
                    <polygon points="452,96 635,62 635,126 452,110" fill="url(#fogBeamGrad)" />
                    <polygon points="452,150 635,134 635,198 452,164" fill="url(#fogBeamGrad)" />
                  </g>
                )}

                {/* Slot 3: Rear Smoked OLED Sequential Tail Glow */}
                {hasRear && (
                  <polygon points="172,82 40,56 40,204 172,178" fill="url(#tailGlowGrad)" />
                )}

                {/* Sleek JDM Coupe Chassis Top-Down Silhouette */}
                <g>
                  {/* Wheels */}
                  <rect x="202" y="62" width="46" height="12" rx="4" fill="#181216" stroke={hasRear ? "#ff4d5e" : "#52525b"} strokeWidth="1.4" />
                  <rect x="202" y="186" width="46" height="12" rx="4" fill="#181216" stroke={hasRear ? "#ff4d5e" : "#52525b"} strokeWidth="1.4" />
                  <rect x="372" y="62" width="46" height="12" rx="4" fill="#181216" stroke={hasRear ? "#ff4d5e" : "#52525b"} strokeWidth="1.4" />
                  <rect x="372" y="186" width="46" height="12" rx="4" fill="#181216" stroke={hasRear ? "#ff4d5e" : "#52525b"} strokeWidth="1.4" />

                  {/* Main Body */}
                  <path
                    d="M 186 78 C 210 68, 412 68, 444 82 C 456 92, 460 112, 460 130 C 460 148, 456 168, 444 178 C 412 192, 210 192, 186 182 C 172 170, 168 150, 168 130 C 168 110, 172 90, 186 78 Z"
                    fill="#0d060a"
                    stroke={hasNightJdm ? "#ff2e43" : "#7f1d1d"}
                    strokeWidth="2"
                  />

                  {/* Cabin & Windshields */}
                  <path
                    d="M 228 92 C 258 86, 355 86, 386 96 L 372 164 C 355 174, 258 174, 228 168 Z"
                    fill="#160a10"
                    stroke="#52212d"
                    strokeWidth="1.4"
                  />
                  <path
                    d="M 346 93 L 385 98 L 385 162 L 346 167 Z"
                    fill="#1f1119"
                    stroke="#7f1d1d"
                    strokeOpacity="0.6"
                  />
                  <path
                    d="M 228 96 L 260 93 L 260 167 L 228 164 Z"
                    fill="#1a0d14"
                    stroke="#7f1d1d"
                    strokeOpacity="0.5"
                  />

                  {/* Headlight LED emitters */}
                  <rect
                    x="442"
                    y="84"
                    width="12"
                    height="18"
                    rx="3"
                    fill={hasHeadlight ? headColor : "#27272a"}
                  />
                  <rect
                    x="442"
                    y="158"
                    width="12"
                    height="18"
                    rx="3"
                    fill={hasHeadlight ? headColor : "#27272a"}
                  />

                  {/* Fog Light emitters */}
                  <circle
                    cx="454"
                    cy="108"
                    r="5"
                    fill={hasFog ? fogColor : "#27272a"}
                  />
                  <circle
                    cx="454"
                    cy="152"
                    r="5"
                    fill={hasFog ? fogColor : "#27272a"}
                  />

                  {/* Rear Tail Light bar */}
                  <rect
                    x="169"
                    y="84"
                    width="6"
                    height="92"
                    rx="3"
                    fill={hasRear ? "#ff2e43" : "#3f1420"}
                  />
                </g>

                {/* Interactive Hotspots */}
                <g
                  className="cursor-pointer"
                  onClick={() => setActiveSlot("headlight")}
                >
                  <circle cx="482" cy="54" r="14" fill={activeSlot === "headlight" ? "#e11d2e" : "#18080e"} stroke={hasHeadlight ? headColor : "#71717a"} strokeWidth="2" />
                  <text x="482" y="58" textAnchor="middle" fill="#fff" fontSize="10" fontFamily="monospace" fontWeight="bold">01</text>
                </g>
                <g
                  className="cursor-pointer"
                  onClick={() => setActiveSlot("fog")}
                >
                  <circle cx="482" cy="206" r="14" fill={activeSlot === "fog" ? "#e11d2e" : "#18080e"} stroke={hasFog ? fogColor : "#71717a"} strokeWidth="2" />
                  <text x="482" y="210" textAnchor="middle" fill="#fff" fontSize="10" fontFamily="monospace" fontWeight="bold">02</text>
                </g>
                <g
                  className="cursor-pointer"
                  onClick={() => setActiveSlot("rear")}
                >
                  <circle cx="136" cy="130" r="14" fill={activeSlot === "rear" ? "#e11d2e" : "#18080e"} stroke={hasRear ? "#ff2e43" : "#71717a"} strokeWidth="2" />
                  <text x="136" y="134" textAnchor="middle" fill="#fff" fontSize="10" fontFamily="monospace" fontWeight="bold">03</text>
                </g>
                <g
                  className="cursor-pointer"
                  onClick={() => setActiveSlot("night_jdm")}
                >
                  <circle cx="310" cy="218" r="14" fill={activeSlot === "night_jdm" ? "#e11d2e" : "#18080e"} stroke={hasNightJdm ? "#ff2e43" : "#71717a"} strokeWidth="2" />
                  <text x="310" y="222" textAnchor="middle" fill="#fff" fontSize="10" fontFamily="monospace" fontWeight="bold">04</text>
                </g>
              </svg>

              {/* Quick Legend */}
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] pt-2.5 font-mono text-[10px] text-zinc-400">
                <span>01 Pha Bi-LED: {hasHeadlight ? slots.headlight?.selectedKelvin ?? "ON" : "Trống"}</span>
                <span>02 Bi-Gầm: {hasFog ? slots.fog?.selectedKelvin ?? "ON" : "Trống"}</span>
                <span>03 Hậu/Còi: {hasRear ? "Đã chọn" : "Trống"}</span>
                <span>04 Đèn Gầm JDM: {hasNightJdm ? "ON" : "Trống"}</span>
              </div>
            </div>

            {/* Right: Vehicle Selector & Live Telemetry HUD (5 cols) */}
            <div className="space-y-4 lg:col-span-5">
              {/* Telemetry Meters */}
              <div className="grid grid-cols-2 gap-3">
                <div className="border border-white/[0.1] bg-[#0d0509] p-3">
                  <div className="flex items-center justify-between font-mono text-[10px] text-zinc-400">
                    <span>QUANG THÔNG</span>
                    <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                  </div>
                  <p className="mt-1 font-mono text-xl font-bold text-amber-300">
                    {new Intl.NumberFormat("vi-VN").format(evaluation.totalLumens)}{" "}
                    <span className="text-xs font-normal text-zinc-400">lm</span>
                  </p>
                </div>

                <div className="border border-white/[0.1] bg-[#0d0509] p-3">
                  <div className="flex items-center justify-between font-mono text-[10px] text-zinc-400">
                    <span>TẢI ĐIỆN 12V</span>
                    <Zap className="h-3.5 w-3.5 text-[#ff4d5e]" />
                  </div>
                  <p className="mt-1 font-mono text-xl font-bold text-white">
                    {evaluation.totalWatts}W{" "}
                    <span className="text-xs font-normal text-emerald-300">
                      ({evaluation.electricalLoadPct}%)
                    </span>
                  </p>
                </div>
              </div>

              {/* Combo Tier Progress Bar */}
              <div className="border border-amber-700/45 bg-[#11060a] p-3.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-bold text-amber-200">
                    <Flame className="h-3.5 w-3.5 text-[#ff4d5e]" />
                    <span>
                      Ưu đãi Combo: <strong className="font-mono text-white">-{evaluation.discountPct}%</strong>
                    </span>
                  </span>
                  <span className="font-mono text-[10px] text-zinc-400">
                    {evaluation.equippedCount}/4 khe đã chọn
                  </span>
                </div>
                <div className="mt-2 grid grid-cols-4 gap-1.5 font-mono text-[10px]">
                  {[
                    { n: 1, label: "1 món · 0%" },
                    { n: 2, label: "2 món · -5%" },
                    { n: 3, label: "3 món · -8%" },
                    { n: 4, label: "4 món · -10%" },
                  ].map((tier) => (
                    <div
                      key={tier.n}
                      className={`border px-1.5 py-1 text-center transition ${
                        evaluation.equippedCount >= tier.n
                          ? "border-amber-400/80 bg-amber-950/50 font-bold text-amber-200"
                          : "border-zinc-800 bg-black/50 text-zinc-500"
                      }`}
                    >
                      {tier.label}
                    </div>
                  ))}
                </div>
              </div>

              {/* Vehicle Form */}
              <div className="space-y-2.5 border border-white/[0.09] bg-[#0d0509] p-3.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-wider text-[#ff4d5e] uppercase">
                    <CarFront className="h-3.5 w-3.5" />
                    Chọn Xe Của Bạn
                  </span>
                  {matchedFitment && (
                    <span className="font-mono text-[10px] text-emerald-300">
                      Chân: {matchedFitment.recommendedSockets.slice(0, 2).join(" / ")}
                    </span>
                  )}
                </div>

                {customer && customer.garageVehicles.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {customer.garageVehicles.map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => {
                          setVehicleMake(v.make);
                          setVehicleModel(v.model);
                          setVehicleYear(v.year);
                        }}
                        className="cursor-pointer border border-emerald-700/70 bg-emerald-950/35 px-2 py-0.5 font-mono text-[10px] text-emerald-200 hover:border-amber-400"
                      >
                        Gara: {v.make} {v.model} {v.year}
                      </button>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-3 gap-2">
                  <select
                    value={vehicleMake}
                    onChange={(e) => setVehicleMake(e.target.value)}
                    aria-label="Chọn hãng xe"
                    className="border border-white/[0.12] bg-[#050204] px-2.5 py-2 text-white focus:border-red-500 focus:outline-none"
                  >
                    {fitments.map((f) => (
                      <option key={f.make} value={f.make}>
                        {f.make}
                      </option>
                    ))}
                  </select>
                  <input
                    value={vehicleModel}
                    onChange={(e) => setVehicleModel(e.target.value)}
                    placeholder="Dòng xe"
                    className="border border-white/[0.12] bg-[#050204] px-2.5 py-2 text-white placeholder:text-zinc-500 focus:border-red-500 focus:outline-none"
                  />
                  <input
                    value={vehicleYear}
                    onChange={(e) => setVehicleYear(e.target.value)}
                    placeholder="Đời xe"
                    className="border border-white/[0.12] bg-[#050204] px-2.5 py-2 font-mono text-white focus:border-red-500 focus:outline-none"
                  />
                </div>

                {/* 1-Tap Driving Style Auto-Build */}
                <div className="pt-1">
                  <p className="mb-1.5 font-mono text-[10px] text-zinc-400 uppercase">
                    Tự phối nhanh 1 chạm theo gu chạy đêm:
                  </p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {DRIVING_STYLES.map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => handleAutoBuild(st.id)}
                        className={`chamfer-sm cursor-pointer border px-2.5 py-1.5 text-left transition ${
                          drivingStyle === st.id
                            ? "border-amber-400 bg-amber-950/45 text-white"
                            : "border-white/[0.1] bg-[#0b0e16] text-zinc-300 hover:border-red-500"
                        }`}
                      >
                        <span className="block text-[11px] font-bold">{st.label}</span>
                        <span className="block text-[10px] text-zinc-400">{st.hint}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Main Workspace: 4 Slots (Left) + Sticky Build Summary (Right) */}
        <section className="mt-8 grid gap-6 lg:grid-cols-12">
          {/* Left: 4 Interactive Upgrade Slots */}
          <div className="space-y-5 lg:col-span-7">
            {/* Slot Tabs */}
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {SLOT_DEFINITIONS.map((def) => {
                const isEquipped = Boolean(slots[def.key]);
                const isActive = activeSlot === def.key;
                return (
                  <button
                    key={def.key}
                    type="button"
                    onClick={() => setActiveSlot(def.key)}
                    className={`chamfer-sm cursor-pointer border p-3 text-left transition ${
                      isActive
                        ? "border-red-400 bg-gradient-to-b from-red-950/85 to-[#14070b] text-white shadow-[0_0_20px_rgba(225,29,46,0.35)]"
                        : "border-white/[0.1] bg-[#0d0509] text-zinc-300 hover:border-red-500"
                    }`}
                  >
                    <div className="flex items-center justify-between font-mono text-[10px]">
                      <span className="font-bold text-amber-300">KHE {def.code}</span>
                      {isEquipped ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <span className="text-zinc-500">Trống</span>
                      )}
                    </div>
                    <p className="mt-1 line-clamp-1 text-xs font-bold text-white">
                      {def.label.split("(")[0].trim()}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Active Slot Part Picker */}
            {SLOT_DEFINITIONS.filter((d) => d.key === activeSlot).map((def) => {
              const slotSelection = slots[def.key];
              const eligibleParts = products
                .filter((p) => def.categories.includes(p.category))
                .sort((a, b) => {
                  const aFit = a.compatibleVehicles.includes(vehicleMake) ? 1 : 0;
                  const bFit = b.compatibleVehicles.includes(vehicleMake) ? 1 : 0;
                  return bFit - aFit;
                });

              return (
                <div
                  key={def.key}
                  className="yokocho-panel chamfer-md border border-white/[0.1] p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2 border-b border-white/[0.09] pb-4">
                    <div>
                      <p className="font-mono text-[11px] font-bold text-[#ff4d5e] uppercase">
                        KHE {def.code} · <span className="font-jp">{def.jpLabel}</span>
                      </p>
                      <h2 className="font-display mt-0.5 text-lg font-bold text-white">
                        {def.label}
                      </h2>
                      <p className="mt-0.5 text-xs text-zinc-400">{def.description}</p>
                    </div>
                    {slotSelection && (
                      <button
                        type="button"
                        onClick={() => handleClearSlot(def.key)}
                        className="inline-flex cursor-pointer items-center gap-1 border border-zinc-700 bg-black/60 px-2.5 py-1 font-mono text-[10px] text-zinc-300 hover:border-red-500 hover:text-white"
                      >
                        <X className="h-3 w-3" />
                        <span>Bỏ chọn khe này</span>
                      </button>
                    )}
                  </div>

                  <div className="mt-4 space-y-3">
                    {eligibleParts.map((part) => {
                      const isPicked = slotSelection?.productId === part.id;
                      const isCompatible = part.compatibleVehicles.some(
                        (v) => v.toLowerCase() === vehicleMake.toLowerCase(),
                      );
                      return (
                        <div
                          key={part.id}
                          className={`flex flex-col gap-4 border p-4 transition sm:flex-row sm:items-center ${
                            isPicked
                              ? "border-red-400 bg-gradient-to-r from-red-950/45 to-[#12060a] shadow-[0_0_24px_rgba(225,29,46,0.28)]"
                              : "border-white/[0.09] bg-[#0a0407] hover:border-red-600/70"
                          }`}
                        >
                          <div className="relative h-24 w-full shrink-0 overflow-hidden border border-white/[0.1] bg-black sm:w-32">
                            <Image
                              src={part.image}
                              alt={part.nameVi}
                              fill
                              sizes="128px"
                              unoptimized={!part.image.startsWith("/")}
                              className="photo-razor object-cover"
                            />
                          </div>

                          <div className="min-w-0 flex-1 space-y-1.5 text-xs">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`border px-2 py-0.5 font-mono text-[10px] font-bold ${
                                  isCompatible
                                    ? "border-emerald-600/70 bg-emerald-950/60 text-emerald-300"
                                    : "border-amber-600/70 bg-amber-950/50 text-amber-300"
                                }`}
                              >
                                {isCompatible
                                  ? `KHỚP ZIN ${vehicleMake.toUpperCase()}`
                                  : `CẦN PAT CNC CHO ${vehicleMake.toUpperCase()}`}
                              </span>
                              <span className="font-mono text-[10px] text-zinc-400">
                                {part.specs.wattage ?? part.specs.voltage}
                              </span>
                              {part.specs.lumens && (
                                <span className="font-mono text-[10px] text-amber-300">
                                  {part.specs.lumens}
                                </span>
                              )}
                            </div>

                            <h3 className="font-display text-sm font-bold text-white">
                              {part.nameVi}
                            </h3>
                            <p className="line-clamp-2 text-[11px] text-zinc-400">
                              {part.summaryVi}
                            </p>

                            {/* Kelvin picker when equipped */}
                            {isPicked && part.specs.kelvin && part.specs.kelvin.length > 0 && (
                              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                                <span className="font-mono text-[10px] text-zinc-400">
                                  Nhiệt màu:
                                </span>
                                {part.specs.kelvin.map((k) => (
                                  <button
                                    key={k}
                                    type="button"
                                    onClick={() => handleSelectKelvin(def.key, k)}
                                    className={`cursor-pointer border px-2 py-0.5 font-mono text-[10px] font-bold transition ${
                                      (slotSelection.selectedKelvin ?? part.specs.kelvin?.[0]) === k
                                        ? "border-amber-400 bg-amber-500/20 text-amber-200"
                                        : "border-white/[0.1] bg-black/60 text-zinc-300 hover:border-amber-400"
                                    }`}
                                  >
                                    {k}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>

                          <div className="flex shrink-0 flex-row items-center justify-between gap-3 sm:flex-col sm:items-end">
                            <div className="text-right">
                              <p className="font-mono text-base font-bold text-[#ff4d5e]">
                                {formatVnd(part.priceVnd)}
                              </p>
                              <p className="font-mono text-[10px] text-emerald-300">
                                BH {part.specs.warrantyMonths} tháng
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                isPicked
                                  ? handleClearSlot(def.key)
                                  : handleSelectPart(def.key, part)
                              }
                              className={`chamfer-sm cursor-pointer px-4 py-2 text-xs font-bold transition ${
                                isPicked
                                  ? "border border-emerald-500/80 bg-emerald-950/60 text-emerald-200"
                                  : "bg-gradient-to-r from-[#c81628] to-[#ff2e43] text-white hover:brightness-115"
                              }`}
                            >
                              {isPicked ? "✓ Đang Gắn" : "Gắn Vào Xe"}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right: Sticky Build Summary, Pricing & Share Actions */}
          <aside className="lg:col-span-5">
            <div className="yokocho-panel chamfer-md sticky top-20 space-y-4 border border-white/[0.12] p-5 text-xs">
              <div className="flex items-center justify-between border-b border-white/[0.09] pb-3">
                <div>
                  <p className="font-mono text-[10px] font-bold tracking-widest text-[#ff4d5e] uppercase">
                    BUILD MANIFEST // Bảng Tổng Hợp Cấu Hình
                  </p>
                  <p className="font-display mt-0.5 text-base font-bold text-white">
                    {vehicleMake} {vehicleModel} {vehicleYear}
                  </p>
                </div>
                <span
                  className={`inline-flex items-center gap-1 border px-2 py-0.5 font-mono text-[10px] font-bold ${
                    evaluation.incompatibleCount === 0
                      ? "border-emerald-600/70 bg-emerald-950/60 text-emerald-300"
                      : "border-amber-600/70 bg-amber-950/50 text-amber-300"
                  }`}
                >
                  {evaluation.incompatibleCount === 0 ? (
                    <>
                      <ShieldCheck className="h-3 w-3" /> KHỚP ZIN 100%
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="h-3 w-3" /> CẦN PAT CNC
                    </>
                  )}
                </span>
              </div>

              {/* Custom Build Name */}
              <input
                value={buildTitle}
                onChange={(e) => setBuildTitle(e.target.value)}
                placeholder="Đặt tên cho bản độ của bạn (VD: Civic Phố Đêm 6000K)..."
                className="w-full border border-white/[0.1] bg-[#0b0e16] px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none"
              />

              {/* Equipped Slots Breakdown */}
              {evaluation.equipped.length === 0 ? (
                <div className="border border-dashed border-white/[0.12] bg-[#0b0e16] p-6 text-center text-zinc-400">
                  Chưa có phụ tùng nào. Bấm <strong>Gắn Vào Xe</strong> hoặc chọn 1 gu chạy đêm ở trên!
                </div>
              ) : (
                <div className="space-y-2">
                  {evaluation.equipped.map((item) => (
                    <div
                      key={item.slot}
                      className="flex items-center justify-between gap-2 border border-white/[0.09] bg-[#0b0e16] px-3 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-white">{item.product.nameVi}</p>
                        <p className="font-mono text-[10px] text-amber-300">
                          {item.selectedKelvin ?? "Chuẩn OEM"} • {item.watts}W
                          {item.lumens > 0 ? ` • ${item.lumens} lm` : ""}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="font-mono font-bold text-[#ff4d5e]">
                          {formatVnd(item.product.priceVnd)}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleClearSlot(item.slot)}
                          aria-label={`Gỡ ${item.product.nameVi}`}
                          className="cursor-pointer text-zinc-500 hover:text-red-400"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Electrical & Installation Perks */}
              <div className="space-y-1.5 border border-white/[0.09] bg-[#100509] p-3 font-mono text-[11px]">
                <div className="flex items-center justify-between text-zinc-300">
                  <span className="inline-flex items-center gap-1.5">
                    <Gauge className="h-3.5 w-3.5 text-amber-300" />
                    Tải điện dự kiến
                  </span>
                  <span className="text-emerald-300">
                    {evaluation.totalWatts}W / 260W (An toàn)
                  </span>
                </div>
                {evaluation.freeInstallation && (
                  <p className="text-emerald-300">
                    ✓ Đạt Combo 3+ món: Miễn công lắp &amp; canh mặt cắt Laser 25m!
                  </p>
                )}
              </div>

              {/* Totals */}
              <div className="space-y-1.5 border-t border-white/[0.09] pt-3">
                <div className="flex justify-between text-zinc-300">
                  <span>Tạm tính ({evaluation.equippedCount} món)</span>
                  <span className="font-mono">{formatVnd(evaluation.subtotalVnd)}</span>
                </div>
                {evaluation.discountPct > 0 && (
                  <div className="flex justify-between text-emerald-300">
                    <span>Ưu đãi Combo (-{evaluation.discountPct}%)</span>
                    <span className="font-mono font-bold">
                      -{formatVnd(evaluation.discountVnd)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between border-t border-white/[0.09] pt-2 text-base font-bold text-white">
                  <span>Tổng ước tính</span>
                  <span className="font-mono text-[#ff4d5e]">
                    {formatVnd(evaluation.totalVnd)}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={handleAddWholeBuildToCart}
                  className="chamfer-sm inline-flex w-full cursor-pointer items-center justify-center gap-2 bg-gradient-to-r from-[#b91c1c] to-[#ff2e43] py-3 text-xs font-bold tracking-wide text-white uppercase shadow-[0_0_24px_rgba(225,29,46,0.5)] transition hover:brightness-115"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>Thêm Toàn Bộ Cấu Hình Vào Giỏ</span>
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={sharing}
                    onClick={handleSaveAndShare}
                    className="chamfer-sm inline-flex cursor-pointer items-center justify-center gap-1.5 border border-amber-500/75 bg-amber-950/35 py-2.5 text-xs font-bold text-amber-200 transition hover:bg-amber-950/60 disabled:opacity-50"
                  >
                    {copiedLink ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-300" />
                        <span>Đã Copy Link!</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="h-3.5 w-3.5" />
                        <span>{sharing ? "Đang lưu..." : "Lưu & Chia Sẻ"}</span>
                      </>
                    )}
                  </button>

                  <Link
                    href="/#booking"
                    className="chamfer-sm inline-flex items-center justify-center gap-1.5 border border-emerald-600/70 bg-emerald-950/35 py-2.5 text-xs font-bold text-emerald-200 transition hover:bg-emerald-900/50"
                  >
                    <Wrench className="h-3.5 w-3.5" />
                    <span>Đặt Lịch Lắp</span>
                  </Link>
                </div>

                {sharedResult && (
                  <div className="flex items-center justify-between gap-2 border border-emerald-700/60 bg-emerald-950/35 px-3 py-2 font-mono text-[11px] text-emerald-200">
                    <span className="truncate">
                      Mã chia sẻ: <strong>{sharedResult.shareCode}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const url = `${window.location.origin}/build-xe?code=${sharedResult.shareCode}`;
                        void navigator.clipboard?.writeText(url);
                        setCopiedLink(true);
                        window.setTimeout(() => setCopiedLink(false), 2000);
                      }}
                      className="inline-flex shrink-0 cursor-pointer items-center gap-1 text-amber-300 underline"
                    >
                      <Copy className="h-3 w-3" /> Copy
                    </button>
                  </div>
                )}
              </div>
            </div>
          </aside>
        </section>

        {/* Community Shared Builds Showcase */}
        <section className="mt-14 border-t border-white/[0.09] pt-10">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-mono text-[11px] font-bold tracking-[0.2em] text-[#ff4d5e] uppercase">
                COMMUNITY GARAGE // Cấu Hình Cộng Đồng Đã Lưu
              </p>
              <h2 className="font-display mt-1 text-xl font-bold text-white sm:text-2xl">
                Tham Khảo &amp; Nạp Nhanh Bản Độ Từ Chủ Xe Khác
              </h2>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {communityBuilds.slice(0, 6).map((b) => (
              <div
                key={b.shareCode}
                className="yokocho-panel chamfer-sm flex flex-col justify-between gap-4 border border-white/[0.1] p-4 text-xs"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between font-mono text-[10px]">
                    <span className="border border-amber-500/60 bg-amber-950/40 px-2 py-0.5 font-bold text-amber-300">
                      {b.shareCode}
                    </span>
                    <span className="inline-flex items-center gap-1 text-zinc-400">
                      <Eye className="h-3 w-3" /> {b.viewCount}
                    </span>
                  </div>
                  <h3 className="font-display text-sm font-bold text-white">{b.title}</h3>
                  <p className="text-zinc-400">
                    {b.vehicleMake} {b.vehicleModel} {b.vehicleYear} • {b.totalWatts}W •{" "}
                    {new Intl.NumberFormat("vi-VN").format(b.totalLumens)} lm
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-white/[0.09] pt-3">
                  <div>
                    <p className="font-mono text-sm font-bold text-[#ff4d5e]">
                      {formatVnd(b.totalVnd)}
                    </p>
                    {b.discountPct > 0 && (
                      <p className="font-mono text-[10px] text-emerald-300">
                        Đã giảm -{b.discountPct}%
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleLoadCommunityBuild(b)}
                    className="chamfer-sm cursor-pointer border border-red-700/70 bg-red-950/45 px-3 py-1.5 font-bold text-zinc-100 hover:bg-[#e11d2e] hover:text-white"
                  >
                    Nạp Bản Độ →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <CartDrawer
        open={cartOpen}
        items={cart}
        availableVouchers={vouchers}
        onClose={() => setCartOpen(false)}
        onUpdateQty={updateStoredCartQty}
        onRemove={removeStoredCartItem}
        onClearCart={clearStoredCart}
        onOrderCreated={() => showToast("Đã tạo đơn hàng từ cấu hình xe đêm!")}
      />
    </div>
  );
}
