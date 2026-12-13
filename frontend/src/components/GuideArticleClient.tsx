"use client";

import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  HelpCircle,
  Lightbulb,
  ShoppingBag,
  Sparkles,
  Wrench,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { TechnicalGuide } from "@/data/guides";
import { formatVnd } from "@/lib/api";
import { addProductsToStoredCart, usePersistentCart } from "@/lib/cartStorage";
import type { AutoPartProduct } from "@/types/autoparts";
import { Footer } from "./Footer";

interface GuideArticleClientProps {
  guide: TechnicalGuide;
  recommendedProducts: AutoPartProduct[];
  relatedGuides: TechnicalGuide[];
}

export function GuideArticleClient({
  guide,
  recommendedProducts,
  relatedGuides,
}: GuideArticleClientProps) {
  const cart = usePersistentCart();
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const [addedProductId, setAddedProductId] = useState<string | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let rafId = 0;
    const update = () => {
      rafId = 0;
      const bar = progressRef.current;
      if (!bar) return;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };
    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  function handleQuickAdd(product: AutoPartProduct) {
    addProductsToStoredCart([{ product }]);
    setAddedProductId(product.id);
    window.setTimeout(() => {
      setAddedProductId((current) => (current === product.id ? null : current));
    }, 2000);
  }

  return (
    <div className="kumiko-grid min-h-screen bg-[#07080c] text-[#f3ede8]">
      <header className="sticky top-0 z-40 border-b border-white/[0.1] bg-[#07080c]/92 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
          <Link href="/cam-nang" className="group flex items-center gap-2.5 text-xs font-semibold text-zinc-200 hover:text-white">
            <ArrowLeft className="h-4 w-4 text-[#ff4d5e]" />
            <span>Tất cả Cẩm Nang</span>
          </Link>

          <Link href="/" className="hidden items-center gap-2 sm:flex">
            <span
              aria-hidden="true"
              className="font-jp flex h-7 w-7 items-center justify-center rounded-md bg-[#e11d2e] text-xs font-black text-white"
            >
              赤
            </span>
            <span className="font-display text-sm font-bold tracking-[0.14em] text-white">
              AKARI YOKOCHO
            </span>
          </Link>

          <Link
            href="/#catalog"
            className="chamfer-sm inline-flex items-center gap-2 border border-red-500/75 bg-red-950/70 px-3 py-1.5 text-xs font-bold text-white transition hover:border-red-400"
          >
            <ShoppingBag className="h-3.5 w-3.5 text-[#ff4d5e]" />
            <span>Giỏ ({cartCount})</span>
          </Link>
        </div>
        <div aria-hidden="true" className="h-[2px] w-full bg-transparent">
          <div
            ref={progressRef}
            className="h-full w-full origin-left scale-x-0 bg-gradient-to-r from-[#ff2e43] via-amber-400 to-[#ff2e43]"
          />
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-zinc-400">
          <Link href="/" className="hover:text-white">
            Trang chủ
          </Link>
          <span>/</span>
          <Link href="/cam-nang" className="hover:text-white">
            Cẩm Nang
          </Link>
          <span>/</span>
          <span className="text-[#ff4d5e]">{guide.categoryLabel}</span>
        </nav>

        {/* Article Header */}
        <article className="mt-5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="chamfer-sm border border-[#ff4d5e]/70 bg-[#1a0509] px-2.5 py-1 font-mono text-[11px] font-bold text-[#ff707e] uppercase">
              {guide.categoryLabel}
            </span>
            <span className="font-jp border border-amber-500/40 bg-amber-950/30 px-2.5 py-1 text-xs text-amber-300">
              {guide.jpTag}
            </span>
            <span className="inline-flex items-center gap-1 font-mono text-xs text-zinc-400">
              <Clock className="h-3.5 w-3.5 text-amber-400" />
              {guide.readMinutes} phút đọc
            </span>
            <span className="font-mono text-xs text-zinc-500">
              · {guide.author} · Cập nhật {guide.updatedAt}
            </span>
          </div>

          <h1 className="font-display mt-4 text-2xl leading-[1.2] font-extrabold tracking-[-0.02em] text-white sm:text-4xl">
            {guide.title}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-zinc-300">
            {guide.subtitle}
          </p>

          {/* Hero Image */}
          <div className="chamfer-md relative mt-6 h-64 overflow-hidden border border-white/[0.12] sm:h-96">
            <Image
              src={guide.heroImage}
              alt={guide.title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 960px"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#060406] via-transparent to-transparent" />
          </div>

          {/* Key Takeaways */}
          <div className="chamfer-md mt-8 border border-amber-500/45 bg-amber-950/20 p-5 sm:p-6">
            <p className="flex items-center gap-2 font-mono text-xs font-bold tracking-[0.18em] text-amber-300 uppercase">
              <BookOpen className="h-4 w-4" />
              Tóm Tắt Nhanh Cho Chủ Xe
            </p>
            <ul className="mt-3.5 grid gap-2.5 sm:grid-cols-2">
              {guide.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-zinc-200">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Sections */}
          <div className="mt-10 space-y-10">
            {guide.sections.map((section) => (
              <section key={section.heading} className="space-y-4">
                <h2 className="font-display border-l-2 border-[#ff2e43] pl-3.5 text-xl font-bold text-white sm:text-2xl">
                  {section.heading}
                </h2>
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph} className="text-[15px] leading-[1.8] text-zinc-300">
                    {paragraph}
                  </p>
                ))}

                {section.bullets && (
                  <ul className="space-y-2.5 rounded-sm border border-white/[0.08] bg-[#12141c]/80 p-4 sm:p-5">
                    {section.bullets.map((bullet) => (
                      <li key={bullet} className="flex items-start gap-2.5 text-sm leading-relaxed text-zinc-200">
                        <Sparkles className="mt-1 h-3.5 w-3.5 shrink-0 text-[#ff4d5e]" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {section.table && (
                  <div className="overflow-x-auto border border-white/[0.1] bg-[#0b0e16]">
                    <table className="w-full min-w-[540px] border-collapse text-left text-xs sm:text-sm">
                      <thead>
                        <tr className="border-b border-white/[0.12] bg-red-950/35 text-amber-200">
                          {section.table.headers.map((header) => (
                            <th key={header} className="px-4 py-3 font-semibold">
                              {header}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.08] text-zinc-300">
                        {section.table.rows.map((row, idx) => (
                          <tr key={idx} className="hover:bg-red-950/15">
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`px-4 py-3 ${cIdx === 0 ? "font-semibold text-white" : ""}`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {section.tip && (
                  <div className="chamfer-sm flex items-start gap-3 border border-emerald-700/50 bg-emerald-950/25 p-4 text-sm text-emerald-100">
                    <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                    <p>{section.tip}</p>
                  </div>
                )}
              </section>
            ))}
          </div>

          {/* Shoppable Embedded Product Recommendations */}
          {recommendedProducts.length > 0 && (
            <section className="chamfer-md mt-12 border border-red-700/55 bg-gradient-to-b from-[#141824] to-[#0b0e16] p-6">
              <div className="flex flex-col justify-between gap-3 border-b border-white/[0.1] pb-4 sm:flex-row sm:items-end">
                <div>
                  <p className="font-mono text-[11px] font-bold tracking-[0.2em] text-[#ff4d5e] uppercase">
                    PHỤ TÙNG ĐƯỢC NHẮC ĐẾN TRONG BÀI · 推奨パーツ
                  </p>
                  <h2 className="font-display mt-1 text-xl font-bold text-white">
                    Chọn Nhanh Phụ Tùng Chuẩn Giắc Zin
                  </h2>
                </div>
                <Link
                  href="/build-xe"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300 hover:text-amber-200"
                >
                  <Wrench className="h-3.5 w-3.5" />
                  Ghép thành Combo giảm 5%–10%
                </Link>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {recommendedProducts.map((product) => {
                  const isAdded = addedProductId === product.id;
                  return (
                    <div
                      key={product.id}
                      className="chamfer-sm flex flex-col overflow-hidden border border-white/[0.1] bg-[#12141c]"
                    >
                      <Link
                        href={`/san-pham/${product.slug}`}
                        className="relative block h-36 overflow-hidden bg-black"
                      >
                        <Image
                          src={product.image}
                          alt={product.nameVi}
                          fill
                          sizes="(max-width: 768px) 100vw, 33vw"
                          className="object-cover transition duration-300 hover:scale-105"
                        />
                        <span className="absolute top-2 left-2 bg-black/75 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-300">
                          {product.brand}
                        </span>
                      </Link>
                      <div className="flex flex-1 flex-col p-4">
                        <Link
                          href={`/san-pham/${product.slug}`}
                          className="font-display line-clamp-2 text-sm font-bold text-white hover:text-[#ff4d5e]"
                        >
                          {product.nameVi}
                        </Link>
                        <p className="mt-1 font-mono text-[11px] text-zinc-400">
                          {product.specs.wattage || product.specs.socket || product.specs.origin}
                        </p>
                        <div className="mt-auto pt-3">
                          <p className="font-mono text-base font-bold text-[#ff4d5e]">
                            {formatVnd(product.priceVnd)}
                          </p>
                          <div className="mt-2.5 flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleQuickAdd(product)}
                              className={`chamfer-sm flex flex-1 cursor-pointer items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold transition ${
                                isAdded
                                  ? "bg-emerald-600 text-white"
                                  : "bg-[#e11d2e] text-white hover:bg-[#ff2e43]"
                              }`}
                            >
                              {isAdded ? (
                                <>
                                  <Check className="h-3.5 w-3.5" />
                                  Đã Thêm Vào Giỏ
                                </>
                              ) : (
                                <>
                                  <ShoppingBag className="h-3.5 w-3.5" />
                                  Thêm Vào Giỏ
                                </>
                              )}
                            </button>
                            <Link
                              href={`/san-pham/${product.slug}`}
                              className="chamfer-sm border border-white/[0.12] px-2.5 py-2 text-xs font-semibold text-zinc-300 hover:border-red-400 hover:text-white"
                            >
                              Xem
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* FAQ */}
          {guide.faq.length > 0 && (
            <section className="mt-12">
              <h2 className="font-display flex items-center gap-2 text-xl font-bold text-white">
                <HelpCircle className="h-5 w-5 text-amber-400" />
                Câu Hỏi Thường Gặp
              </h2>
              <div className="mt-4 space-y-3">
                {guide.faq.map((item) => (
                  <div
                    key={item.question}
                    className="chamfer-sm border border-white/[0.09] bg-[#12141c] p-4 sm:p-5"
                  >
                    <h3 className="text-sm font-bold text-amber-200">{item.question}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-zinc-300">{item.answer}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Related Guides */}
          {relatedGuides.length > 0 && (
            <section className="mt-12 border-t border-white/[0.09] pt-8">
              <h2 className="font-display text-lg font-bold text-white">
                Bài Viết Kỹ Thuật Liên Quan
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                {relatedGuides.map((rel) => (
                  <Link
                    key={rel.slug}
                    href={`/cam-nang/${rel.slug}`}
                    className="chamfer-sm group border border-white/[0.09] bg-[#12141c] p-4 transition hover:border-[#ff4d5e]/70"
                  >
                    <p className="font-mono text-[10px] font-bold text-[#ff4d5e] uppercase">
                      {rel.categoryLabel}
                    </p>
                    <h3 className="font-display mt-1.5 line-clamp-2 text-sm font-bold text-white group-hover:text-[#ff4d5e]">
                      {rel.title}
                    </h3>
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-zinc-400 group-hover:text-white">
                      Đọc tiếp <ArrowRight className="h-3 w-3" />
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </article>
      </main>

      <Footer />
    </div>
  );
}
