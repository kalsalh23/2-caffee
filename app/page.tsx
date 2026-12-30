"use client";

import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Category, Product } from "@/lib/types";
import { categoryImage, storageImage } from "@/lib/menu-config";
import { useFreeProductIds } from "@/lib/subscription";
import ProductCard from "@/components/ProductCard";
import { StarIcon, InstagramIcon, PhoneIcon, CodeIcon, SearchIcon } from "@/components/icons";

export default function HomePage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hero, setHero] = useState<{ title: string; subtitle: string; cta: string; image: string; media_type?: "image" | "video"; video?: string }>({
    title: "أهلاً بيكم في 2 قهوة",
    subtitle: "قهوة مختصة في حماة",
    cta: "اطلب الآن",
    image: "",
  });
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoMuted, setVideoMuted] = useState(true);
  const [slide, setSlide] = useState(0);
  const [dir, setDir] = useState(1);
  const [discountCode, setDiscountCode] = useState<{ code: string; percent: number } | null>(null);
  const [discountProducts, setDiscountProducts] = useState<{ product: Product; percent: number }[]>([]);
  const [ads, setAds] = useState<{ title: string; subtitle: string; cta: string; image: string; link: string; media_type?: "image" | "video"; video?: string }[]>([]);
  const freeIds = useFreeProductIds();
  const [showDevs, setShowDevs] = useState(false);
  const [filterCat, setFilterCat] = useState<string>("");

  const [searchQuery, setSearchQuery] = useState("");

  const slides = [{ ...hero, link: "/" }, ...ads];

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
    supabase.from("ads").select("id,title,image_url,link").eq("active", true).order("sort_order").then(async ({ data }) => {
      const { data: at } = await supabase.from("settings").select("key,value").like("key", "ad_text_%");
      const map: Record<string, { desc?: string; details?: string }> = {};
      for (const r of (at as Array<{ key: string; value: { desc?: string; details?: string } }>) ?? []) map[r.key.replace("ad_text_", "")] = r.value ?? {};
      setAds(((data as Array<{ id: string; title: string | null; image_url: string | null; link: string | null }>) ?? []).map((a) => ({
        title: a.title ?? "إعلان",
        subtitle: map[a.id]?.desc ?? "",
        cta: "اكتشف المزيد",
        image: a.image_url ?? "",
        link: a.link ?? "/",
      })));
    });
  }, []);

  useEffect(() => {
    if (slides.length <= 1) return;
    const t = window.setInterval(() => { setDir(1); setSlide((s) => (s + 1) % slides.length); }, 10000);
    return () => window.clearInterval(t);
  }, [slides.length]);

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
            media_type: data.value.media_type ?? "image",
            video: data.value.video ?? "",
          });
        }
      });
    return () => {
      active = false;
    };
  }, []);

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

  const q = searchQuery.trim().toLowerCase();
  const filteredProducts = q
    ? products.filter((p) => p.name_ar.toLowerCase().includes(q) || (p.name_en ?? "").toLowerCase().includes(q))
    : products;
  const activeCategory = filterCat ? categories.find((c) => c.slug === filterCat) : undefined;
  const catProducts = filterCat && activeCategory ? products.filter((p) => p.category_id === activeCategory.id) : filteredProducts;
  const featured = filteredProducts.filter((p) => p.is_featured);
  const grid = catProducts;

  return (
    <main className="mx-auto max-w-lg px-4 pb-4">
      <section className="mt-3 rounded-3xl bg-gradient-to-bl from-brand-900 via-brand-800 to-brand-600 text-cream relative overflow-hidden [perspective:1200px]">
        <div className="relative h-56">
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
              {s.media_type === "video" && s.video ? (
                <>
                  <video
                    ref={videoRef}
                    src={s.video}
                    className="absolute inset-0 h-full w-full object-cover"
                    autoPlay
                    muted={videoMuted}
                    loop
                    playsInline
                  />
                  <div className="absolute inset-0 bg-gradient-to-bl from-brand-950/85 via-brand-900/70 to-brand-800/60" />
                </>
              ) : s.image ? (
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
              <div className="relative h-full p-6 flex flex-col items-center justify-center text-center gap-3">
                {i === 0 && <p className="text-brand-200 text-sm font-bold">قهوة مختصة في حماة</p>}
                <h1 className="text-3xl md:text-4xl font-extrabold leading-tight whitespace-pre-line line-clamp-2">{s.title}</h1>
                {s.subtitle && <p className="text-base text-brand-100/80 font-bold line-clamp-2 max-w-[90%]">{s.subtitle}</p>}
                {discountCode && (
                  <div className="absolute bottom-3 left-3 inline-flex items-center gap-1 bg-white/15 backdrop-blur rounded-lg px-2 py-1">
                    <span className="text-[9px] font-bold text-brand-200">كود الخصم</span>
                    <span className="font-black text-[11px] text-brand-50 tracking-widest" dir="ltr">{discountCode.code}</span>
                    <span className="text-[9px] font-black text-green-300">{discountCode.percent}%</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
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

        {/* زر كتم/تشغيل صوت الفيديو أسفل الهيرو بالركن الأيمن */}
        {slides[slide]?.media_type === "video" && slides[slide]?.video && (
          <button
            onClick={() => {
              setVideoMuted((prev) => {
                const next = !prev;
                if (videoRef.current) videoRef.current.muted = next;
                return next;
              });
            }}
            className="absolute bottom-4 right-4 z-20 w-10 h-10 rounded-full bg-white/20 backdrop-blur border border-white/30 flex items-center justify-center text-white active:scale-95 transition-all hover:bg-white/30"
            aria-label={videoMuted ? "تشغيل الصوت" : "كتم الصوت"}
          >
            {videoMuted ? (
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <line x1="23" x2="17" y1="9" y2="9" />
                <line x1="23" x2="17" y1="15" y2="15" />
                <line x1="16" x2="22" y1="12" y2="12" />
              </svg>
            ) : (
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <line x1="23" x2="17" y1="9" y2="9" />
                <line x1="23" x2="17" y1="15" y2="15" />
                <line x1="16" x2="22" y1="12" y2="12" />
                <line x1="8" x2="15" y1="3" y2="21" />
              </svg>
            )}
          </button>
        )}

        {/* طاقية رأس السنة أعلى الهيرو بالركن الأيمن */}
        <div className="absolute top-2 right-2 z-20 w-12 h-12 rotate-3 animate-[wiggle_2s_ease-in-out_infinite]">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full text-red-500 drop-shadow">
            <path d="M12 2L8 16H16Z" />
            <circle cx="12" cy="2" r="1.5" fill="currentColor" />
            <path d="M10 6L12 4L14 6" stroke="currentColor" strokeWidth="1.5" />
            <path d="M9 7L12 5L15 7" stroke="currentColor" strokeWidth="1.5" />
            <path d="M8.5 8L12 6L15.5 8" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </div>
      </section>

      {/* أشرطة رأس السنة المتساقطة أسفل الهيرو */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        {[...Array(10)].map((_, i) => (
          <div
            key={i}
            className="absolute w-3 h-1 bg-red-500 rounded-full opacity-80 animate-fall"
            style={{
              left: `${10 + i * 10}%`,
              animationDuration: `${3 + i * 0.8}s`,
              animationDelay: `${i * 0.4}s`,
              width: `${6 + i % 5}px`,
              height: `${3 + i % 3}px`,
              backgroundColor: i % 2 === 0 ? "#ef4444" : "#f59e0b",
            }}
          />
        ))}
      </div>

      {/* Search Bar */}
      {!loading && !error && products.length > 0 && (
        <div className="mx-auto max-w-lg px-4 mt-4">
          <div className="relative">
            <SearchIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث عن مشروب..."
              className="w-full bg-white border border-brand-200 rounded-2xl py-2.5 pr-12 pl-4 text-sm font-medium text-brand-900 placeholder:text-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
              autoComplete="off"
            />
          </div>
        </div>
      )}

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
              <button
                  onClick={() => setFilterCat("")}
                  className={`shrink-0 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-bold border transition-colors ${
                    filterCat === "" ? "bg-[#3b2a20] text-brand-50 border-[#3b2a20]" : "bg-white border-brand-100 text-brand-900 hover:bg-brand-50 shadow-sm shadow-brand-950/5"
                  }`}
                >
                  الكل
                </button>
              {categories.map((c) => {
                const img = categoryImage(c.slug);
                const on = filterCat === c.slug;
                return (
                  <button
                    key={c.id}
                    onClick={() => setFilterCat(c.slug)}
                    className={`shrink-0 inline-flex items-center gap-2 rounded-full px-1.5 pe-4 py-1.5 text-sm font-bold border transition-colors ${
                      on ? "bg-[#3b2a20] text-brand-50 border-[#3b2a20]" : "bg-white border-brand-100 text-brand-900 hover:bg-brand-50 shadow-sm shadow-brand-950/5"
                    }`}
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
                  </button>
                );
              })}
            </div>
          </section>

          {featured.length > 0 && (
            <section className="mt-10">
              <div className="flex items-end justify-between mb-6 px-4">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-8 rounded-full bg-brand-600" />
                  <h2 className="text-xl font-black text-brand-900">الأكثر طلباً</h2>
                </div>
                <p className="text-sm text-brand-500 font-medium">الأصناف الأكثر شعبية بين الزبائن</p>
              </div>
              <div className="grid grid-cols-2 gap-4 px-4">
                {featured.map((p) => (
                  <div key={p.id} className="w-full">
                    <ProductCard product={p} free={freeIds.has(p.id)} />
                  </div>
                ))}
              </div>
            </section>
          )}

<section className="mt-8 space-y-6">
            {(filterCat && activeCategory ? [activeCategory] : categories).map((c) => {
              const items = grid.filter((p) => p.category_id === c.id);
              if (items.length === 0) return null;
              return (
                <div key={c.id}>
                  <h3 className="text-base font-black mb-2 text-brand-900 px-4">{c.name_ar}</h3>
                  <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2 -mx-4 px-4">
                    {items.map((p) => (
                      <div key={p.id} className="w-40 shrink-0">
                        <ProductCard product={p} free={freeIds.has(p.id)} />
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
            {(!filterCat && grid.filter((p) => !p.category_id).length > 0) && (
              <div>
                <h3 className="text-base font-black mb-2 text-brand-900 px-4">أخرى</h3>
                <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2 -mx-4 px-4">
                  {grid.filter((p) => !p.category_id).map((p) => (
                    <div key={p.id} className="w-40 shrink-0">
                      <ProductCard product={p} free={freeIds.has(p.id)} />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          <div className="mt-8 mb-2 flex items-center justify-center gap-3">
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
                    <p className="text-[11px] text-brand-800/60 font-semibold">مطور التطبيق</p>
                    <a href="tel:0966333006" className="text-[11px] font-bold text-brand-700" dir="ltr">0966333006</a>
                    </div>
                  </div>
                </div>
                <button onClick={() => setShowDevs(false)} className="mt-4 w-full text-center text-sm font-bold text-brand-800/60">إغلاق</button>
              </div>
            </div>
          )}
        </>
      )}
      <style>{`
        @keyframes fall {
          0% { transform: translateY(-10vh) rotate(0deg); opacity: 0; }
          10% { opacity: 1; }
          100% { transform: translateY(105vh) rotate(720deg); opacity: 0; }
        }
        @keyframes wiggle {
          0%, 100% { transform: rotate(-3deg); }
          50% { transform: rotate(3deg); }
        }
      `}</style>
    </main>
  );
}

