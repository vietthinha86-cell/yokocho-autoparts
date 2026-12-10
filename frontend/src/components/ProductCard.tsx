"use client";

import { GitCompareArrows, Heart, Plus } from "lucide-react";
import Link from "next/link";
import { formatVnd } from "@/lib/api";
import type { AutoPartProduct } from "@/types/autoparts";
import { AnimatedProductVisual } from "./AnimatedProductVisual";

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
    classes: "border-white/10 bg-black/75 text-zinc-200",
  },
  low_stock: {
    text: "Sắp hết",
    dot: "bg-amber-400",
    classes: "border-amber-500/30 bg-black/80 text-amber-200",
  },
  jdm_preorder: {
    text: "Đặt Nhật 7 ngày",
    dot: "bg-red-400",
    classes: "border-red-500/30 bg-black/80 text-red-200",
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

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-white/[0.08] bg-[#111114] transition duration-200 hover:border-white/[0.18]">
      {/* Studio product image */}
      <div
        onClick={() => onSelect(product)}
        className="relative aspect-[4/3] w-full cursor-pointer overflow-hidden border-b border-white/[0.06] bg-[#0c0c0f]"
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

        {/* Minimal stock indicator + wishlist button */}
        <div className="absolute top-3 right-3 left-3 z-10 flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium backdrop-blur-md ${stock.classes}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${stock.dot}`} />
            {stock.text}
          </span>

          {onToggleWishlist && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleWishlist(product);
              }}
              title={isWishlisted ? "Bỏ khỏi yêu thích" : "Lưu vào yêu thích"}
              aria-label={`Yêu thích ${product.nameVi}`}
              className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border backdrop-blur-md transition ${
                isWishlisted
                  ? "border-[#dc2626] bg-[#dc2626] text-white"
                  : "border-white/15 bg-black/65 text-zinc-300 hover:border-white/35 hover:text-white"
              }`}
            >
              <Heart className={`h-3.5 w-3.5 ${isWishlisted ? "fill-white" : ""}`} />
            </button>
          )}
        </div>
      </div>

      {/* Product info & actions */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className="font-mono font-medium tracking-wider text-zinc-400 uppercase">
              {product.brand}
            </span>
            <span className="truncate font-mono text-zinc-500">
              {product.specs.wattage ?? product.specs.voltage ?? `BH ${product.specs.warrantyMonths}T`}
            </span>
          </div>

          <h3 className="font-display mt-2 line-clamp-2 text-[15px] leading-snug font-semibold tracking-tight text-zinc-100 transition-colors group-hover:text-white">
            <Link href={`/san-pham/${product.slug}`} className="hover:underline">
              {product.nameVi}
            </Link>
          </h3>
        </div>

        <div className="mt-5 flex items-end justify-between gap-2 border-t border-white/[0.06] pt-4">
          <div>
            {product.originalPriceVnd && (
              <p className="font-mono text-xs text-zinc-500 line-through">
                {formatVnd(product.originalPriceVnd)}
              </p>
            )}
            <p className="font-mono text-base font-bold text-white">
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
                className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border text-xs transition ${
                  isCompared
                    ? "border-white bg-white text-zinc-950"
                    : "border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/25 hover:text-white"
                }`}
              >
                <GitCompareArrows className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => onSelect(product)}
              className="h-8 cursor-pointer rounded-md border border-white/12 bg-white/[0.03] px-3 text-xs font-medium text-zinc-200 transition hover:border-white/30 hover:text-white"
            >
              Chi tiết
            </button>
            <button
              type="button"
              onClick={() => onQuickAdd(product)}
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-md bg-[#dc2626] px-3 text-xs font-semibold text-white transition hover:bg-[#b91c1c]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Thêm</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
