"use client";

import Link from "next/link";
import { useState } from "react";
import { Product } from "@/lib/types";
import { formatPrice } from "@/lib/menu-config";
import { PlusIcon, StarIcon } from "./icons";
import Logo from "./Logo";

export default function ProductCard({ product, free = false }: { product: Product; free?: boolean }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <Link
      href={`/product/${product.id}`}
      className="group flex flex-col bg-white rounded-2xl overflow-hidden border border-brand-200/70 shadow-sm shadow-brand-950/5 hover:shadow-lg hover:shadow-brand-950/10 active:scale-[.98] transition-all duration-300 animate-fade-up"
    >
      <div className="relative aspect-[4/3] w-full bg-brand-100 overflow-hidden">
        <span className="absolute inset-0 flex items-center justify-center text-5xl">{product.emoji}</span>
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
          <span className="absolute top-2 start-2 bg-[#3b2a20]/90 text-brand-50 text-[10px] font-bold px-2 py-0.5 rounded-md backdrop-blur">
            الأكثر طلباً
          </span>
        )}
        {free && (
          <span className="absolute top-2 left-2 w-6 h-6 rounded-full bg-amber-400 text-white flex items-center justify-center shadow-md z-10">
            <StarIcon className="w-4 h-4" />
          </span>
        )}
        <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-brand-950/35 to-transparent pointer-events-none" />
        <span className="absolute bottom-1.5 start-1.5 w-6 h-6 rounded-lg bg-white/90 backdrop-blur flex items-center justify-center shadow z-10">
          <Logo size={16} />
        </span>
      </div>

      <div className="flex flex-col flex-1 p-2.5">
        <h3 className="font-extrabold text-[12px] text-brand-900 leading-snug line-clamp-1">{product.name_ar}</h3>
        <p className="text-[9px] text-brand-500 font-medium mt-0.5 line-clamp-1" dir="ltr">{product.name_en}</p>
        <div className="mt-auto pt-1.5 flex items-end justify-between">
          <div className="leading-none">
            {free ? (
              <span className="font-black text-green-600 text-[11px] bg-green-50 rounded-md px-2 py-1">مجاني</span>
            ) : (
              <span className="font-black text-brand-800 text-[11px] bg-brand-100 rounded-md px-2 py-1">{formatPrice(Number(product.base_price))}</span>
            )}
          </div>
          <span className="w-7 h-7 rounded-full border border-brand-300 text-brand-800 flex items-center justify-center group-hover:bg-[#3b2a20] group-hover:text-brand-50 group-hover:border-[#3b2a20] transition-colors">
            <PlusIcon className="w-3.5 h-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}