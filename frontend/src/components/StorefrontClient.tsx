"use client";

import { ArrowUpDown, Heart, SlidersHorizontal } from "lucide-react";
import { useMemo, useState } from "react";
import {
  addProductsToStoredCart,
  clearStoredCart,
  removeStoredCartItem,
  updateStoredCartQty,
  usePersistentCart,
} from "@/lib/cartStorage";
import {
  toggleStoredWishlistItem,
  usePersistentWishlist,
} from "@/lib/wishlistStorage";
import { FALLBACK_REVIEWS, FALLBACK_VOUCHERS } from "@/lib/api";
import type {
  AutoPartProduct,
  OrderRecord,
  PartCategory,
  ProductReviewRecord,
  VehicleBuildCombo,
  VehicleFitment,
  VoucherRecord,
} from "@/types/autoparts";
import { CartDrawer } from "./CartDrawer";
import { CompareModal } from "./CompareModal";
import { CustomerReviewsSection } from "./CustomerReviewsSection";
import { FitmentBar } from "./FitmentBar";
import { FlagshipSpotlight } from "./FlagshipSpotlight";
import { Footer } from "./Footer";
import { GarageBookingSection } from "./GarageBookingSection";
import { HeroAlley } from "./HeroAlley";
import { AkariAiDrawer } from "./AkariAiDrawer";
import { matchesSmartProductQuery } from "@/lib/smartSearch";
import type { RainBeamColorMode } from "./MidnightRainCanvas";
import { Navbar } from "./Navbar";
import { OpticalHeritageMarquee } from "./OpticalHeritageMarquee";
import { OrderLookup } from "./OrderLookup";
import { ProductCard } from "./ProductCard";
import { ProductModal } from "./ProductModal";
import { RainBeamSimulator } from "./RainBeamSimulator";
import { ScrollRevealStage } from "./ScrollRevealStage";
import { VehicleBuildsShowcase } from "./VehicleBuildsShowcase";

interface StorefrontClientProps {
  initialProducts: AutoPartProduct[];
  initialFitments: VehicleFitment[];
  initialCombos: VehicleBuildCombo[];
  initialReviews?: ProductReviewRecord[];
  initialVouchers?: VoucherRecord[];
  initialMake?: string;
  initialLookupCode?: string;
  apiConnected: boolean;
}

const CATEGORIES: Array<{ id: "all" | PartCategory; label: string; jp: string }> = [
  { id: "all", label: "Tất Cả", jp: "全品" },
  { id: "bi-led", label: "Đèn Bi-LED & Bóng", jp: "ヘッドライト" },
  { id: "bi-fog", label: "Bi Gầm Phá Sương", jp: "フォグ" },
  { id: "tail-light", label: "Đèn Hậu Khói", jp: "テール" },
  { id: "chassis-brake", label: "Phanh, Còi & Gầm", jp: "ブレーキ" },
  { id: "jdm-aero", label: "Đồ Chơi Đêm JDM", jp: "夜光" },
];

const KELVIN_FILTERS = [
  { id: "all", label: "Mọi Nhiệt Màu" },
  { id: "3000K", label: "3000K Phá Sương" },
  { id: "4300K", label: "4300K Nắng Ấm" },
  { id: "5500K", label: "5500K Trắng Sạch" },
  { id: "6000K", label: "6000K Trắng Mát" },
  { id: "Crimson", label: "Đỏ Huyết / Khói" },
];

export function StorefrontClient({
  initialProducts,
  initialFitments,
  initialCombos,
  initialReviews = FALLBACK_REVIEWS,
  initialVouchers = FALLBACK_VOUCHERS,
  initialMake = "",
  initialLookupCode,
  apiConnected,
}: StorefrontClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<"all" | PartCategory>("all");
  const [selectedMake, setSelectedMake] = useState(initialMake);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedKelvin, setSelectedKelvin] = useState("all");
  const [priceRange, setPriceRange] = useState<"all" | "under_2m" | "2m_5m" | "over_5m">("all");
  const [stockFilter, setStockFilter] = useState<"all" | "in_stock" | "jdm_preorder">("all");
  const [wishlistOnly, setWishlistOnly] = useState(false);
  const [sortBy, setSortBy] = useState<"default" | "price_asc" | "price_desc">("default");
  const wishlistIds = usePersistentWishlist();
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [activeProduct, setActiveProduct] = useState<AutoPartProduct | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [beamMode, setBeamMode] = useState<RainBeamColorMode>("combo");
  const [lastOrderCode, setLastOrderCode] = useState<string | undefined>(initialLookupCode);
  const [bookingOrderCode, setBookingOrderCode] = useState<string | undefined>(undefined);

  const cart = usePersistentCart();

  const filteredProducts = useMemo(() => {
    const list = initialProducts.filter((part) => {
      if (selectedCategory !== "all" && part.category !== selectedCategory) {
        return false;
      }
      if (selectedMake && !part.compatibleVehicles.includes(selectedMake)) {
        return false;
      }
      if (selectedKelvin !== "all") {
        const joinedKelvin = (part.specs.kelvin ?? []).join(" ").toLowerCase();
        if (!joinedKelvin.includes(selectedKelvin.toLowerCase())) {
          return false;
        }
      }
      if (priceRange === "under_2m" && part.priceVnd >= 2_000_000) {
        return false;
      }
      if (priceRange === "2m_5m" && (part.priceVnd < 2_000_000 || part.priceVnd > 5_000_000)) {
        return false;
      }
      if (priceRange === "over_5m" && part.priceVnd <= 5_000_000) {
        return false;
      }
      if (stockFilter === "in_stock" && part.stockStatus !== "in_stock") {
        return false;
      }
      if (stockFilter === "jdm_preorder" && part.stockStatus !== "jdm_preorder") {
        return false;
      }
      if (wishlistOnly && !wishlistIds.includes(part.id)) {
        return false;
      }
      if (
        searchQuery.trim() &&
        !matchesSmartProductQuery(part, searchQuery, initialFitments)
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === "price_asc") {
      return [...list].sort((a, b) => a.priceVnd - b.priceVnd);
    }
    if (sortBy === "price_desc") {
      return [...list].sort((a, b) => b.priceVnd - a.priceVnd);
    }
    return list;
  }, [
    initialProducts,
    initialFitments,
    selectedCategory,
    selectedMake,
    searchQuery,
    selectedKelvin,
    priceRange,
    stockFilter,
    wishlistOnly,
    wishlistIds,
    sortBy,
  ]);

  const comparedProducts = useMemo(
    () =>
      compareIds
        .map((id) => initialProducts.find((p) => p.id === id))
        .filter((p): p is AutoPartProduct => Boolean(p)),
    [compareIds, initialProducts],
  );

  function addToCart(product: AutoPartProduct, kelvin?: string) {
    addProductsToStoredCart([{ product, selectedKelvin: kelvin }]);
    setCartOpen(true);
  }

  function handleAddCombo(parts: AutoPartProduct[]) {
    addProductsToStoredCart(parts.map((p) => ({ product: p })));
    setCartOpen(true);
  }

  function handleToggleCompare(product: AutoPartProduct) {
    setCompareIds((prev) => {
      if (prev.includes(product.id)) {
        return prev.filter((id) => id !== product.id);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), product.id];
      }
      return [...prev, product.id];
    });
  }

  function handleJumpToLookup(orderCode: string) {
    setLastOrderCode(orderCode);
    if (typeof document !== "undefined") {
      const el = document.getElementById("order-lookup");
      el?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function handleJumpToBooking(orderCode: string) {
    setBookingOrderCode(orderCode);
    if (typeof document !== "undefined") {
      const el = document.getElementById("booking");
      el?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="kumiko-grid min-h-screen">
      <Navbar
        cartCount={cartCount}
        apiConnected={apiConnected}
        onOpenCart={() => setCartOpen(true)}
        onOpenAi={() => setAiOpen(true)}
      />

      <main>
        <HeroAlley />

        <FitmentBar
          fitments={initialFitments}
          selectedMake={selectedMake}
          searchQuery={searchQuery}
          onSelectMake={(make) => setSelectedMake(make)}
          onSearchChange={setSearchQuery}
          onOpenAi={() => setAiOpen(true)}
        />

        <div className="mt-10">
          <OpticalHeritageMarquee />
        </div>

        {initialProducts[0] && (
          <FlagshipSpotlight
            product={initialProducts[0]}
            onSelect={(p) => setActiveProduct(p)}
            onQuickAdd={(p) => addToCart(p)}
          />
        )}

        {/* Product Catalog Section */}
        <section id="catalog" className="relative mx-auto max-w-7xl px-4 pt-14 pb-14 sm:px-6 lg:px-8">
          <ScrollRevealStage variant="rise">
            <div className="flex flex-col justify-between gap-4 border-b border-white/[0.1] pb-5 md:flex-row md:items-end">
              <div className="flex items-baseline gap-3 border-l-[3px] border-[#e11d2e] pl-3.5">
                <h2 className="font-display text-2xl font-bold tracking-[-0.02em] text-white sm:text-3xl">
                  Sản phẩm
                </h2>
                <span className="font-mono text-xs text-amber-300">
                  {filteredProducts.length} mẫu
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map((cat) => {
                  const active = selectedCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`cursor-pointer rounded-md border px-3 py-1.5 text-xs font-semibold transition ${
                        active
                          ? "border-[#e11d2e] bg-[#e11d2e] text-white"
                          : "border-white/10 bg-[#12141c] text-slate-300 hover:border-white/30 hover:text-white"
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </ScrollRevealStage>

          {/* Clean Filter & Sort Strip */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/[0.1] bg-[#12141c] px-4 py-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#f43f5e]" />
                Bộ lọc:
              </span>

              <select
                value={selectedKelvin}
                onChange={(e) => setSelectedKelvin(e.target.value)}
                aria-label="Lọc theo nhiệt màu Kelvin"
                className="cursor-pointer rounded-md border border-white/12 bg-[#0a0b0f] px-2.5 py-1.5 text-xs text-slate-200 focus:border-[#e11d2e] focus:outline-none"
              >
                {KELVIN_FILTERS.map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.label}
                  </option>
                ))}
              </select>

              <select
                value={priceRange}
                onChange={(e) =>
                  setPriceRange(e.target.value as "all" | "under_2m" | "2m_5m" | "over_5m")
                }
                aria-label="Lọc theo khoảng giá"
                className="cursor-pointer rounded-md border border-white/12 bg-[#0a0b0f] px-2.5 py-1.5 text-xs text-slate-200 focus:border-[#e11d2e] focus:outline-none"
              >
                <option value="all">Mọi mức giá</option>
                <option value="under_2m">Dưới 2.000.000₫</option>
                <option value="2m_5m">2.000.000₫ – 5.000.000₫</option>
                <option value="over_5m">Trên 5.000.000₫</option>
              </select>

              <select
                value={stockFilter}
                onChange={(e) =>
                  setStockFilter(e.target.value as "all" | "in_stock" | "jdm_preorder")
                }
                aria-label="Lọc theo tình trạng kho"
                className="cursor-pointer rounded-md border border-white/12 bg-[#0a0b0f] px-2.5 py-1.5 text-xs text-slate-200 focus:border-[#e11d2e] focus:outline-none"
              >
                <option value="all">Mọi tình trạng kho</option>
                <option value="in_stock">Sẵn kho giao ngay</option>
                <option value="jdm_preorder">Đặt hàng Nhật</option>
              </select>

              <button
                type="button"
                onClick={() => setWishlistOnly((v) => !v)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-semibold transition ${
                  wishlistOnly
                    ? "border-[#e11d2e] bg-[#e11d2e] text-white"
                    : "border-white/12 bg-[#0a0b0f] text-slate-300 hover:border-[#f43f5e] hover:text-white"
                }`}
              >
                <Heart className={`h-3.5 w-3.5 ${wishlistOnly ? "fill-white" : "text-[#f43f5e]"}`} />
                <span>Đã thích ({wishlistIds.length})</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1.5">
                <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />
                <select
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(e.target.value as "default" | "price_asc" | "price_desc")
                  }
                  aria-label="Sắp xếp theo giá"
                  className="cursor-pointer rounded-md border border-white/12 bg-[#0a0b0f] px-2.5 py-1.5 text-xs text-slate-200 focus:border-[#e11d2e] focus:outline-none"
                >
                  <option value="default">Mặc định</option>
                  <option value="price_asc">Giá: Thấp → Cao</option>
                  <option value="price_desc">Giá: Cao → Thấp</option>
                </select>
              </div>
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="mt-10 rounded-xl border border-dashed border-white/15 bg-[#111114] p-12 text-center">
              <p className="text-base font-semibold text-zinc-100">
                Không có phụ tùng khớp bộ lọc hiện tại
              </p>
              <p className="mt-1 text-xs text-zinc-400">
                Thử xóa bộ lọc hãng xe, nhiệt màu hoặc đổi từ khóa tìm kiếm.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("all");
                  setSelectedMake("");
                  setSearchQuery("");
                  setSelectedKelvin("all");
                  setPriceRange("all");
                  setStockFilter("all");
                  setWishlistOnly(false);
                  setSortBy("default");
                }}
                className="mt-4 cursor-pointer rounded-md border border-white/20 px-4 py-2 text-xs font-medium text-white hover:bg-white/[0.06]"
              >
                Đặt lại bộ lọc
              </button>
            </div>
          ) : (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product, index) => (
                <ScrollRevealStage
                  key={product.id}
                  variant="iris"
                  delayMs={(index % 3) * 85}
                  className="flex h-full [&>*]:w-full"
                >
                  <ProductCard
                    product={product}
                    index={index}
                    isCompared={compareIds.includes(product.id)}
                    isWishlisted={wishlistIds.includes(product.id)}
                    onSelect={(p) => setActiveProduct(p)}
                    onQuickAdd={(p) => addToCart(p)}
                    onToggleCompare={handleToggleCompare}
                    onToggleWishlist={(p) => toggleStoredWishlistItem(p.id)}
                  />
                </ScrollRevealStage>
              ))}
            </div>
          )}
        </section>

        <RainBeamSimulator activeMode={beamMode} onModeChange={setBeamMode} />

        <VehicleBuildsShowcase
          combos={initialCombos}
          products={initialProducts}
          onAddCombo={handleAddCombo}
        />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="luminous-divider" />
        </div>

        <GarageBookingSection
          key={bookingOrderCode ?? "booking-default"}
          prefillOrderCode={bookingOrderCode}
        />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="luminous-divider" />
        </div>

        <CustomerReviewsSection
          initialReviews={initialReviews}
          products={initialProducts}
          apiConnected={apiConnected}
        />

        <OrderLookup key={lastOrderCode ?? "init"} lastOrderCode={lastOrderCode} />
      </main>

      <Footer />

      <CompareModal
        selectedProducts={comparedProducts}
        onRemove={(id) => setCompareIds((prev) => prev.filter((item) => item !== id))}
        onClear={() => setCompareIds([])}
        onQuickAdd={(p) => addToCart(p)}
      />

      <ProductModal
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
        onAddToCart={(p, k) => addToCart(p, k)}
      />

      <CartDrawer
        open={cartOpen}
        items={cart}
        availableVouchers={initialVouchers}
        onClose={() => setCartOpen(false)}
        onUpdateQty={updateStoredCartQty}
        onRemove={removeStoredCartItem}
        onClearCart={clearStoredCart}
        onOrderCreated={(order: OrderRecord) => setLastOrderCode(order.orderCode)}
        onJumpToLookup={handleJumpToLookup}
        onJumpToBooking={handleJumpToBooking}
      />

      <AkariAiDrawer
        open={aiOpen}
        onOpen={() => setAiOpen(true)}
        onClose={() => setAiOpen(false)}
        products={initialProducts}
        fitments={initialFitments}
        selectedVehicleMake={selectedMake}
        onAddProduct={(p) => addToCart(p)}
        onAddCombo={handleAddCombo}
        onApplyBeamMode={(mode) => {
          setBeamMode(mode);
          setAiOpen(false);
          if (typeof document !== "undefined") {
            const el = document.getElementById("simulator");
            el?.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        }}
      />
    </div>
  );
}
