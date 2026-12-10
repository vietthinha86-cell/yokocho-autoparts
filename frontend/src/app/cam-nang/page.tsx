import type { Metadata } from "next";
import { GuidesIndexClient } from "@/components/GuidesIndexClient";
import { TECHNICAL_GUIDES } from "@/data/guides";

export const metadata: Metadata = {
  title: "Cẩm Nang Độ Đèn, Đăng Kiểm 2026 & Kỹ Thuật JDM",
  description:
    "Kho kiến thức thực chiến từ Akari Yokocho: quy định đăng kiểm độ đèn 2026, chọn nhiệt màu Bi-LED 3000K/4300K/6000K, giữ chóa zin H4 và nâng cấp phanh 4-piston.",
  openGraph: {
    title: "Cẩm Nang Độ Đèn & Kỹ Thuật Ô Tô JDM | AKARI YOKOCHO",
    description:
      "Hướng dẫn đăng kiểm độ đèn 2026, so sánh nhiệt màu 3000K/4300K/6000K và gợi ý phụ tùng lắp giắc zin theo xe.",
    images: ["/images/build-civic-night.jpg"],
  },
};

export default function GuidesIndexPage() {
  return <GuidesIndexClient guides={TECHNICAL_GUIDES} />;
}
