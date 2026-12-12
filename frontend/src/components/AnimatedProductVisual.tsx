"use client";

import Image from "next/image";

interface AnimatedProductVisualProps {
  productId: string;
  category: string;
  src: string;
  alt: string;
  kanjiMark?: string;
  sizes: string;
  index?: number;
  variant?: "card" | "modal";
}

export function AnimatedProductVisual({
  src,
  alt,
  sizes,
}: AnimatedProductVisualProps) {
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0c0c0f]">
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        unoptimized={!src.startsWith("/")}
        className="photo-razor object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/15" />
    </div>
  );
}
