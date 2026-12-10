import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-white/[0.08] bg-[#09090b] py-12 text-xs text-zinc-400">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="font-jp flex h-7 w-7 items-center justify-center rounded-md bg-[#dc2626] text-xs font-black text-white"
              >
                赤
              </span>
              <span className="font-display text-sm font-bold tracking-[0.12em] text-white">
                AKARI YOKOCHO
              </span>
            </div>
            <p className="mt-2.5 text-zinc-400">
              Quang học Bi-LED &amp; Phụ tùng ô tô JDM · Bảo hành điện tử 36 tháng.
            </p>
            <div className="mt-3 space-y-1 font-mono text-[11px] text-zinc-500">
              <p>TP.HCM: 88 Nguyễn Thị Thập, Q.7 · 245 Điện Biên Phủ, Bình Thạnh</p>
              <p>Hà Nội: 18 Hoàng Quốc Việt, Cầu Giấy · 09:00 – 21:00</p>
            </div>
          </div>

          <div>
            <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-zinc-300 uppercase">
              Danh mục
            </p>
            <ul className="mt-2.5 space-y-1.5">
              <li>
                <Link href="/#catalog" className="hover:text-white">
                  Sản phẩm
                </Link>
              </li>
              <li>
                <Link href="/build-xe" className="hover:text-white">
                  Phối xe
                </Link>
              </li>
              <li>
                <Link href="/#simulator" className="hover:text-white">
                  Thử ánh sáng
                </Link>
              </li>
              <li>
                <Link href="/cam-nang" className="hover:text-white">
                  Cẩm nang
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-zinc-300 uppercase">
              Hỗ trợ
            </p>
            <ul className="mt-2.5 space-y-1.5">
              <li>
                <Link href="/bao-hanh" className="hover:text-white">
                  Bảo hành 1-1
                </Link>
              </li>
              <li>
                <Link href="/#booking" className="hover:text-white">
                  Đặt lịch xưởng
                </Link>
              </li>
              <li>
                <Link href="/#order-lookup" className="hover:text-white">
                  Tra đơn hàng
                </Link>
              </li>
              <li>
                <Link href="/tai-khoan" className="hover:text-white">
                  Tài khoản
                </Link>
              </li>
              <li>
                <Link href="/admin/login" className="text-zinc-600 hover:text-zinc-400">
                  Quản trị
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col justify-between gap-2 border-t border-white/[0.06] pt-5 text-[11px] text-zinc-500 sm:flex-row">
          <p>© {new Date().getFullYear()} Akari Yokocho Automotive Optics.</p>
          <p className="font-mono">OEM Plug &amp; Play · Electronic Warranty</p>
        </div>
      </div>
    </footer>
  );
}
