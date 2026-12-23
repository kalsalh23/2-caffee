"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Category, Product } from "@/lib/types";
import { categoryImage } from "@/lib/menu-config";
import { useFreeProductIds } from "@/lib/subscription";
import ProductCard from "@/components/ProductCard";
import { BagIcon, SearchIcon, StarIcon, InstagramIcon, PhoneIcon, CodeIcon } from "@/components/icons";

export default function MenuPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeCat, setActiveCat] = useState<string>("");

  useEffect(() => {
    const h = decodeURIComponent(window.location.hash.replace("#", ""));
    if (h) setActiveCat(h);
  }, []);
  const freeIds = useFreeProductIds();
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState("");
  const [discountProducts, setDiscountProducts] = useState<{ product: Product; percent: number }[]>([]);
  const [showDevs, setShowDevs] = useState(false);

  useEffect(() => {
    supabase.from("discounts").select("percent,product_ids").eq("active", true).limit(1).then(({ data }) => {
      const d = (data as Array<{ percent: number; product_ids: string[] }>)?.[0];
      if (d?.product_ids?.length) {
        supabase.from("products").select("*, categories(slug)").in("id", d.product_ids).then(({ data: prods }) => {
          setDiscountProducts(((prods as Product[]) ?? []).map((p) => ({ product: p, percent: d.percent })));
        });
      }
    });
  }, []);

  function toggleExpand(slug: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  }

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [catsRes, prodsRes] = await Promise.all([
          supabase.from("categories").select("*").order("sort_order"),
          supabase
            .from("products")
            .select("*, categories(slug)")
            .eq("is_available", true)
            .order("sort_order"),
        ]);
        if (!active) return;
        if (catsRes.error || prodsRes.error) throw new Error("db");
        setCategories(catsRes.data ?? []);
        setProducts(prodsRes.data ?? []);
      } catch {
        if (active) setError("حدث خطأ أثناء تحميل المنيو، جرّب تحديث الصفحة");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const grouped = useMemo(() => {
    return categories
      .map((c) => ({
        category: c,
        items: products.filter((p) => p.category_id === c.id),
      }))
      .filter((g) => g.items.length > 0);
  }, [categories, products]);

  const filteredProducts = useMemo(() => {
    if (!searchQuery.trim()) return products;
    const q = searchQuery.trim().toLowerCase();
    return products.filter(
      (p) =>
        p.name_ar.toLowerCase().includes(q) ||
        p.name_en.toLowerCase().includes(q)
    );
  }, [products, searchQuery]);

  const visible = useMemo(
    () =>
      activeCat
        ? grouped
            .filter((g) => g.category.slug === activeCat)
            .map((g) => ({
              category: g.category,
              items: g.items.filter((p) =>
                filteredProducts.some((fp) => fp.id === p.id)
              ),
            }))
            .filter((g) => g.items.length > 0)
        : grouped.map((g) => ({
            category: g.category,
            items: g.items.filter((p) =>
              filteredProducts.some((fp) => fp.id === p.id)
            ),
          })).filter((g) => g.items.length > 0),
    [grouped, activeCat, filteredProducts]
  );

  return (
    <main className="pb-4">
      {!loading && !error && grouped.length > 0 && (
        <nav className="sticky top-14 z-40 bg-cream/95 backdrop-blur pt-3 pb-2 border-b border-brand-100">
          <div className="mx-auto max-w-3xl px-4">
            <div className="flex gap-2.5 overflow-x-auto no-scrollbar">
              <button
                onClick={() => setActiveCat("")}
                className={`shrink-0 rounded-2xl px-4 py-2.5 text-sm font-extrabold shadow-sm transition-colors press ${
                  activeCat === "" ? "bg-[#3b2a20] text-brand-50" : "bg-white border border-brand-100 text-brand-900"
                }`}
              >
                الكل
              </button>
              {grouped.map(({ category }) => {
                const img = categoryImage(category.slug);
                const on = activeCat === category.slug;
                return (
                  <button
                    key={category.id}
                    onClick={() => setActiveCat(category.slug)}
                    className={`shrink-0 inline-flex items-center gap-2 rounded-2xl p-1.5 pe-3.5 text-sm font-extrabold shadow-sm transition-colors press ${
                      on ? "bg-[#3b2a20] text-brand-50" : "bg-white border border-brand-100 text-brand-900"
                    }`}
                  >
                    {img ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={img} alt="" loading="lazy" className="w-9 h-9 rounded-xl object-cover" />
                    ) : (
                      <span>{category.emoji}</span>
                    )}
                    {category.name_ar}
                  </button>
                );
              })}
            </div>
          </div>
        </nav>
      )}

      {/* Search Bar */}
      {!loading && !error && grouped.length > 0 && (
        <div className="mx-auto max-w-3xl px-4 mt-3">
          <div className="relative">
            <SearchIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث عن مشروب..."
              className="w-full bg-white border border-brand-200 rounded-2xl py-2.5 pr-12 pl-10 text-sm font-medium text-brand-900 placeholder:text-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
              autoComplete="off"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                aria-label="مسح البحث"
                className="absolute left-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-brand-100 text-brand-700 text-xs font-black flex items-center justify-center"
              >
                ✕
              </button>
            )}
          </div>
        </div>
      )}

      {loading && (
        <div className="px-4 mt-6 space-y-6" aria-busy="true">
          {[...Array(3)].map((_, s) => (
            <div key={s}>
              <div className="h-6 w-28 rounded-lg bg-brand-100 animate-pulse mb-3" />
              <div className="grid grid-cols-2 gap-3">
                {[...Array(2)].map((_, i) => (
                  <div key={i} className="h-40 rounded-2xl bg-brand-100 animate-pulse" />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {error && (
        <p className="mx-4 mt-8 text-center text-sm font-bold text-red-600 bg-red-50 rounded-2xl py-3 px-4">{error}</p>
      )}

      {!loading && !error && grouped.length === 0 && (
        <div className="mt-20 text-center px-4">
          <div className="w-20 h-20 mx-auto rounded-3xl bg-brand-100 flex items-center justify-center">
            <BagIcon className="w-9 h-9 text-brand-600" />
          </div>
          <p className="mt-4 font-bold">المنيو فارغ حالياً</p>
        </div>
      )}

      {!loading && !error && (
        <div className="mx-auto max-w-3xl px-4">
          {discountProducts.length > 0 && (
            <section className="mt-6">
              <h2 className="flex items-center gap-1.5 text-lg font-black mb-3">
                <StarIcon className="w-4 h-4 text-green-600" />
                خصومات وعروض
              </h2>
              <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4">
                {discountProducts.map(({ product, percent }) => (
                  <div key={product.id} className="relative w-36 shrink-0">
                    <ProductCard product={product} free={freeIds.has(product.id)} />
                    <span className="absolute top-2 end-2 bg-green-600 text-white text-[10px] font-black px-2 py-0.5 rounded-md z-10">خصم {percent}%</span>
                  </div>
                ))}
              </div>
            </section>
          )}
          {visible.map(({ category, items }) => {
            const isExpanded = expanded.has(category.slug);
            const shown = isExpanded ? items : items.slice(0, 6);
            const hasMore = items.length > 6;
            return (
              <section key={category.id} className="mt-6">
                <div className="mb-3 flex items-center gap-2">
                  <span className="inline-flex items-center gap-2 rounded-full bg-brand-700 text-brand-50 ps-1.5 pe-3.5 py-1 text-xs font-bold shadow-sm shadow-brand-950/10">
                    {categoryImage(category.slug) ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={categoryImage(category.slug)} alt="" loading="lazy" className="w-6 h-6 rounded-full object-cover" />
                    ) : (
                      <span>{category.emoji}</span>
                    )}
                    {category.name_ar}
                  </span>
                  <span className="text-[11px] font-bold text-brand-800/50">{items.length} أصناف</span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {shown.map((p) => (
                    <ProductCard key={p.id} product={p} free={freeIds.has(p.id)} />
                  ))}
                </div>
                {hasMore && (
                  <button
                    onClick={() => toggleExpand(category.slug)}
                    className="mt-3 w-full rounded-2xl bg-brand-900/5 backdrop-blur border border-brand-200/70 text-brand-800 font-extrabold text-sm py-3 active:scale-[.99] transition-transform"
                  >
                    {isExpanded ? "عرض أقل" : `عرض المزيد (${items.length - 6})`}
                  </button>
                )}
              </section>
            );
          })}
        </div>
      )}

      {!loading && !error && (
        <div className="mx-auto max-w-3xl px-4 mt-8 mb-4 flex items-center justify-center gap-3">
          <a href="tel:0986740110" aria-label="اتصل بنا" className="w-11 h-11 rounded-2xl bg-white border border-brand-100 shadow-sm flex items-center justify-center text-brand-700 active:scale-95 transition-transform">
            <PhoneIcon className="w-5 h-5" />
          </a>
          <a href="https://instagram.com/two.qahwa" target="_blank" rel="noopener noreferrer" aria-label="انستغرام" className="w-11 h-11 rounded-2xl bg-white border border-brand-100 shadow-sm flex items-center justify-center text-brand-700 active:scale-95 transition-transform">
            <InstagramIcon className="w-5 h-5" />
          </a>
          <button onClick={() => setShowDevs(true)} aria-label="مطورو التطبيق" className="w-11 h-11 rounded-2xl bg-white border border-brand-100 shadow-sm flex items-center justify-center text-brand-700 active:scale-95 transition-transform">
            <CodeIcon className="w-5 h-5" />
          </button>
        </div>
      )}

      {showDevs && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-950/60 backdrop-blur-sm" onClick={() => setShowDevs(false)}>
          <div className="w-full max-w-sm bg-white rounded-3xl p-6 animate-pop" onClick={(e) => e.stopPropagation()}>
            <div className="w-14 h-14 mx-auto rounded-2xl bg-brand-900 flex items-center justify-center mb-3">
              <CodeIcon className="w-7 h-7 text-brand-50" />
            </div>
            <h3 className="text-lg font-extrabold text-center text-brand-900">مطورو التطبيق</h3>
            <div className="mt-4 space-y-2">
              <div className="flex items-center gap-3 p-3 rounded-2xl bg-brand-50 border border-brand-100">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-600 to-brand-800 flex items-center justify-center text-brand-50 font-extrabold">ق</div>
                <div>
                  <p className="font-extrabold text-sm text-brand-900">قصي مهند الصالح</p>
                  <p className="text-[11px] text-brand-800/60 font-semibold">مطور التطبيق</p>
                  <a href="tel:0952639157" className="text-[11px] font-bold text-brand-700" dir="ltr">0952639157</a>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-2xl bg-brand-50 border border-brand-100">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-600 to-brand-800 flex items-center justify-center text-brand-50 font-extrabold">ب</div>
                <div>
                  <p className="font-extrabold text-sm text-brand-900">براء علي دهبية</p>
                  <p className="text-[11px] text-brand-800/60 font-semibold">مطورة التطبيق</p>
                  <a href="tel:0966333006" className="text-[11px] font-bold text-brand-700" dir="ltr">0966333006</a>
                </div>
              </div>
            </div>
            <button onClick={() => setShowDevs(false)} className="mt-4 w-full text-center text-sm font-bold text-brand-800/60">إغلاق</button>
          </div>
        </div>
      )}
    </main>
  );
}


