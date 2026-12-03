"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { Category, Product } from "@/lib/types";
import { categoryImage, storageImage } from "@/lib/menu-config";
import ProductCard from "@/components/ProductCard";
import { PlusIcon, StarIcon, ArrowLeftIcon, ArrowRightIcon } from "@/components/icons";

export default function HomePage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hero, setHero] = useState<{ title: string; subtitle: string; cta: string; image: string }>({
    title: "أهلاً بيكم في 2 قهوة",
    subtitle: "قهوة مختصة في حماة",
    cta: "اطلب الآن",
    image: "",
  });
  const [slide, setSlide] = useState(0);
  const [dir, setDir] = useState(1);
  const [discountCode, setDiscountCode] = useState<{ code: string; percent: number } | null>(null);
  const [discountProducts, setDiscountProducts] = useState<{ product: Product; percent: number }[]>([]);
  const [bestSellers, setBestSellers] = useState<Product[]>([]);
  const scrollerRef = useRef<HTMLDivElement>(null);

  const slides = [{ ...hero, link: "/menu" }];

  useEffect(() => {
    supabase.from("discounts").select("code,percent,product_ids").eq("active", true).limit(1).then(({ data }) => {
      const d = (data as Array<{ code: string; percent: number; product_ids: string[] }>)?.[0];
      if (d?.code) {
        setDiscountCode({ code: d.code, percent: d.percent });
        if (d.product_ids?.length) {
          supabase.from("products").select("*, categories(slug)").in("id", d.product_ids).then(({ data: prods }) => {
            setDiscountProducts(((prods as Product[]) ?? []).map((p) => ({ product: p, percent: d.percent })));
          });
        }
      }
    });
  }, []);

  useEffect(() => {
    if (slides.length <= 1) return;
    const t = window.setInterval(() => { setDir(1); setSlide((s) => (s + 1) % slides.length); }, 10000);
    return () => window.clearInterval(t);
  }, [slides.length]);

  useEffect(() => {
    (async () => {
      const { data: oi } = await supabase.from("order_items").select("product_id,quantity");
      const agg = new Map<string, number>();
      for (const r of (oi as Array<{ product_id: string; quantity: number }>) ?? []) {
        agg.set(r.product_id, (agg.get(r.product_id) ?? 0) + Number(r.quantity));
      }
      const top = [...agg.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10).map((e) => e[0]);
      if (top.length) {
        const { data: prods } = await supabase.from("products").select("*, categories(slug)").in("id", top);
        const map = new Map(((prods as Product[]) ?? []).map((p) => [p.id, p]));
        setBestSellers(top.map((id) => map.get(id)).filter(Boolean) as Product[]);
      }
    })();
  }, []);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el || bestSellers.length === 0) return;
    let dir = 1;
    let raf = 0;
    let last = performance.now();
    const step = (t: number) => {
      const dt = t - last;
      last = t;
      el.scrollLeft += dir * (dt * 0.03);
      const max = el.scrollWidth - el.clientWidth;
      if (el.scrollLeft >= max - 0.5) dir = -1;
      else if (el.scrollLeft <= 0.5) dir = 1;
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [bestSellers.length]);

  useEffect(() => {
    let active = true;
    supabase
      .from("settings")
      .select("value")
      .eq("key", "hero")
      .maybeSingle()
      .then(({ data }) => {
        if (active && data?.value?.title) {
          setHero({
            title: data.value.title ?? "",
            subtitle: data.value.subtitle ?? "",
            cta: data.value.cta ?? "اطلب الآن",
            image: data.value.image ?? "",
          });
        }
      });
    supabase
      .from("ads")
      .select("title,image_url,link")
      .eq("active", true)
      .order("sort_order")
      .then(({ data }) => {
        if (!active) return;
        setAds(
          ((data as Array<{ title: string | null; image_url: string | null; link: string | null }>) ?? []).map((a) => ({
            title: a.title ?? "إعلان",
            subtitle: "",
            cta: "اكتشف المزيد",
            image: a.image_url ?? "",
            link: a.link ?? "/menu",
          }))
        );
      });
    return () => {
      active = false;
    };
  }, []);

  const slides = [{ ...hero, link: "/menu" }, ...ads];

  useEffect(() => {
    if (slides.length <= 1) return;
    const t = window.setInterval(() => setSlide((s) => (s + 1) % slides.length), 10000);
    return () => window.clearInterval(t);
  }, [slides.length]);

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
        if (catsRes.error || prodsRes.error) throw new Error("تعذر تحميل المنيو");
        setCategories(catsRes.data ?? []);
        setProducts(prodsRes.data ?? []);
      } catch {
        if (active) setError("حدث خطأ أثناء تحميل البيانات، جرّب تحديث الصفحة");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const featured = products.filter((p) => p.is_featured);
  const grid = products.slice(0, 8);

  return (
    <main className="mx-auto max-w-lg px-4 pb-4">
      <section className="mt-5 rounded-3xl bg-gradient-to-bl from-brand-900 via-brand-800 to-brand-600 text-cream relative overflow-hidden [perspective:1200px]">
        <div className="relative h-44">
          {slides.map((s, i) => (
            <div
              key={i}
              className={`absolute inset-0 transition-all duration-700 ${i === slide ? "opacity-100 z-10" : "opacity-0 pointer-events-none"}`}
              style={{
                transform:
                  i === slide
                    ? "translateX(0) rotateY(0deg) scale(1)"
                    : dir > 0
                      ? "translateX(-70%) rotateY(35deg) scale(0.9)"
                      : "translateX(70%) rotateY(-35deg) scale(0.9)",
              }}
            >
              {s.image ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={s.image} alt="" className="absolute inset-0 h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-bl from-brand-950/85 via-brand-900/70 to-brand-800/60" />
                </>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={storageImage("cold-brew.jpg")}
                  alt=""
                  className="absolute -bottom-14 -left-14 w-52 h-52 object-cover rounded-full opacity-20 rotate-12 ring-8 ring-white/5 animate-floaty"
                />
              )}
              <div className="relative h-full p-6 flex flex-col justify-center">
                <p className="text-brand-200 text-xs font-bold">{i === 0 ? "قهوة مختصة في حماة" : "إعلان"}</p>
                <h1 className="text-2xl font-extrabold mt-1.5 leading-snug whitespace-pre-line line-clamp-2">{s.title}</h1>
                {s.subtitle && <p className="text-sm text-brand-100/80 mt-2 font-bold line-clamp-1">{s.subtitle}</p>}
                <Link
                  href={s.link}
                  className="mt-4 inline-flex items-center gap-1.5 bg-white text-brand-900 rounded-full px-5 py-2.5 font-extrabold text-sm active:scale-95 transition-transform w-fit"
                >
                  <PlusIcon className="w-4 h-4" />
                  {s.cta}
                </Link>
                {i === 0 && discountCode && (
                  <div className="mt-3 inline-flex items-center gap-2 bg-white/15 backdrop-blur rounded-xl px-3 py-2 w-fit">
                    <span className="text-[10px] font-bold text-brand-200">كود الخصم</span>
                    <span className="font-black text-brand-50 tracking-widest" dir="ltr">{discountCode.code}</span>
                    <span className="text-[10px] font-black text-green-300">{discountCode.percent}%</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
        <button
          onClick={() => { setDir(-1); setSlide((s) => (s - 1 + slides.length) % slides.length); }}
          aria-label="السابق"
          className="absolute top-1/2 -translate-y-1/2 right-2 z-20 w-9 h-9 rounded-full bg-white/90 text-brand-900 flex items-center justify-center shadow active:scale-95"
        >
          <ArrowRightIcon className="w-4 h-4" />
        </button>
        <button
          onClick={() => { setDir(1); setSlide((s) => (s + 1) % slides.length); }}
          aria-label="التالي"
          className="absolute top-1/2 -translate-y-1/2 left-2 z-20 w-9 h-9 rounded-full bg-white/90 text-brand-900 flex items-center justify-center shadow active:scale-95"
        >
          <ArrowLeftIcon className="w-4 h-4" />
        </button>
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => setSlide(i)}
              aria-label={`شريحة ${i + 1}`}
              className={`h-1.5 rounded-full transition-all duration-300 ${i === slide ? "w-5 bg-brand-50" : "w-1.5 bg-brand-50/40"}`}
            />
          ))}
        </div>
      </section>

      {bestSellers.length > 0 && (
        <section className="mt-6">
          <h2 className="flex items-center gap-1.5 text-lg font-black mb-3">
            <StarIcon className="w-4 h-4 text-[#3b2a20]" />
            الأكثر طلباً
          </h2>
          <div ref={scrollerRef} className="flex gap-3 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4">
            {bestSellers.map((p) => (
              <div key={p.id} className="w-36 shrink-0">
                <ProductCard product={p} />
              </div>
            ))}
          </div>
        </section>
      )}

      {discountProducts.length > 0 && (
        <section className="mt-6">
          <h2 className="flex items-center gap-1.5 text-lg font-black mb-3">
            <StarIcon className="w-4 h-4 text-green-600" />
            خصومات وعروض
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {discountProducts.map(({ product, percent }) => (
              <div key={product.id} className="relative">
                <ProductCard product={product} />
                <span className="absolute top-2 end-2 bg-green-600 text-white text-[10px] font-black px-2 py-0.5 rounded-md z-10">
                  خصم {percent}%
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {loading && (
        <div className="mt-8 space-y-4" aria-busy="true">
          <div className="h-7 w-32 rounded-xl bg-brand-100 animate-pulse" />
          <div className="flex gap-2.5">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-10 w-24 rounded-full bg-brand-100 animate-pulse" />
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-56 rounded-3xl bg-brand-100 animate-pulse" />
            ))}
          </div>
        </div>
      )}

      {error && (
        <p className="mt-8 text-center text-sm font-bold text-red-600 bg-red-50 rounded-2xl py-3 px-4">
          {error}
        </p>
      )}

      {!loading && !error && (
        <>
          <section className="mt-8">
            <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
              {categories.map((c) => {
                const img = categoryImage(c.slug);
                return (
                  <Link
                    key={c.id}
                    href={`/menu#${c.slug}`}
                    className="shrink-0 inline-flex items-center gap-2 bg-white border border-brand-100 shadow-sm shadow-brand-950/5 rounded-full ps-1.5 pe-4 py-1.5 text-sm font-bold text-brand-900 hover:bg-brand-50 transition-colors"
                  >
                    {img ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={img}
                        alt=""
                        loading="lazy"
                        className="w-8 h-8 rounded-full object-cover"
                      />
                    ) : (
                      <span className="text-base">{c.emoji}</span>
                    )}
                    {c.name_ar}
                  </Link>
                );
              })}
            </div>
          </section>

          {featured.length > 0 && (
            <section className="mt-8">
              <h2 className="flex items-center gap-1.5 text-lg font-black mb-3">
                <StarIcon className="w-4 h-4 text-brand-600" />
                الأكثر طلباً
              </h2>
              <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2 -mx-4 px-4">
                {featured.map((p) => (
                  <div key={p.id} className="w-40 shrink-0">
                    <ProductCard product={p} />
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="mt-8">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-black">استكشف المنيو</h2>
              <Link href="/menu" className="text-sm font-bold text-brand-700 bg-brand-900/5 backdrop-blur border border-brand-200/70 rounded-full px-3 py-1.5">
                عرض الكل
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {grid.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        </>
      )}
    </main>
  );
}
