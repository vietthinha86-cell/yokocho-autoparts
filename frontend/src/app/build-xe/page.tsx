import type { Metadata } from "next";
import { NightBuilderClient } from "@/components/NightBuilderClient";
import {
  fetchCatalogData,
  fetchPublicVouchers,
  fetchSavedBuildByCode,
  fetchSavedBuilds,
} from "@/lib/api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Bộ Phối Cấu Hình Xe Đêm (Night Garage Builder)",
  description:
    "Tự phối bộ đèn Bi-LED, Bi-Gầm 3000K, Đèn Hậu Khói & Đồ Chơi JDM theo đúng dòng xe, tự kiểm tra giắc zin, công suất 12V và chia sẻ link cấu hình tại AKARI YOKOCHO.",
};

interface BuildPageProps {
  searchParams?: Promise<{ code?: string }>;
}

export default async function NightBuilderPage({ searchParams }: BuildPageProps) {
  const resolved = searchParams ? await searchParams : {};
  const [{ products, fitments }, vouchers, communityBuilds, sharedBuild] =
    await Promise.all([
      fetchCatalogData(),
      fetchPublicVouchers(),
      fetchSavedBuilds(),
      resolved.code ? fetchSavedBuildByCode(resolved.code) : Promise.resolve(null),
    ]);

  return (
    <NightBuilderClient
      products={products}
      fitments={fitments}
      vouchers={vouchers}
      initialSharedBuild={sharedBuild}
      communityBuilds={communityBuilds}
    />
  );
}
