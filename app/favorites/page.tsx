"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Product } from "@/lib/types";
import { useFavorites } from "@/context/FavoritesContext";
import ProductCard from "@/components/ProductCard";
import { ArrowLeftIcon, HeartIcon } from "@/components/icons";

export default function FavoritesPage() {
  const router = useRouter();
  const { ids, hydrated, clear } = useFavorites();
  const [products, setProducts] = useState<Product[] | null>(null);

  useEffect(() => {
    if (!hydrated) return;
    let active = true;
    (async () => {
      if (ids.length === 0) {
        setProducts([]);
        return;
      }
      const { data } = await supabase.from("products").select("*, categories(slug)").in("id", ids);
      if (!active) return;
      const map = new Map((data as Product[] ?? []).map((p) => [p.id, p]));
      setProducts(ids.map((id) => map.get(id)).filter(Boolean) as Product[]);
    })();
    return () => {
      active = false;
    };
  }, [ids, hydrated]);

  return (
    <main className="mx-auto max-w-lg px-4 pb-24">
      <div className="mt-2 flex items-center gap-2">
        <button
          onClick={() => router.back()}
          className="w-10 h-10 rounded-2xl bg-white shadow-sm shadow-brand-950/5 border border-brand-100 flex items-center justify-center text-brand-800 active:scale-95 transition-transform"
          aria-label="رجوع"
        >
          <ArrowLeftIcon className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-extrabold">المفضلة</h1>
      </div>

      {!hydrated && <p className="mt-6 text-sm text-brand-800/60 font-bold">جاري التحميل...</p>}

      {hydrated && (products?.length ?? 0) === 0 && (
        <div className="mt-20 text-center">
          <div className="w-24 h-24 mx-auto rounded-full bg-brand-100 flex items-center justify-center">
            <HeartIcon className="w-10 h-10 text-brand-600" />
          </div>
          <h2 className="mt-5 text-lg font-black">لا توجد منتجات في المفضلة</h2>
          <p className="mt-1 text-sm text-brand-800/70 font-bold">اضغط على القلب في صفحة المنتج لإضافته</p>
          <Link href="/menu" className="mt-6 inline-block bg-brand-700 text-brand-50 font-extrabold text-sm px-8 py-3.5 rounded-full active:scale-95 transition-transform">
            تصفح المنيو
          </Link>
        </div>
      )}

      {hydrated && (products?.length ?? 0) > 0 && (
        <>
          <div className="mt-4 flex items-center justify-between">
            <p className="text-sm font-bold text-brand-800/60">{products!.length} منتجات</p>
            <button onClick={clear} className="text-xs font-bold text-red-600 bg-red-50 rounded-lg px-3 py-1.5">مسح الكل</button>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {products!.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </>
      )}
    </main>
  );
}