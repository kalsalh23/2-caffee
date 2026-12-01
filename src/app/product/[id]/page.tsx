"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { CartItem, Product } from "@/lib/types";
import { extrasFor, formatPrice, sizesFor } from "@/lib/menu-config";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { useFavorites } from "@/context/FavoritesContext";
import { BagIcon, CheckIcon, MinusIcon, PlusIcon, HeartIcon, ShareIcon, ArrowLeftIcon } from "@/components/icons";

export default function ProductPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { dispatch, count } = useCart();
  const { user, loading: authLoading } = useAuth();
  const { isFav, toggle: toggleFav } = useFavorites();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [sizeId, setSizeId] = useState<string>("");
  const [extraIds, setExtraIds] = useState<string[]>([]);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    (async () => {
      const res = await supabase
        .from("products")
        .select("*, categories(slug)")
        .eq("id", id)
        .maybeSingle();
      if (!active) return;
      if (res.error || !res.data) {
        setError("لم نجد هذا المنتج");
      } else {
        setProduct(res.data as Product);
        const first = sizesFor(res.data.price_mode)[0];
        setSizeId(first ? first.id : "");
      }
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [id]);

  const sizes = useMemo(() => sizesFor(product?.price_mode ?? ""), [product]);
  const extras = useMemo(() => extrasFor(product?.categories?.slug), [product]);

  const size = sizes.find((s) => s.id === sizeId) ?? null;
  const chosenExtras = extras.filter((e) => extraIds.includes(e.id));

  const unitPrice = product
    ? Number(product.base_price) + (size?.delta ?? 0) + chosenExtras.reduce((s, e) => s + e.price, 0)
    : 0;

  function toggleExtra(exId: string) {
    setExtraIds((prev) => (prev.includes(exId) ? prev.filter((x) => x !== exId) : [...prev, exId]));
  }

  function addItemToCart() {
    if (!product) return;
    const item: CartItem = {
      key: [product.id, sizeId, ...extraIds.slice().sort()].join("|"),
      productId: product.id,
      nameAr: product.name_ar,
      nameEn: product.name_en,
      emoji: product.emoji,
      imageUrl: product.image_url ?? null,
      size,
      extras: chosenExtras,
      qty,
      unitPrice,
    };
    dispatch({ type: "ADD", item });
  }

  function handleAddToCart() {
    if (authLoading) return;
    if (!user) {
      setShowAuthPrompt(true);
      return;
    }
    addItemToCart();
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2500);
  }

  function handleOrderNow() {
    if (authLoading) return;
    if (!user) {
      setShowAuthPrompt(true);
      return;
    }
    addItemToCart();
    router.push("/checkout");
  }

  function showToast(m: string) {
    setToast(m);
    window.setTimeout(() => setToast(null), 2000);
  }

  async function share() {
    const url = typeof window !== "undefined" ? window.location.href : "";
    try {
      if (navigator.share) {
        await navigator.share({ title: product?.name_ar ?? "قهوة 2", text: product?.name_ar ?? "", url });
        return;
      }
      await navigator.clipboard.writeText(url);
      showToast("تم نسخ رابط المنتج");
    } catch {
      showToast("تعذر المشاركة");
    }
  }

  function onFav() {
    if (!product) return;
    const wasFav = isFav(product.id);
    toggleFav(product.id);
    showToast(wasFav ? "أُزيل من المفضلة" : "أُضيف للمفضلة");
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-lg pb-32">
        <div className="aspect-[4/3] w-full bg-brand-100 animate-pulse" />
        <div className="px-4 mt-5 space-y-4" aria-busy="true">
          <div className="h-8 w-44 rounded-lg bg-brand-100 animate-pulse" />
          <div className="h-4 w-24 rounded bg-brand-100 animate-pulse" />
          <div className="h-20 rounded-2xl bg-brand-100 animate-pulse" />
          <div className="h-14 rounded-2xl bg-brand-100 animate-pulse" />
        </div>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="mx-auto max-w-lg px-4 pb-32">
        <div className="mt-16 text-center">
          <div className="w-20 h-20 mx-auto rounded-full bg-brand-100 flex items-center justify-center">
            <BagIcon className="w-9 h-9 text-brand-600" />
          </div>
          <p className="mt-4 font-bold">{error ?? "لم نجد هذا المنتج"}</p>
          <Link
            href="/menu"
            className="mt-5 inline-block bg-brand-700 text-brand-50 font-bold text-sm px-6 py-3 rounded-full"
          >
            رجوع للمنيو
          </Link>
        </div>
      </main>
    );
  }

  const basePrice = Number(product.base_price);
  const hasSizeOptions = sizes.length > 1;
  const hasExtras = extras.length > 0;

  return (
    <main className="mx-auto max-w-lg pb-32">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-br from-brand-100 via-brand-50 to-brand-200">
        <div className="absolute inset-0 flex items-center justify-center text-[8rem] drop-shadow">
          {product.emoji}
        </div>
        {product.image_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.image_url}
            alt={product.name_ar}
            className="absolute inset-0 h-full w-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-brand-950/40 via-transparent to-brand-950/10" />

        <div className="absolute top-4 inset-x-4 flex items-center justify-between">
          <button
            onClick={() => router.back()}
            className="w-10 h-10 rounded-2xl bg-white/90 backdrop-blur flex items-center justify-center shadow-lg shadow-brand-950/10 active:scale-95 transition-transform"
            aria-label="رجوع"
          >
            <ArrowLeftIcon className="w-5 h-5 text-brand-900" />
          </button>
          <div className="flex gap-2">
            <button
              onClick={share}
              className="w-10 h-10 rounded-2xl bg-white/90 backdrop-blur flex items-center justify-center shadow-lg shadow-brand-950/10 active:scale-95 transition-transform"
              aria-label="مشاركة"
            >
              <ShareIcon className="w-5 h-5 text-brand-900" />
            </button>
            <button
              onClick={onFav}
              className="w-10 h-10 rounded-2xl bg-white/90 backdrop-blur flex items-center justify-center shadow-lg shadow-brand-950/10 active:scale-95 transition-transform"
              aria-label="إضافة للمفضلة"
            >
              <HeartIcon className={`w-5 h-5 ${isFav(product.id) ? "text-red-500 fill-red-500" : "text-brand-900"}`} />
            </button>
          </div>
        </div>
      </div>

      <div className="px-4 -mt-6 relative">
        <div className="bg-white rounded-3xl shadow-xl shadow-brand-950/10 border border-brand-100 p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <h1 className="text-2xl font-black text-brand-900 leading-tight">{product.name_ar}</h1>
              <p className="text-sm text-brand-800/60 font-semibold mt-1" dir="ltr">{product.name_en}</p>
            </div>
            <div className="text-right shrink-0">
              <p className="text-2xl font-black text-brand-700 whitespace-nowrap">{formatPrice(basePrice)}</p>
              {product.is_featured && (
                <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-brand-700 bg-brand-100 rounded-full px-2 py-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-600" />
                  الأكثر طلباً
                </span>
              )}
            </div>
          </div>

          {product.description_ar && (
            <p className="mt-3 text-sm leading-relaxed text-brand-900/80 font-medium bg-brand-50 border border-brand-100 rounded-2xl p-3.5">
              {product.description_ar}
            </p>
          )}
        </div>
      </div>

      <div className="px-4 mt-4 space-y-4">
        {hasSizeOptions && (
          <section className="bg-white border border-brand-100 rounded-3xl p-4">
            <h2 className="font-black text-sm mb-3 flex items-center gap-1.5 text-brand-900">
              <BagIcon className="w-4 h-4 text-brand-600" />
              الحجم
            </h2>
            <div className="grid grid-cols-3 gap-2">
              {sizes.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSizeId(s.id)}
                  className={`rounded-2xl py-3 px-1 border transition-all duration-200 ${
                    sizeId === s.id
                      ? "bg-brand-700 text-brand-50 border-brand-700 shadow-lg shadow-brand-950/20"
                      : "bg-white border-brand-100 text-brand-900 hover:bg-brand-50"
                  }`}
                >
                  <span className="block text-center text-sm font-bold">{s.label}</span>
                  <span className="mt-0.5 block text-center text-[10px] font-semibold opacity-80">
                    {s.delta > 0 ? `+ ${formatPrice(s.delta)}` : "السعر الأساسي"}
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        {hasExtras && (
          <section className="bg-white border border-brand-100 rounded-3xl p-4">
            <h2 className="font-black text-sm mb-3 flex items-center gap-1.5 text-brand-900">
              <HeartIcon className="w-4 h-4 text-brand-600" />
              إضافات
            </h2>
            <div className="flex flex-wrap gap-2">
              {extras.map((e) => {
                const on = extraIds.includes(e.id);
                return (
                  <button
                    key={e.id}
                    onClick={() => toggleExtra(e.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold border transition-all duration-200 ${
                      on
                        ? "bg-brand-700 text-brand-50 border-brand-700 shadow-lg shadow-brand-950/20"
                        : "bg-white border-brand-100 text-brand-900 hover:bg-brand-50"
                    }`}
                  >
                    {on && <CheckIcon className="w-3.5 h-3.5" />}
                    {e.label}
                    <span className="opacity-75">+ {formatPrice(e.price)}</span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        <section className="bg-white border border-brand-100 rounded-3xl p-3 flex items-center justify-between">
          <span className="font-bold text-sm text-brand-800/70 ps-1">الكمية</span>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              aria-label="إنقاص"
              className="w-9 h-9 rounded-xl bg-brand-50 border border-brand-100 flex items-center justify-center text-brand-800 active:scale-95 transition-transform"
            >
              <MinusIcon className="w-4 h-4" />
            </button>
            <span className="w-8 text-center font-black text-lg text-brand-900">{qty}</span>
            <button
              onClick={() => setQty((q) => Math.min(99, q + 1))}
              aria-label="زيادة"
              className="w-9 h-9 rounded-xl bg-brand-700 text-brand-50 flex items-center justify-center active:scale-95 transition-transform"
            >
              <PlusIcon className="w-4 h-4" />
            </button>
          </div>
        </section>

        {!hasSizeOptions && !hasExtras && (
          <div className="p-3 rounded-2xl bg-brand-50 border border-brand-100 text-center text-sm font-semibold text-brand-800/70">
            لا توجد خيارات إضافية لهذا المنتج
          </div>
        )}
      </div>

      {added && (
        <Link
          href="/cart"
          className="fixed bottom-28 inset-x-4 max-w-lg mx-auto z-50 flex items-center justify-center gap-2 rounded-full bg-brand-950 text-brand-50 py-3.5 font-bold text-sm shadow-xl animate-[fadeUp_.2s_ease-out]"
        >
          <CheckIcon className="w-4 h-4" />
          تمت الإضافة للسلة — اضغط للعرض
        </Link>
      )}

      {toast && (
        <div className="fixed top-20 inset-x-4 max-w-lg mx-auto z-50 rounded-2xl bg-brand-900 text-brand-50 text-sm font-bold py-3 text-center shadow-xl animate-[fadeUp_.2s_ease-out]">
          {toast}
        </div>
      )}

      <div className="fixed bottom-0 inset-x-0 z-40">
        <div className="mx-auto max-w-lg px-4 pb-[calc(env(safe-area-inset-bottom)+14px)] pt-2">
          <div className="rounded-3xl bg-brand-900 text-brand-50 shadow-xl shadow-brand-950/25 p-2.5 ps-4 flex items-center justify-between gap-2">
            <div className="shrink-0">
              <p className="text-[10px] font-semibold text-brand-300">الإجمالي</p>
              <p className="font-black text-lg leading-tight whitespace-nowrap">{formatPrice(unitPrice * qty)}</p>
            </div>
            <div className="flex items-center gap-2 min-w-0">
              <button
                onClick={handleAddToCart}
                className="relative inline-flex items-center justify-center gap-1 whitespace-nowrap bg-white text-brand-900 font-extrabold text-xs rounded-2xl px-3 py-3 active:scale-95 transition-transform"
              >
                <PlusIcon className="w-4 h-4" />
                أضف للسلة
                {count > 0 && (
                  <span className="absolute -top-1 -right-1 bg-brand-100 text-brand-900 text-[10px] font-black rounded-full min-w-5 h-5 px-1 inline-flex items-center justify-center">
                    {count}
                  </span>
                )}
              </button>
              <button
                onClick={handleOrderNow}
                className="inline-flex items-center justify-center gap-1 whitespace-nowrap bg-green-600 text-white font-extrabold text-xs rounded-2xl px-4 py-3 shadow-sm shadow-green-950/30 active:scale-95 transition-transform"
              >
                <CheckIcon className="w-4 h-4" />
                اطلب الآن
              </button>
            </div>
          </div>
        </div>
      </div>

      {showAuthPrompt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-950/60 backdrop-blur-sm" onClick={() => setShowAuthPrompt(false)}>
          <div className="bg-white rounded-3xl p-6 w-full max-w-md animate-[fadeUp_.2s_ease-out]" onClick={(e) => e.stopPropagation()}>
            <div className="w-16 h-16 mx-auto rounded-2xl bg-brand-100 flex items-center justify-center mb-4">
              <BagIcon className="w-8 h-8 text-brand-600" />
            </div>
            <h3 className="text-lg font-extrabold text-center text-brand-900">تسجيل الدخول مطلوب</h3>
            <p className="mt-2 text-center text-sm font-semibold text-brand-800/70">
              يجب تسجيل الدخول لإضافة المنتجات للسلة أو إتمام الطلب
            </p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                onClick={() => { setShowAuthPrompt(false); router.push("/login"); }}
                className="bg-brand-700 text-brand-50 font-extrabold text-sm rounded-2xl py-3 active:scale-[.98] transition-transform"
              >
                تسجيل دخول
              </button>
              <button
                onClick={() => { setShowAuthPrompt(false); router.push("/signup"); }}
                className="bg-white border border-brand-100 text-brand-900 font-extrabold text-sm rounded-2xl py-3 active:scale-[.98] transition-transform"
              >
                إنشاء حساب
              </button>
            </div>
            <button
              onClick={() => setShowAuthPrompt(false)}
              className="mt-3 w-full text-center text-sm font-bold text-brand-800/60"
            >
              ليس الآن
            </button>
          </div>
        </div>
      )}

      <style>{`@keyframes fadeUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}`}</style>
    </main>
  );
}