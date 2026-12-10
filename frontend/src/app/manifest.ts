import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "AKARI YOKOCHO // 赤灯横丁 — Phụ Tùng & Đèn Ô Tô JDM",
    short_name: "Akari Yokocho",
    description:
      "Cửa hàng phụ tùng ô tô JDM, đèn Bi-LED, Bi-Gầm phá sương 3 nhiệt màu, Bộ Phối Xe Đêm và Bảo Hành Điện Tử 1-Đổi-1.",
    start_url: "/",
    display: "standalone",
    background_color: "#060406",
    theme_color: "#060406",
    orientation: "portrait-primary",
    lang: "vi",
    categories: ["shopping", "automotive", "lifestyle"],
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icons/yokocho-icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
    shortcuts: [
      {
        name: "Build Xe Đêm",
        short_name: "Build Xe",
        description: "Phối cấu hình Bi-LED, Bi-Gầm & tính tải điện 12V",
        url: "/build-xe",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
      },
      {
        name: "Cẩm Nang Độ Đèn",
        short_name: "Cẩm Nang",
        description: "Quy định đăng kiểm 2026 & chọn nhiệt màu Kelvin",
        url: "/cam-nang",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
      },
      {
        name: "Bảo Hành 1-Đổi-1",
        short_name: "Bảo Hành",
        description: "Tra cứu phiếu bảo hành điện tử theo SĐT / mã đơn",
        url: "/bao-hanh",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
      },
      {
        name: "Tài Khoản & Điểm VIP",
        short_name: "Tài Khoản",
        description: "Xem đơn hàng, Wishlist & đổi điểm lấy Voucher",
        url: "/tai-khoan",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
      },
    ],
  };
}
