"use client";

import {
  CalendarDays,
  CarFront,
  CheckCircle2,
  Clock3,
  MapPin,
  MoonStar,
  Sparkles,
  UserCheck,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { fetchBookingSlots, submitInstallationBooking } from "@/lib/api";
import { useCustomerSession } from "@/lib/useCustomerSession";
import type {
  BookingSlotAvailability,
  GarageBranchId,
  InstallationBookingRecord,
  InstallationServiceType,
} from "@/types/autoparts";
import { ScrollRevealStage } from "./ScrollRevealStage";

interface GarageBookingSectionProps {
  prefillOrderCode?: string;
}

export const GARAGE_BRANCH_OPTIONS: Array<{
  id: GarageBranchId;
  name: string;
  address: string;
  highlight: string;
}> = [
  {
    id: "hcm_q7",
    name: "Xưởng Đêm Quận 7",
    address: "88 Nguyễn Thị Thập, Q.7, TP.HCM",
    highlight: "Buồng canh đường cắt Laser 25m",
  },
  {
    id: "hcm_binhthanh",
    name: "Xưởng Bình Thạnh",
    address: "245 Điện Biên Phủ, Bình Thạnh, TP.HCM",
    highlight: "Lắp nhanh Plug & Play 30–60p",
  },
  {
    id: "hn_caugiay",
    name: "Xưởng Cầu Giấy Hà Nội",
    address: "18 Hoàng Quốc Việt, Cầu Giấy, Hà Nội",
    highlight: "Đủ pat CNC & Canbus Nhật–Hàn",
  },
];

export const INSTALLATION_SERVICE_OPTIONS: Array<{
  id: InstallationServiceType;
  label: string;
  duration: string;
  feeNote: string;
}> = [
  {
    id: "bi_led_retrofit",
    label: "Lên Bi-LED Pha Cốt",
    duration: "90 phút",
    feeNote: "Miễn công khi mua tại xưởng",
  },
  {
    id: "bi_fog_install",
    label: "Lắp Bi-Gầm Phá Sương 3000K",
    duration: "45 phút",
    feeNote: "Pat zin chống nước IP68",
  },
  {
    id: "tail_light_plug",
    label: "Đèn Hậu Khói / Còi Plug & Play",
    duration: "30 phút",
    feeNote: "Không cắt dây zin",
  },
  {
    id: "combo_full_night",
    label: "Combo Full Đêm (Pha + Gầm + Hậu)",
    duration: "120 phút",
    feeNote: "Tặng canh tiêu cự Laser",
  },
  {
    id: "beam_alignment",
    label: "Căn Chỉnh Đường Cắt Chống Chói",
    duration: "30 phút",
    feeNote: "Miễn phí cho khách đã mua",
  },
];

function buildNextSevenDays(): Array<{ iso: string; dayLabel: string; shortDate: string }> {
  const weekdayNames = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
  const list: Array<{ iso: string; dayLabel: string; shortDate: string }> = [];
  const base = new Date();
  for (let i = 0; i < 7; i += 1) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    list.push({
      iso: `${yyyy}-${mm}-${dd}`,
      dayLabel: i === 0 ? "Hôm nay" : weekdayNames[d.getDay()],
      shortDate: `${dd}/${mm}`,
    });
  }
  return list;
}

export function GarageBookingSection({ prefillOrderCode }: GarageBookingSectionProps) {
  const { customer, reloadSession } = useCustomerSession();
  const dateOptions = useMemo(() => buildNextSevenDays(), []);

  const [branch, setBranch] = useState<GarageBranchId>("hcm_q7");
  const [serviceType, setServiceType] = useState<InstallationServiceType>("bi_led_retrofit");
  const [bookingDate, setBookingDate] = useState<string>(dateOptions[1]?.iso ?? dateOptions[0].iso);
  const [timeSlot, setTimeSlot] = useState<string>("19:00");
  const [slots, setSlots] = useState<BookingSlotAvailability[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const [draftName, setDraftName] = useState<string | null>(null);
  const [draftPhone, setDraftPhone] = useState<string | null>(null);
  const [draftVehicle, setDraftVehicle] = useState<string | null>(null);
  const [draftOrderCode, setDraftOrderCode] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdBooking, setCreatedBooking] = useState<InstallationBookingRecord | null>(null);

  const defaultVehicle = customer?.garageVehicles?.[0]
    ? `${customer.garageVehicles[0].make} ${customer.garageVehicles[0].model} ${customer.garageVehicles[0].year}`.trim()
    : "";
  const effectiveName = draftName ?? customer?.fullName ?? "";
  const effectivePhone = draftPhone ?? customer?.phone ?? "";
  const effectiveVehicle = draftVehicle ?? defaultVehicle;
  const effectiveOrderCode = draftOrderCode ?? prefillOrderCode ?? "";

  useEffect(() => {
    let cancelled = false;
    setLoadingSlots(true);
    fetchBookingSlots(bookingDate, branch).then((res) => {
      if (cancelled) return;
      setSlots(res.slots);
      setLoadingSlots(false);
      const currentAvailable = res.slots.find((s) => s.timeSlot === timeSlot && s.available);
      if (!currentAvailable) {
        const firstOpen = res.slots.find((s) => s.available);
        if (firstOpen) setTimeSlot(firstOpen.timeSlot);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [bookingDate, branch, timeSlot]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const res = await submitInstallationBooking({
      customerName: effectiveName,
      phone: effectivePhone,
      vehicleInfo: effectiveVehicle,
      garageBranch: branch,
      serviceType,
      bookingDate,
      timeSlot,
      orderCode: effectiveOrderCode.trim() || undefined,
      note: note.trim() || undefined,
    });
    setSubmitting(false);

    if (!res.ok || !res.item) {
      setError(res.error ?? "Đặt lịch lắp đặt thất bại.");
      return;
    }

    setCreatedBooking(res.item);
    setNote("");
    // Refresh live slot availability immediately
    const refreshed = await fetchBookingSlots(bookingDate, branch);
    setSlots(refreshed.slots);
    if (customer) {
      reloadSession();
    }
  }

  const activeBranchMeta =
    GARAGE_BRANCH_OPTIONS.find((b) => b.id === branch) ?? GARAGE_BRANCH_OPTIONS[0];

  return (
    <section
      id="booking"
      className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
    >
      <ScrollRevealStage variant="rise">
        <div className="flex flex-col justify-between gap-2 border-b border-white/[0.1] pb-5 md:flex-row md:items-end">
          <h2 className="font-display border-l-[3px] border-[#e11d2e] pl-3.5 text-2xl font-bold tracking-[-0.02em] text-white sm:text-3xl">
            Đặt lịch lắp đặt
          </h2>
          <p className="font-mono text-xs text-slate-300">
            Tối đa <span className="text-amber-300">2 xe/khoang</span> · Ca{" "}
            <span className="text-sky-300">19:00</span> test đèn tối
          </p>
        </div>
      </ScrollRevealStage>

      <div className="mt-7 grid gap-6 lg:grid-cols-12">
        {/* Left: Branch, Service & Live Slot Picker */}
        <div className="space-y-5 lg:col-span-7">
          {/* 1. Branch Selector */}
          <ScrollRevealStage variant="rise">
            <div className="yokocho-panel rounded-xl p-5">
              <p className="mb-3 flex items-center gap-2 font-mono text-[11px] font-medium tracking-wider text-zinc-400 uppercase">
                <MapPin className="h-3.5 w-3.5 text-[#dc2626]" />
                <span>1. Cơ sở</span>
              </p>
              <div className="grid gap-2.5 sm:grid-cols-3">
                {GARAGE_BRANCH_OPTIONS.map((b) => {
                  const selected = branch === b.id;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setBranch(b.id)}
                      className={`cursor-pointer rounded-lg border p-3 text-left transition ${
                        selected
                          ? "border-[#e11d2e] bg-[#e11d2e]/15"
                          : "border-white/10 bg-[#0a0b0f] hover:border-white/25"
                      }`}
                    >
                      <p className="font-display text-xs font-semibold text-white">{b.name}</p>
                      <p className="mt-1 text-[11px] text-zinc-400">{b.address}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          </ScrollRevealStage>

          {/* 2. Service Type */}
          <ScrollRevealStage variant="rise" delayMs={50}>
            <div className="yokocho-panel rounded-xl p-5">
              <p className="mb-3 flex items-center gap-2 font-mono text-[11px] font-medium tracking-wider text-zinc-400 uppercase">
                <Sparkles className="h-3.5 w-3.5 text-[#dc2626]" />
                <span>2. Hạng mục</span>
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {INSTALLATION_SERVICE_OPTIONS.map((svc) => {
                  const selected = serviceType === svc.id;
                  return (
                    <button
                      key={svc.id}
                      type="button"
                      onClick={() => setServiceType(svc.id)}
                      className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-left transition ${
                        selected
                          ? "border-[#e11d2e] bg-[#e11d2e]/15 text-white"
                          : "border-white/10 bg-[#0a0b0f] text-slate-300 hover:border-white/25"
                      }`}
                    >
                      <span className="text-xs font-medium text-white">{svc.label}</span>
                      <span className="shrink-0 font-mono text-[10px] text-zinc-400">
                        {svc.duration}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </ScrollRevealStage>

          {/* 3. Date & Real-Time Bay Slots */}
          <ScrollRevealStage variant="rise" delayMs={100}>
            <div className="yokocho-panel rounded-xl p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <p className="flex items-center gap-2 font-mono text-[11px] font-medium tracking-wider text-zinc-400 uppercase">
                  <CalendarDays className="h-3.5 w-3.5 text-[#dc2626]" />
                  <span>3. Ngày &amp; giờ</span>
                </p>
                {loadingSlots && (
                  <span className="font-mono text-[10px] text-zinc-500">Đang kiểm tra...</span>
                )}
              </div>

              <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
                {dateOptions.map((d) => {
                  const active = bookingDate === d.iso;
                  return (
                    <button
                      key={d.iso}
                      type="button"
                      onClick={() => setBookingDate(d.iso)}
                      className={`cursor-pointer rounded-md border px-2 py-2 text-center transition ${
                        active
                          ? "border-[#e11d2e] bg-[#e11d2e] text-white"
                          : "border-white/10 bg-[#0a0b0f] text-slate-300 hover:border-white/25"
                      }`}
                    >
                      <span className="block text-[10px] opacity-75">{d.dayLabel}</span>
                      <span className="mt-0.5 block font-mono text-xs font-semibold">{d.shortDate}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-3.5 grid grid-cols-2 gap-2 sm:grid-cols-5">
                {slots.map((slot) => {
                  const isNight = slot.timeSlot === "19:00";
                  const selected = timeSlot === slot.timeSlot && slot.available;
                  return (
                    <button
                      key={slot.timeSlot}
                      type="button"
                      disabled={!slot.available}
                      onClick={() => setTimeSlot(slot.timeSlot)}
                      className={`cursor-pointer rounded-md border p-2 text-center transition disabled:cursor-not-allowed disabled:opacity-40 ${
                        selected
                          ? "border-amber-400 bg-amber-500/15 text-white"
                          : slot.available
                            ? "border-white/10 bg-[#0a0b0f] text-slate-300 hover:border-amber-400/50"
                            : "border-white/[0.06] bg-black/40 text-slate-600"
                      }`}
                    >
                      <div className="flex items-center justify-center gap-1 font-mono text-xs font-semibold">
                        {isNight ? (
                          <MoonStar className="h-3 w-3 text-amber-400" />
                        ) : (
                          <Clock3 className="h-3 w-3 text-zinc-400" />
                        )}
                        <span>{slot.timeSlot}</span>
                      </div>
                      <p
                        className={`mt-1 font-mono text-[10px] ${
                          slot.available ? "text-emerald-400" : "text-zinc-500"
                        }`}
                      >
                        {slot.available ? `Còn ${slot.remainingBays}` : "Hết chỗ"}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </ScrollRevealStage>
        </div>

        {/* Right: Booking Reservation Form */}
        <ScrollRevealStage variant="rise" className="lg:col-span-5">
          <div className="yokocho-panel h-full rounded-xl p-5 sm:p-6">
            {createdBooking ? (
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-emerald-400">
                  <CheckCircle2 className="h-5 w-5" />
                  <h3 className="font-display text-base font-bold text-white">
                    Đã giữ khoang · {createdBooking.bookingCode}
                  </h3>
                </div>

                <div className="space-y-2 rounded-lg border border-white/10 bg-[#09090b] p-4 text-xs">
                  <div className="flex justify-between gap-2">
                    <span className="text-zinc-500">Cơ sở</span>
                    <span className="font-medium text-white">{activeBranchMeta.name}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-zinc-500">Thời gian</span>
                    <span className="font-mono font-medium text-white">
                      {createdBooking.timeSlot} · {createdBooking.bookingDate}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-zinc-500">Dòng xe</span>
                    <span className="font-medium text-white">{createdBooking.vehicleInfo}</span>
                  </div>
                  {createdBooking.orderCode && (
                    <div className="flex justify-between gap-2">
                      <span className="text-zinc-500">Mã đơn</span>
                      <span className="font-mono text-zinc-200">{createdBooking.orderCode}</span>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  {customer && (
                    <Link
                      href="/tai-khoan"
                      className="inline-flex flex-1 items-center justify-center rounded-md border border-white/15 bg-white/[0.04] px-3 py-2 text-xs font-medium text-white hover:bg-white/[0.08]"
                    >
                      Xem trong tài khoản
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => setCreatedBooking(null)}
                    className="flex-1 cursor-pointer rounded-md bg-[#dc2626] px-3 py-2 text-xs font-semibold text-white hover:bg-[#b91c1c]"
                  >
                    Đặt lịch khác
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3 text-xs">
                <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                  <p className="font-display text-sm font-semibold text-white">Thông tin đặt lịch</p>
                  <p className="font-mono text-[11px] text-zinc-400">
                    {timeSlot} · {bookingDate}
                  </p>
                </div>

                {customer && (
                  <div className="rounded-md border border-white/10 bg-[#09090b] p-2.5 text-[11px] text-zinc-300">
                    <div className="flex items-center gap-1.5 font-medium text-white">
                      <UserCheck className="h-3.5 w-3.5 text-emerald-400" />
                      <span>{customer.fullName}</span>
                    </div>
                    {customer.garageVehicles.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {customer.garageVehicles.map((v) => {
                          const label = `${v.make} ${v.model} ${v.year}`.trim();
                          return (
                            <button
                              key={v.id}
                              type="button"
                              onClick={() => setDraftVehicle(label)}
                              className={`inline-flex cursor-pointer items-center gap-1 rounded border px-2 py-0.5 font-mono text-[10px] ${
                                effectiveVehicle === label
                                  ? "border-white bg-white text-zinc-950"
                                  : "border-white/10 bg-white/[0.03] text-zinc-300 hover:border-white/25"
                              }`}
                            >
                              <CarFront className="h-3 w-3" />
                              <span>{label}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-zinc-400">Họ tên *</label>
                    <input
                      required
                      value={effectiveName}
                      onChange={(e) => setDraftName(e.target.value)}
                      placeholder="Minh Quân"
                      className="w-full rounded-md border border-white/10 bg-[#09090b] px-3 py-2 text-white placeholder:text-zinc-600 focus:border-white/30 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-zinc-400">Số điện thoại *</label>
                    <input
                      required
                      type="tel"
                      value={effectivePhone}
                      onChange={(e) => setDraftPhone(e.target.value)}
                      placeholder="0909..."
                      className="w-full rounded-md border border-white/10 bg-[#09090b] px-3 py-2 font-mono text-white placeholder:text-zinc-600 focus:border-white/30 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-zinc-400">Dòng xe &amp; đời xe *</label>
                  <input
                    required
                    value={effectiveVehicle}
                    onChange={(e) => setDraftVehicle(e.target.value)}
                    placeholder="Honda Civic RS 2023"
                    className="w-full rounded-md border border-white/10 bg-[#09090b] px-3 py-2 text-white placeholder:text-zinc-600 focus:border-white/30 focus:outline-none"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-zinc-400">Mã đơn (nếu có)</label>
                    <input
                      value={effectiveOrderCode}
                      onChange={(e) => setDraftOrderCode(e.target.value)}
                      placeholder="YKC-..."
                      className="w-full rounded-md border border-white/10 bg-[#09090b] px-3 py-2 font-mono text-white uppercase placeholder:text-zinc-600 focus:border-white/30 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-zinc-400">Ghi chú</label>
                    <input
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Test 4300K / 6000K..."
                      className="w-full rounded-md border border-white/10 bg-[#09090b] px-3 py-2 text-white placeholder:text-zinc-600 focus:border-white/30 focus:outline-none"
                    />
                  </div>
                </div>

                {error && (
                  <p className="rounded-md border border-red-500/40 bg-red-950/40 px-3 py-2 text-xs text-red-200">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full cursor-pointer rounded-md bg-[#e11d2e] py-2.5 text-xs font-semibold text-white transition hover:bg-[#f43f5e] disabled:opacity-50"
                >
                  {submitting
                    ? "Đang giữ khoang..."
                    : `Xác nhận đặt lịch · ${timeSlot} (${bookingDate.slice(5)})`}
                </button>
              </form>
            )}
          </div>
        </ScrollRevealStage>
      </div>
    </section>
  );
}
