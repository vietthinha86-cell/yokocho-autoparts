"use client";

import { ArrowUpRight, Plus, Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { formatVnd } from "@/lib/api";
import type { AutoPartProduct } from "@/types/autoparts";
import { ScrollRevealStage } from "./ScrollRevealStage";

interface FlagshipSpotlightProps {
  product: AutoPartProduct;
  onSelect: (product: AutoPartProduct) => void;
  onQuickAdd: (product: AutoPartProduct) => void;
}

export function FlagshipSpotlight({
  product,
  onSelect,
  onQuickAdd,
}: FlagshipSpotlightProps) {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-12 pb-2 sm:px-6 lg:px-8">
      <ScrollRevealStage variant="rise">
        <div className="relative overflow-hidden rounded-2xl border border-white/[0.12] bg-gradient-to-br from-[#141824] via-[#0d1018] to-[#08090e] shadow-[0_30px_70px_-30px_rgba(0,0,0,0.95),inset_0_1px_0_rgba(255,255,255,0.12)]">
          {/* Subtle studio light rim behind product photo */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-[#e11d2e]/14 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -bottom-24 h-80 w-80 rounded-full bg-sky-500/12 blur-3xl"
          />

          <div className="grid items-center lg:grid-cols-12">
            {/* Left Large Editorial Product Stage */}
            <div
              onClick={() => onSelect(product)}
              className="group relative min-h-72 cursor-pointer overflow-hidden border-b border-white/[0.08] bg-black lg:col-span-6 lg:min-h-[380px] lg:border-r lg:border-b-0"
            >
              <Image
                src={product.image}
                alt={product.nameVi}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="photo-razor object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#08090e]/85 via-transparent to-black/25" />

              <div className="absolute top-4 left-4 flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/75 px-3 py-1 font-mono text-[10px] font-semibold tracking-[0.18em] text-white uppercase backdrop-blur-xl">
                  <Sparkles className="h-3 w-3 text-[#f43f5e]" />
                  FLAGSHIP SERIES · 01
                </span>
              </div>

              <div className="absolute right-4 bottom-4 left-4 flex items-center justify-between font-mono text-[11px] text-slate-300">
                <span>{product.sku}</span>
                <span className="text-sky-300">{product.oemRef}</span>
              </div>
            </div>

            {/* Right Precision Technical Spec Showcase */}
            <div className="relative z-10 p-6 sm:p-8 lg:col-span-6 lg:p-10">
              <p className="font-mono text-[11px] font-semibold tracking-[0.2em] text-[#f43f5e] uppercase">
                {product.brand} · MẪU CHỦ LỰC
              </p>
              <h2 className="font-display text-titanium mt-2 text-2xl leading-[1.16] font-bold tracking-[-0.025em] sm:text-3xl">
                {product.nameVi}
              </h2>

              {/* 4 High-Contrast Architectural Spec Tiles */}
              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-lg border border-white/[0.09] bg-[#090b10]/85 p-3">
                  <p className="font-mono text-[9px] tracking-wider text-slate-400 uppercase">
                    Quang thông
                  </p>
                  <p className="mt-1 font-mono text-sm font-bold text-white">9.800 lm</p>
                </div>
                <div className="rounded-lg border border-white/[0.09] bg-[#090b10]/85 p-3">
                  <p className="font-mono text-[9px] tracking-wider text-slate-400 uppercase">
                    Công suất
                  </p>
                  <p className="mt-1 font-mono text-sm font-bold text-sky-300">65W / 80W</p>
                </div>
                <div className="rounded-lg border border-white/[0.09] bg-[#090b10]/85 p-3">
                  <p className="font-mono text-[9px] tracking-wider text-slate-400 uppercase">
                    Nhiệt màu
                  </p>
                  <p className="mt-1 font-mono text-sm font-bold text-amber-300">4300–6000K</p>
                </div>
                <div className="rounded-lg border border-white/[0.09] bg-[#090b10]/85 p-3">
                  <p className="font-mono text-[9px] tracking-wider text-slate-400 uppercase">
                    Bảo hành
                  </p>
                  <p className="mt-1 font-mono text-sm font-bold text-emerald-400">
                    {product.specs.warrantyMonths} tháng
                  </p>
                </div>
              </div>

              {/* Price & Actions */}
              <div className="mt-7 flex flex-wrap items-end justify-between gap-4 border-t border-white/[0.09] pt-5">
                <div>
                  {product.originalPriceVnd && (
                    <p className="font-mono text-xs text-slate-500 line-through tabular-nums">
                      {formatVnd(product.originalPriceVnd)}
                    </p>
                  )}
                  <p className="font-mono text-2xl font-bold text-amber-300 tabular-nums">
                    {formatVnd(product.priceVnd)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <Link
                    href={`/san-pham/${product.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-white/35 hover:text-white"
                  >
                    <span>Thông số</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => onQuickAdd(product)}
                    className="btn-machined-red inline-flex cursor-pointer items-center gap-1.5 rounded-md px-5 py-2.5 text-xs font-semibold text-white"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Thêm vào giỏ</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </ScrollRevealStage>
    </section>
  );
}
