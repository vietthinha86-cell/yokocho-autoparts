import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-white/[0.08] bg-[#09090b] py-14 text-sm text-zinc-400">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          {/* Brand Column */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="font-jp flex h-8 w-8 items-center justify-center rounded-md bg-[#dc2626] text-sm font-black text-white"
              >
                赤
              </span>
              <span className="font-display text-base font-bold tracking-[0.12em] text-white">
                AKARI YOKOCHO
              </span>
            </div>
            <p className="mt-3 max-w-sm text-xs leading-relaxed text-zinc-400">
              Chuyên hệ thống quang học Bi-LED, Bi-Gầm phá sương và phụ tùng ô tô JDM chuẩn giắc zin
              OEM. Bảo hành điện tử 1 đổi 1 tới 36 tháng và căn chỉnh mặt cắt Laser miễn phí.
            </p>
            <div className="mt-4 space-y-1 font-mono text-[11px] text-zinc-500">
              <p>TP.HCM: 88 Nguyễn Thị Thập, Q.7 · 245 Điện Biên Phủ, Bình Thạnh</p>
              <p>Hà Nội: 18 Hoàng Quốc Việt, Cầu Giấy · Mở cửa 09:00 – 21:00</p>
            </div>
          </div>

          {/* Navigation Column */}
          <div>
            <p className="font-mono text-[11px] font-semibold tracking-[0.16em] text-zinc-300 uppercase">
              Danh mục
            </p>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <Link href="/#catalog" className="transition-colors hover:text-white">
                  Sản phẩm &amp; Đèn tăng sáng
                </Link>
              </li>
              <li>
                <Link href="/build-xe" className="transition-colors hover:text-white">
                  Phối cấu hình theo xe
                </Link>
              </li>
              <li>
                <Link href="/#simulator" className="transition-colors hover:text-white">
                  So sánh nhiệt màu mưa đêm
                </Link>
              </li>
              <li>
                <Link href="/cam-nang" className="transition-colors hover:text-white">
                  Cẩm nang kỹ thuật &amp; Đăng kiểm
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Support Column */}
          <div>
            <p className="font-mono text-[11px] font-semibold tracking-[0.16em] text-zinc-300 uppercase">
              Hỗ trợ khách hàng
            </p>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <Link href="/bao-hanh" className="transition-colors hover:text-white">
                  Tra cứu bảo hành 1-đổi-1
                </Link>
              </li>
              <li>
                <Link href="/#booking" className="transition-colors hover:text-white">
                  Đặt lịch lắp đặt tại xưởng
                </Link>
              </li>
              <li>
                <Link href="/#order-lookup" className="transition-colors hover:text-white">
                  Tra cứu đơn hàng
                </Link>
              </li>
              <li>
                <Link href="/tai-khoan" className="transition-colors hover:text-white">
                  Tài khoản &amp; Điểm thành viên
                </Link>
              </li>
              <li>
                <Link href="/admin/login" className="text-zinc-600 transition-colors hover:text-zinc-400">
                  Cổng quản trị nội bộ
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-2 border-t border-white/[0.06] pt-6 text-[11px] text-zinc-500 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Akari Yokocho Automotive Optics. All rights reserved.</p>
          <p className="font-mono">Plug &amp; Play OEM Spec · Electronic Warranty</p>
        </div>
      </div>
    </footer>
  );
}
