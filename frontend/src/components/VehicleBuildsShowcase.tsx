"use client";

import { Check, ShoppingBag } from "lucide-react";
import Image from "next/image";
import { formatVnd } from "@/lib/api";
import type { AutoPartProduct, VehicleBuildCombo } from "@/types/autoparts";
import { ScrollRevealStage } from "./ScrollRevealStage";

interface VehicleBuildsShowcaseProps {
  combos: VehicleBuildCombo[];
  products: AutoPartProduct[];
  onAddCombo: (parts: AutoPartProduct[]) => void;
}

export function VehicleBuildsShowcase({
  combos,
  products,
  onAddCombo,
}: VehicleBuildsShowcaseProps) {
  return (
    <section id="builds" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <ScrollRevealStage variant="rise">
        <div className="mb-6 flex flex-col justify-between gap-2 border-b border-white/[0.08] pb-5 md:flex-row md:items-end">
          <h2 className="font-display text-2xl font-bold tracking-[-0.02em] text-white sm:text-3xl">
            Combo theo dòng xe
          </h2>
          <p className="font-mono text-xs text-zinc-400">
            Giảm 5%–8% khi chọn trọn bộ · Lắp giắc zin
          </p>
        </div>
      </ScrollRevealStage>

      <div className="grid gap-6 lg:grid-cols-3">
        {combos.map((combo, index) => {
          const comboParts = combo.productIds
            .map((pid) => products.find((p) => p.id === pid))
            .filter((p): p is AutoPartProduct => Boolean(p));

          const rawTotal = comboParts.reduce((sum, p) => sum + p.priceVnd, 0);
          const discountedTotal = Math.round(
            (rawTotal * (100 - combo.bundleDiscountPct)) / 100,
          );

          return (
            <ScrollRevealStage
              key={combo.id}
              variant="rise"
              delayMs={index * 60}
              className="flex h-full [&>*]:w-full"
            >
              <article className="group flex flex-col overflow-hidden rounded-xl border border-white/[0.08] bg-[#111114] transition duration-200 hover:border-white/[0.18]">
                <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-white/[0.06] bg-black">
                  <Image
                    src={combo.image}
                    alt={combo.vehicleTitle}
                    fill
                    sizes="(max-width: 1024px) 100vw, 33vw"
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/20" />

                  <span className="absolute top-3 left-3 rounded bg-[#dc2626] px-2 py-0.5 font-mono text-[11px] font-semibold text-white">
                    -{combo.bundleDiscountPct}%
                  </span>

                  <span className="absolute right-3 bottom-3 left-3 text-xs font-medium text-zinc-200">
                    {combo.driverStyle}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <h3 className="font-display text-base leading-snug font-semibold tracking-tight text-white">
                      {combo.vehicleTitle}
                    </h3>

                    <div className="mt-3.5 space-y-1.5 rounded-lg border border-white/[0.07] bg-[#09090b] p-3">
                      {comboParts.map((part) => (
                        <div
                          key={part.id}
                          className="flex items-center justify-between gap-2 text-xs text-zinc-300"
                        >
                          <span className="flex items-center gap-1.5 truncate">
                            <Check className="h-3 w-3 shrink-0 text-emerald-400" />
                            <span className="truncate">{part.nameVi}</span>
                          </span>
                          <span className="shrink-0 font-mono text-[11px] text-zinc-500">
                            {formatVnd(part.priceVnd)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 flex items-end justify-between border-t border-white/[0.06] pt-4">
                    <div>
                      <p className="font-mono text-xs text-zinc-500 line-through">
                        {formatVnd(rawTotal)}
                      </p>
                      <p className="font-mono text-base font-bold text-white">
                        {formatVnd(discountedTotal)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onAddCombo(comboParts)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#dc2626] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#b91c1c]"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      <span>Chọn bộ</span>
                    </button>
                  </div>
                </div>
              </article>
            </ScrollRevealStage>
          );
        })}
      </div>
    </section>
  );
}
