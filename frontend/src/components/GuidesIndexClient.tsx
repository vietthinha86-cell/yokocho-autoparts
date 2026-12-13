"use client";

import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Clock,
  Search,
  Sparkles,
  Wrench,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  GUIDE_CATEGORIES,
  type GuideCategoryId,
  type TechnicalGuide,
} from "@/data/guides";
import { normalizeViText } from "@/lib/smartSearch";
import { Footer } from "./Footer";

interface GuidesIndexClientProps {
  guides: TechnicalGuide[];
}

export function GuidesIndexClient({ guides }: GuidesIndexClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<"all" | GuideCategoryId>("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const normQuery = normalizeViText(query.trim());
    return guides.filter((g) => {
      if (selectedCategory !== "all" && g.category !== selectedCategory) return false;
      if (!normQuery) return true;
      const hay = normalizeViText(
        `${g.title} ${g.subtitle} ${g.excerpt} ${g.categoryLabel} ${g.highlights.join(" ")}`,
      );
      return hay.includes(normQuery);
    });
  }, [guides, selectedCategory, query]);

  return (
    <div className="kumiko-grid min-h-screen bg-[#07080c] text-[#f3ede8]">
      <header className="sticky top-0 z-40 border-b border-white/[0.1] bg-[#07080c]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link href="/" className="group flex items-center gap-3">
            <span
              aria-hidden="true"
              className="font-jp flex h-8 w-8 items-center justify-center rounded-md bg-[#e11d2e] text-sm font-black text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]"
            >
              赤
            </span>
            <div>
              <p className="font-display text-sm font-bold tracking-[0.14em] text-white group-hover:text-[#f43f5e]">
                AKARI YOKOCHO
              </p>
              <p className="font-mono text-[10px] tracking-[0.16em] text-amber-300 uppercase">
                CẨM NANG KỸ THUẬT
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-2.5">
            <Link
              href="/build-xe"
              className="chamfer-sm hidden items-center gap-1.5 border border-amber-500/60 bg-amber-950/35 px-3 py-1.5 text-xs font-semibold text-amber-200 transition hover:border-amber-400 sm:inline-flex"
            >
              <Wrench className="h-3.5 w-3.5" />
              Build Xe Đêm
            </Link>
            <Link
              href="/"
              className="chamfer-sm inline-flex items-center gap-1.5 border border-white/[0.12] bg-[#12141c] px-3 py-1.5 text-xs font-semibold text-zinc-200 transition hover:border-red-400 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Về Cửa Hàng
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        {/* Hero */}
        <section className="chamfer-md relative overflow-hidden border border-white/[0.1] bg-gradient-to-br from-[#141824] via-[#0d1017] to-[#07080c] p-6 sm:p-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#e11d2e]/18 blur-3xl"
          />
          <p className="flex items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.22em] text-[#ff4d5e] uppercase">
            <BookOpen className="h-3.5 w-3.5" />
            <span>AKARI TECHNICAL JOURNAL · 夜間整備誌</span>
          </p>
          <h1 className="font-display mt-3 max-w-3xl text-3xl leading-[1.18] font-extrabold tracking-[-0.02em] text-white sm:text-4xl">
            Cẩm Nang Độ Đèn, Đăng Kiểm &amp; Phối Cấu Hình Chạy Đêm Chuẩn JDM
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-300 sm:text-[15px]">
            Kiến thức thực chiến từ đội kỹ sư quang học Akari Yokocho: đọc hiểu quy chuẩn đăng kiểm 2026,
            chọn đúng nhiệt màu 3000K/4300K/6000K cho mưa đèo, và bấm thêm thẳng phụ tùng tương thích vào giỏ ngay trong bài.
          </p>

          {/* Search & Category Filter */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2">
              {GUIDE_CATEGORIES.map((cat) => {
                const active = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`chamfer-sm cursor-pointer border px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? "border-[#ff4d5e] bg-[#e11d2e]/25 text-white shadow-[0_0_16px_rgba(225,29,46,0.3)]"
                        : "border-white/[0.1] bg-[#12141c] text-zinc-300 hover:border-red-500/70 hover:text-white"
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            <label className="relative block w-full sm:w-64">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm: đăng kiểm, 3000K, H4..."
                className="chamfer-sm w-full border border-white/[0.12] bg-[#0b0e16] py-2 pr-3 pl-9 text-xs text-white placeholder:text-zinc-500 focus:border-[#ff4d5e] focus:outline-none"
              />
            </label>
          </div>
        </section>

        {/* Guide Cards Grid */}
        <section className="mt-10 grid gap-6 md:grid-cols-2">
          {filtered.map((guide) => (
            <article
              key={guide.slug}
              className="chamfer-md group flex flex-col overflow-hidden border border-white/[0.09] bg-[#12141c]/90 transition hover:border-[#ff4d5e]/75 hover:shadow-[0_0_30px_rgba(225,29,46,0.2)]"
            >
              <Link href={`/cam-nang/${guide.slug}`} className="relative block h-52 overflow-hidden">
                <Image
                  src={guide.heroImage}
                  alt={guide.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0d060a] via-[#0d060a]/30 to-transparent" />
                <div className="absolute top-3 left-3 flex items-center gap-2">
                  <span className="chamfer-sm border border-[#ff4d5e]/70 bg-[#1a0509]/90 px-2.5 py-1 font-mono text-[10px] font-bold tracking-wider text-[#ff707e] uppercase">
                    {guide.categoryLabel}
                  </span>
                  <span className="font-jp border border-amber-500/40 bg-black/75 px-2 py-1 text-[10px] text-amber-300">
                    {guide.jpTag}
                  </span>
                </div>
                <div className="absolute right-3 bottom-3 flex items-center gap-1.5 bg-black/70 px-2.5 py-1 font-mono text-[11px] text-zinc-300">
                  <Clock className="h-3 w-3 text-amber-400" />
                  <span>{guide.readMinutes} phút đọc</span>
                </div>
              </Link>

              <div className="flex flex-1 flex-col p-6">
                <p className="font-mono text-[11px] text-zinc-400">
                  {guide.author} · Cập nhật {guide.updatedAt}
                </p>
                <h2 className="font-display mt-2 text-lg leading-snug font-bold text-white transition group-hover:text-[#ff4d5e]">
                  <Link href={`/cam-nang/${guide.slug}`}>{guide.title}</Link>
                </h2>
                <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-zinc-300">
                  {guide.excerpt}
                </p>

                <ul className="mt-4 space-y-1.5 border-t border-white/[0.08] pt-4 text-xs text-zinc-400">
                  {guide.highlights.slice(0, 2).map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-auto flex items-center justify-between pt-5">
                  <span className="font-mono text-[11px] text-emerald-300">
                    +{guide.recommendedProductIds.length} phụ tùng gợi ý trong bài
                  </span>
                  <Link
                    href={`/cam-nang/${guide.slug}`}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#ff4d5e] transition group-hover:translate-x-1"
                  >
                    Đọc chi tiết
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </section>

        {filtered.length === 0 && (
          <div className="chamfer-md mt-8 border border-white/[0.1] bg-[#12141c] p-10 text-center">
            <p className="text-sm text-zinc-300">
              Không tìm thấy bài viết nào khớp với từ khóa &ldquo;{query}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setSelectedCategory("all");
              }}
              className="chamfer-sm mt-4 cursor-pointer border border-[#ff4d5e] bg-[#e11d2e]/20 px-4 py-2 text-xs font-bold text-white"
            >
              Xem toàn bộ cẩm nang
            </button>
          </div>
        )}

        {/* Bottom CTA to Night Builder & Rain Simulator */}
        <section className="chamfer-md mt-12 flex flex-col items-start justify-between gap-5 border border-amber-500/40 bg-gradient-to-r from-[#16090c] to-[#0b0608] p-6 sm:flex-row sm:items-center">
          <div>
            <p className="font-mono text-[11px] font-bold tracking-[0.2em] text-amber-300 uppercase">
              THỰC HÀNH NGAY TRÊN XE CỦA BẠN
            </p>
            <h3 className="font-display mt-1 text-xl font-bold text-white">
              Muốn phối sẵn combo Bi-LED + Bi-Gầm &amp; tính tải điện 12V?
            </h3>
            <p className="mt-1 text-sm text-zinc-300">
              Mở Bộ Phối Xe Đêm để chọn cấu hình 4 khe chuẩn giắc zin và nhận ưu đãi giảm 5%–10%.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/build-xe"
              className="chamfer-sm inline-flex items-center gap-2 bg-[#e11d2e] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#ff2e43]"
            >
              <Wrench className="h-4 w-4" />
              Mở Build Xe Đêm
            </Link>
            <Link
              href="/#simulator"
              className="chamfer-sm inline-flex items-center gap-2 border border-amber-500/60 bg-amber-950/35 px-4 py-2.5 text-xs font-bold text-amber-200 transition hover:border-amber-400"
            >
              <Sparkles className="h-4 w-4" />
              Thử Tia Sáng Mưa Đêm
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
