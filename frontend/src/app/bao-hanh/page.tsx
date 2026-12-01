import type { Metadata } from "next";
import { WarrantyPortalClient } from "@/components/WarrantyPortalClient";
import { fetchCatalogData } from "@/lib/api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tra Cứu Bảo Hành Điện Tử 1-Đổi-1",
  description:
    "Tra cứu thời hạn bảo hành điện tử theo Số điện thoại hoặc Mã đơn hàng, tải Phiếu Bảo Hành PDF và gửi yêu cầu đổi mới 1-đổi-1 / căn chỉnh Laser tại AKARI YOKOCHO.",
};

interface WarrantyPageProps {
  searchParams?: Promise<{ q?: string }>;
}

export default async function WarrantyPage({ searchParams }: WarrantyPageProps) {
  const resolved = searchParams ? await searchParams : {};
  const { products } = await fetchCatalogData();
  return <WarrantyPortalClient products={products} initialQuery={resolved.q ?? ""} />;
}
