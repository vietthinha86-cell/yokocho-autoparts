"use client";

import { Car, MessageSquare, Search, X } from "lucide-react";
import type { VehicleFitment } from "@/types/autoparts";
import { ScrollRevealStage } from "./ScrollRevealStage";

interface FitmentBarProps {
  fitments: VehicleFitment[];
  selectedMake: string;
  searchQuery: string;
  onSelectMake: (make: string) => void;
  onSearchChange: (q: string) => void;
  onOpenAi?: () => void;
}

export function FitmentBar({
  fitments,
  selectedMake,
  searchQuery,
  onSelectMake,
  onSearchChange,
  onOpenAi,
}: FitmentBarProps) {
  const activeVehicle = fitments.find((f) => f.make === selectedMake);

  return (
    <section id="fitment" className="relative z-20 mx-auto -mt-8 max-w-7xl px-4 sm:px-6 lg:px-8">
      <ScrollRevealStage variant="rise">
        <div className="rounded-xl border border-white/10 bg-[#111114] p-4 shadow-2xl shadow-black/70 sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <h2 className="font-display flex items-center gap-2 text-base font-semibold tracking-tight text-white">
              <Car className="h-4 w-4 text-[#dc2626]" />
              <span>Tra cứu theo xe</span>
            </h2>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative w-full lg:w-80">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Tìm dòng xe, mã OEM, chân H4/H11..."
                  className="w-full rounded-md border border-white/10 bg-[#09090b] py-2 pr-8 pl-9 text-sm text-white placeholder:text-zinc-500 focus:border-white/30 focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchChange("")}
                    aria-label="Xóa từ khóa"
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-zinc-400 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              {onOpenAi && (
                <button
                  type="button"
                  onClick={onOpenAi}
                  className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-white/15 bg-white/[0.04] px-3 py-2 text-xs font-medium text-zinc-200 transition hover:border-white/30 hover:bg-white/[0.08] hover:text-white"
                >
                  <MessageSquare className="h-3.5 w-3.5 text-zinc-400" />
                  <span>Tư vấn AI</span>
                </button>
              )}
            </div>
          </div>

          <div className="mt-3.5 flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => onSelectMake("")}
              className={`cursor-pointer rounded-md border px-3 py-1.5 text-xs font-medium transition ${
                selectedMake === ""
                  ? "border-white bg-white text-zinc-950"
                  : "border-white/10 bg-white/[0.02] text-zinc-300 hover:border-white/25 hover:text-white"
              }`}
            >
              Tất cả
            </button>
            {fitments.map((fit) => {
              const active = selectedMake === fit.make;
              return (
                <button
                  key={fit.make}
                  type="button"
                  onClick={() => onSelectMake(active ? "" : fit.make)}
                  className={`cursor-pointer rounded-md border px-3 py-1.5 text-xs font-medium transition ${
                    active
                      ? "border-white bg-white text-zinc-950"
                      : "border-white/10 bg-white/[0.02] text-zinc-300 hover:border-white/25 hover:text-white"
                  }`}
                >
                  {fit.make}
                </button>
              );
            })}
          </div>

          {activeVehicle && (
            <div className="mt-3.5 flex flex-wrap items-center gap-x-5 gap-y-1.5 rounded-md border border-white/10 bg-[#09090b] px-3.5 py-2 text-xs">
              <span className="font-medium text-white">
                {activeVehicle.make} <span className="text-zinc-400">({activeVehicle.model})</span>
              </span>
              <span className="font-mono text-zinc-500">
                {activeVehicle.years[0]}–{activeVehicle.years[activeVehicle.years.length - 1]}
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {activeVehicle.recommendedSockets.map((sock) => (
                  <span
                    key={sock}
                    className="rounded border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[11px] text-zinc-200"
                  >
                    {sock}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </ScrollRevealStage>
    </section>
  );
}
