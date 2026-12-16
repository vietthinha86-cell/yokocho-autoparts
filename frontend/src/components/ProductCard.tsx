"use client";

import { Eye, GitCompareArrows, Heart, Plus } from "lucide-react";
import Link from "next/link";
import { formatVnd } from "@/lib/api";
import type { AutoPartProduct } from "@/types/autoparts";
import { AnimatedProductVisual } from "./AnimatedProductVisual";
import { TechGlassCard } from "./TechGlassCard";

function getKelvinDotColor(kelvinLabel: string): string {
  const k = kelvinLabel.toLowerCase();
  if (k.includes("3000") || k.includes("amber")) return "bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)]";
  if (k.includes("4300")) return "bg-amber-100 shadow-[0_0_8px_rgba(254,243,199,0.75)]";
  if (k.includes("5500")) return "bg-sky-100 shadow-[0_0_8px_rgba(224,242,254,0.75)]";
  if (k.includes("6000")) return "bg-sky-300 shadow-[0_0_8px_rgba(125,211,252,0.85)]";
  if (k.includes("crimson") || k.includes("red") || k.includes("630")) return "bg-[#f43f5e] shadow-[0_0_8px_rgba(244,63,94,0.85)]";
  return "bg-indigo-300 shadow-[0_0_8px_rgba(165,180,252,0.7)]";
}

interface ProductCardProps {
  product: AutoPartProduct;
  index?: number;
  isCompared?: boolean;
  isWishlisted?: boolean;
  onSelect: (product: AutoPartProduct) => void;
  onQuickAdd: (product: AutoPartProduct) => void;
  onToggleCompare?: (product: AutoPartProduct) => void;
  onToggleWishlist?: (product: AutoPartProduct) => void;
}

const STOCK_LABELS: Record<
  AutoPartProduct["stockStatus"],
  { text: string; dot: string; classes: string }
> = {
  in_stock: {
    text: "Sẵn kho",
    dot: "bg-emerald-400",
    classes: "border-emerald-500/35 bg-black/75 text-emerald-300",
  },
  low_stock: {
    text: "Sắp hết",
    dot: "bg-amber-400",
    classes: "border-amber-500/45 bg-black/80 text-amber-300",
  },
  jdm_preorder: {
    text: "Đặt Nhật 7 ngày",
    dot: "bg-[#f43f5e]",
    classes: "border-rose-500/45 bg-black/80 text-rose-300",
  },
};

export function ProductCard({
  product,
  index = 0,
  isCompared = false,
  isWishlisted = false,
  onSelect,
  onQuickAdd,
  onToggleCompare,
  onToggleWishlist,
}: ProductCardProps) {
  const stock = STOCK_LABELS[product.stockStatus];
  const discountPct =
    product.originalPriceVnd && product.originalPriceVnd > product.priceVnd
      ? Math.round(((product.originalPriceVnd - product.priceVnd) / product.originalPriceVnd) * 100)
      : 0;

  return (
    <TechGlassCard className="flex flex-col">
      {/* Studio product image */}
      <div
        onClick={() => onSelect(product)}
        className="relative aspect-[4/3] w-full cursor-pointer overflow-hidden border-b border-white/[0.08] bg-[#07080c]"
      >
        <AnimatedProductVisual
          productId={product.id}
          category={product.category}
          src={product.image}
          alt={product.nameVi}
          kanjiMark={product.kanjiMark}
          sizes="(max-width: 768px) 100vw, 33vw"
          index={index}
          variant="card"
        />

        {/* Stock & Discount badge + Wishlist */}
        <div className="absolute top-3 right-3 left-3 z-10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium backdrop-blur-xl ${stock.classes}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${stock.dot}`} />
              {stock.text}
            </span>
            {discountPct > 0 && (
              <span className="rounded-full bg-[#e11d2e] px-2 py-1 font-mono text-[10px] font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]">
                -{discountPct}%
              </span>
            )}
          </div>

          {onToggleWishlist && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleWishlist(product);
              }}
              title={isWishlisted ? "Bỏ khỏi yêu thích" : "Lưu vào yêu thích"}
              aria-label={`Yêu thích ${product.nameVi}`}
              className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border backdrop-blur-xl transition active:scale-95 ${
                isWishlisted
                  ? "border-[#e11d2e] bg-[#e11d2e] text-white"
                  : "border-white/15 bg-black/65 text-slate-300 hover:border-[#f43f5e] hover:text-[#f43f5e]"
              }`}
            >
              <Heart className={`h-3.5 w-3.5 ${isWishlisted ? "fill-white" : ""}`} />
            </button>
          )}
        </div>

        {/* Subtle glass Quick-View pill sliding up on hover */}
        <div className="pointer-events-none absolute right-3 bottom-3 left-3 z-10 flex items-center justify-between">
          {product.specs.kelvin && product.specs.kelvin.length > 0 ? (
            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/70 px-2.5 py-1 backdrop-blur-xl">
              {product.specs.kelvin.slice(0, 3).map((k) => (
                <span key={k} className="inline-flex items-center gap-1 font-mono text-[9px] text-slate-200">
                  <span className={`h-2 w-2 rounded-full ${getKelvinDotColor(k)}`} />
                  <span>{k.replace("Crimson 630nm", "630nm").replace("Amber Turn", "Amber").replace("Crimson Red", "Red").replace("Amber 3000K", "3000K")}</span>
                </span>
              ))}
            </div>
          ) : (
            <span />
          )}

          <span className="inline-flex translate-y-2 items-center gap-1 rounded-full border border-white/20 bg-black/80 px-2.5 py-1 font-mono text-[10px] font-medium text-white opacity-0 backdrop-blur-xl transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
            <Eye className="h-3 w-3 text-sky-300" />
            Xem nhanh
          </span>
        </div>

        {/* Crisp 2px Racing Crimson accent line on hover */}
        <div className="pointer-events-none absolute bottom-0 left-0 z-10 h-[2px] w-0 bg-gradient-to-r from-[#e11d2e] via-amber-400 to-sky-400 transition-all duration-300 group-hover:w-full" />
      </div>

      {/* Product info & actions */}
      <div className="relative z-10 flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className="font-mono font-semibold tracking-wider text-[#f43f5e] uppercase">
              {product.brand}
            </span>
            <span className="truncate font-mono text-sky-300">
              {product.specs.wattage ?? product.specs.voltage ?? `BH ${product.specs.warrantyMonths}T`}
            </span>
          </div>

          <h3 className="font-display mt-2 line-clamp-2 text-[15px] leading-snug font-semibold tracking-tight text-white">
            <Link href={`/san-pham/${product.slug}`} className="hover:underline">
              {product.nameVi}
            </Link>
          </h3>
        </div>

        <div className="mt-5 flex items-end justify-between gap-2 border-t border-white/[0.08] pt-4">
          <div>
            {product.originalPriceVnd && (
              <p className="font-mono text-xs text-slate-500 line-through tabular-nums">
                {formatVnd(product.originalPriceVnd)}
              </p>
            )}
            <p className="font-mono text-base font-bold text-amber-300 tabular-nums">
              {formatVnd(product.priceVnd)}
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            {onToggleCompare && (
              <button
                type="button"
                onClick={() => onToggleCompare(product)}
                title={isCompared ? "Bỏ so sánh" : "So sánh thông số"}
                aria-label={`So sánh ${product.nameVi}`}
                className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border text-xs transition active:scale-95 ${
                  isCompared
                    ? "border-amber-400 bg-amber-400/20 text-amber-300"
                    : "border-white/12 bg-[#07080c] text-slate-400 hover:border-amber-400/60 hover:text-amber-300"
                }`}
              >
                <GitCompareArrows className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => onSelect(product)}
              className="h-8 cursor-pointer rounded-md border border-white/15 bg-[#07080c] px-3 text-xs font-medium text-slate-200 transition hover:border-white/35 hover:text-white active:scale-95"
            >
              Chi tiết
            </button>
            <button
              type="button"
              onClick={() => onQuickAdd(product)}
              className="btn-machined-red inline-flex h-8 cursor-pointer items-center gap-1 rounded-md px-3 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Thêm</span>
            </button>
          </div>
        </div>
      </div>
    </TechGlassCard>
  );
}
