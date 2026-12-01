"use client";

import Link from "next/link";
import { useState } from "react";
import { Product } from "@/lib/types";
import { formatPrice } from "@/lib/menu-config";
import { PlusIcon, StarIcon } from "./icons";

export default function ProductCard({ product }: { product: Product }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <Link
      href={`/product/${product.id}`}
      className="group block bg-white rounded-2xl p-2.5 shadow-sm shadow-brand-950/5 border border-brand-100/70 hover:-translate-y-1 hover:shadow-xl hover:shadow-brand-950/10 active:scale-[.97] transition-all duration-300 animate-fade-up"
    >
      <div className="relative aspect-[4/3] rounded-xl bg-gradient-to-br from-brand-100 via-brand-50 to-brand-200 flex items-center justify-center overflow-hidden">
        <span className="text-5xl drop-shadow-sm transition-transform duration-300 group-hover:scale-110">{product.emoji}</span>
        {product.image_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.image_url}
            alt={product.name_ar}
            loading="lazy"
            onLoad={() => setLoaded(true)}
            className={`absolute inset-0 h-full w-full object-cover transition-all duration-500 group-hover:scale-105 ${loaded ? "opacity-100" : "opacity-0"}`}
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
        )}
        {product.is_featured && (
          <span className="absolute top-1.5 start-1.5 inline-flex items-center gap-1 bg-brand-900/85 text-brand-50 text-[10px] font-bold px-2 py-0.5 rounded-full">
            <StarIcon className="w-2.5 h-2.5" />
            الأكثر طلباً
          </span>
        )}
      </div>
      <h3 className="mt-2 font-extrabold text-sm leading-snug text-ink line-clamp-1">
        {product.name_ar}
      </h3>
      <p className="text-[11px] text-brand-800/60 line-clamp-1 mt-0.5">{product.name_en}</p>
      <div className="mt-1.5 flex items-center justify-between">
        <span className="text-brand-700 font-extrabold text-sm">
          {formatPrice(Number(product.base_price))}
        </span>
        <span className="w-7 h-7 rounded-full bg-brand-700 text-brand-50 flex items-center justify-center shadow-sm shadow-brand-700/30 group-hover:bg-brand-600 transition-colors">
          <PlusIcon className="w-3.5 h-3.5" />
        </span>
      </div>
    </Link>
  );
}
