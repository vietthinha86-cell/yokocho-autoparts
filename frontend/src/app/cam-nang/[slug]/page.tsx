import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GuideArticleClient } from "@/components/GuideArticleClient";
import { getGuideBySlug, TECHNICAL_GUIDES } from "@/data/guides";
import { fetchCatalogData } from "@/lib/api";
import type { AutoPartProduct } from "@/types/autoparts";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) {
    return { title: "Không tìm thấy bài viết" };
  }

  return {
    title: guide.title,
    description: guide.excerpt,
    openGraph: {
      type: "article",
      title: `${guide.title} | AKARI YOKOCHO`,
      description: guide.excerpt,
      publishedTime: guide.publishedAt,
      modifiedTime: guide.updatedAt,
      images: [guide.heroImage],
    },
    twitter: {
      card: "summary_large_image",
      title: guide.title,
      description: guide.excerpt,
      images: [guide.heroImage],
    },
  };
}

export default async function GuideDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) {
    notFound();
  }

  const catalog = await fetchCatalogData();
  const productById = new Map(catalog.products.map((p) => [p.id, p]));
  const recommendedProducts = guide.recommendedProductIds
    .map((id) => productById.get(id))
    .filter((p): p is AutoPartProduct => Boolean(p));

  const relatedGuides = TECHNICAL_GUIDES.filter((g) => g.slug !== guide.slug).slice(0, 3);
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "http://localhost:3000";

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.title,
    description: guide.excerpt,
    image: `${siteUrl}${guide.heroImage}`,
    datePublished: guide.publishedAt,
    dateModified: guide.updatedAt,
    author: {
      "@type": "Organization",
      name: guide.author,
    },
    publisher: {
      "@type": "Organization",
      name: "AKARI YOKOCHO",
    },
    mainEntityOfPage: `${siteUrl}/cam-nang/${guide.slug}`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <GuideArticleClient
        guide={guide}
        recommendedProducts={recommendedProducts}
        relatedGuides={relatedGuides}
      />
    </>
  );
}
