"use client";

import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Package,
  Search,
  ShieldCheck,
  Sliders,
  Sparkles,
  User,
  X,
} from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { TECHNICAL_GUIDES } from "@/data/guides";
import { FALLBACK_PRODUCTS, fetchCatalogData, formatVnd } from "@/lib/api";
import { normalizeViText } from "@/lib/smartSearch";
import type { AutoPartProduct } from "@/types/autoparts";

interface CommandItem {
  id: string;
  group: "quick" | "product" | "guide";
  title: string;
  subtitle: string;
  href: string;
  badge?: string;
  image?: string;
  keywords: string;
}

const QUICK_NAV_ITEMS: CommandItem[] = [
  {
    id: "nav-build",
    group: "quick",
    title: "Phối cấu hình xe (Night Builder)",
    subtitle: "Chọn 4 khe đèn · Tự tính tải 12V & giảm giá combo",
    href: "/build-xe",
    badge: "Công cụ",
    keywords: "phoi xe build cau hinh combo",
  },
  {
    id: "nav-simulator",
    group: "quick",
    title: "Mô phỏng ánh sáng mưa đêm",
    subtitle: "So sánh Halogen 35W · 3000K · 4300K · 6000K",
    href: "/#simulator",
    badge: "Quang học",
    keywords: "thu den mo phong anh sang 3000k 4300k 6000k",
  },
  {
    id: "nav-booking",
    group: "quick",
    title: "Đặt lịch lắp đặt tại xưởng",
    subtitle: "Q.7 · Bình Thạnh · Cầu Giấy · Có ca 19:00",
    href: "/#booking",
    badge: "Xưởng",
    keywords: "dat lich lap dat xuong quan 7 ha noi",
  },
  {
    id: "nav-warranty",
    group: "quick",
    title: "Tra cứu & Yêu cầu bảo hành 1-đổi-1",
    subtitle: "Kiểm tra hạn 36 tháng theo SĐT hoặc mã đơn",
    href: "/bao-hanh",
    badge: "Bảo hành",
    keywords: "bao hanh doi moi tra cuu phieu",
  },
  {
    id: "nav-guides",
    group: "quick",
    title: "Cẩm nang độ đèn & Đăng kiểm 2026",
    subtitle: "Kiến thức quang học, chọn nhiệt màu & giữ chóa zin",
    href: "/cam-nang",
    badge: "Blog",
    keywords: "cam nang dang kiem 2026 ky thuat blog",
  },
  {
    id: "nav-account",
    group: "quick",
    title: "Tài khoản, Điểm VIP & Wishlist",
    subtitle: "Đổi điểm lấy Voucher · Lịch sử đơn · Gara xe",
    href: "/tai-khoan",
    badge: "VIP",
    keywords: "tai khoan vip diem voucher wishlist don hang",
  },
];

export const COMMAND_PALETTE_OPEN_EVENT = "yokocho-open-command-palette";

export function openCommandPalette(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(COMMAND_PALETTE_OPEN_EVENT));
  }
}

export function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [products, setProducts] = useState<AutoPartProduct[]>(FALLBACK_PRODUCTS);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const loadedRef = useRef(false);

  const openModal = useCallback(() => {
    setOpen(true);
    setSelectedIndex(0);
    if (!loadedRef.current) {
      loadedRef.current = true;
      fetchCatalogData()
        .then((data) => {
          if (data.products.length > 0) setProducts(data.products);
        })
        .catch(() => {});
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => {
          const next = !prev;
          if (next) openModal();
          return next;
        });
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };

    const onCustomOpen = () => openModal();

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener(COMMAND_PALETTE_OPEN_EVENT, onCustomOpen);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener(COMMAND_PALETTE_OPEN_EVENT, onCustomOpen);
    };
  }, [openModal]);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 20);
    } else {
      setQuery("");
    }
  }, [open]);

  const allItems = useMemo<CommandItem[]>(() => {
    const productItems: CommandItem[] = products.map((p) => ({
      id: `prod-${p.id}`,
      group: "product",
      title: p.nameVi,
      subtitle: `${p.brand} · ${p.specs.wattage ?? p.specs.socket ?? p.sku}`,
      badge: formatVnd(p.priceVnd),
      image: p.image,
      href: `/san-pham/${p.slug}`,
      keywords: `${p.nameVi} ${p.brand} ${p.sku} ${p.oemRef} ${p.compatibleVehicles.join(" ")} ${(p.specs.kelvin ?? []).join(" ")} ${p.specs.socket ?? ""}`,
    }));

    const guideItems: CommandItem[] = TECHNICAL_GUIDES.map((g) => ({
      id: `guide-${g.slug}`,
      group: "guide",
      title: g.title,
      subtitle: `${g.categoryLabel} · ${g.readMinutes} phút đọc`,
      badge: "Cẩm nang",
      href: `/cam-nang/${g.slug}`,
      keywords: `${g.title} ${g.categoryLabel} ${g.excerpt}`,
    }));

    return [...productItems, ...QUICK_NAV_ITEMS, ...guideItems];
  }, [products]);

  const results = useMemo(() => {
    const q = normalizeViText(query.trim());
    if (!q) {
      return [
        ...QUICK_NAV_ITEMS.slice(0, 4),
        ...allItems.filter((i) => i.group === "product").slice(0, 4),
      ];
    }
    const tokens = q.split(/\s+/).filter(Boolean);
    return allItems
      .filter((item) => {
        const hay = normalizeViText(`${item.title} ${item.subtitle} ${item.keywords}`);
        return tokens.every((t) => hay.includes(t));
      })
      .slice(0, 10);
  }, [allItems, query]);

  const safeIndex = Math.min(selectedIndex, Math.max(0, results.length - 1));

  function handleSelect(item: CommandItem) {
    setOpen(false);
    router.push(item.href);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) =>
        results.length > 0 ? (prev - 1 + results.length) % results.length : 0,
      );
    } else if (e.key === "Enter" && results[safeIndex]) {
      e.preventDefault();
      handleSelect(results[safeIndex]);
    }
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 px-4 pt-[12vh] backdrop-blur-md print:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Tìm kiếm nhanh toàn trang"
      onClick={() => setOpen(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
        className="tech-beam-frame w-full max-w-2xl shadow-2xl shadow-black/95"
      >
        <div className="tech-beam-inner overflow-hidden">
          {/* Search Input Bar */}
          <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5">
            <Search className="h-4 w-4 shrink-0 text-[#f43f5e]" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSelectedIndex(0);
              }}
              placeholder="Tìm sản phẩm, dòng xe (Civic, Ranger, H4), đăng kiểm, bảo hành..."
              className="w-full bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Đóng tìm kiếm"
              className="rounded border border-white/15 px-1.5 py-0.5 font-mono text-[10px] text-slate-400 hover:border-white/35 hover:text-white"
            >
              ESC
            </button>
          </div>

          {/* Results List */}
          <div className="max-h-[58vh] overflow-y-auto p-2">
            {results.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-400">
                Không tìm thấy kết quả cho &ldquo;{query}&rdquo;.
              </div>
            ) : (
              <ul className="space-y-1">
                {results.map((item, idx) => {
                  const active = idx === safeIndex;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onMouseEnter={() => setSelectedIndex(idx)}
                        onClick={() => handleSelect(item)}
                        className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition ${
                          active
                            ? "bg-white/[0.08] text-white"
                            : "text-slate-300 hover:bg-white/[0.04]"
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          {item.image ? (
                            <div className="relative h-10 w-12 shrink-0 overflow-hidden rounded border border-white/10 bg-black">
                              <Image
                                src={item.image}
                                alt={item.title}
                                fill
                                sizes="48px"
                                className="object-cover"
                              />
                            </div>
                          ) : (
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-white/10 bg-[#07080c] text-slate-300">
                              {item.group === "guide" ? (
                                <BookOpen className="h-4 w-4 text-sky-300" />
                              ) : item.id === "nav-build" ? (
                                <Sliders className="h-4 w-4 text-amber-300" />
                              ) : item.id === "nav-simulator" ? (
                                <Sparkles className="h-4 w-4 text-sky-300" />
                              ) : item.id === "nav-booking" ? (
                                <CalendarDays className="h-4 w-4 text-[#f43f5e]" />
                              ) : item.id === "nav-warranty" ? (
                                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                              ) : item.id === "nav-account" ? (
                                <User className="h-4 w-4 text-amber-300" />
                              ) : (
                                <Package className="h-4 w-4 text-slate-400" />
                              )}
                            </span>
                          )}

                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-white sm:text-sm">
                              {item.title}
                            </p>
                            <p className="truncate text-[11px] text-slate-400">{item.subtitle}</p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          {item.badge && (
                            <span
                              className={`rounded px-2 py-0.5 font-mono text-[10px] font-semibold ${
                                item.group === "product"
                                  ? "bg-amber-500/15 text-amber-300"
                                  : "bg-white/[0.06] text-slate-300"
                              }`}
                            >
                              {item.badge}
                            </span>
                          )}
                          <ArrowRight
                            className={`h-3.5 w-3.5 transition ${
                              active ? "translate-x-0.5 text-[#f43f5e]" : "text-slate-600"
                            }`}
                          />
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Keyboard Hints Footer */}
          <div className="flex items-center justify-between border-t border-white/[0.08] bg-[#07080c]/80 px-4 py-2 font-mono text-[10px] text-slate-500">
            <div className="flex items-center gap-3">
              <span>↑↓ Chọn</span>
              <span>↵ Mở</span>
              <span>ESC Đóng</span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="inline-flex cursor-pointer items-center gap-1 text-slate-400 hover:text-white"
            >
              <X className="h-3 w-3" /> Đóng
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
