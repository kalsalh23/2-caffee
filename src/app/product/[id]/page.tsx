"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { CartItem, Product } from "@/lib/types";
import { extrasFor, formatPrice, sizesFor } from "@/lib/menu-config";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import PageHeader from "@/components/PageHeader";
import { BagIcon, CheckIcon, MinusIcon, PlusIcon, HeartIcon, ShareIcon, ArrowLeftIcon } from "@/components/icons";

export default function ProductPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { dispatch, count } = useCart();
  const { user, loading: authLoading } = useAuth();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [sizeId, setSizeId] = useState<string>("");
  const [extraIds, setExtraIds] = useState<string[]>([]);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);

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

  if (loading) {
    return (
      <main className="mx-auto max-w-lg px-4 pb-40 pt-16">
        <PageHeader title="تفاصيل المنتج" showBack />
        <div className="mt-4 space-y-4" aria-busy="true">
          <div className="aspect-[4/3] rounded-3xl bg-brand-100 animate-pulse" />
          <div className="h-7 w-40 rounded-lg bg-brand-100 animate-pulse" />
          <div className="h-20 rounded-2xl bg-brand-100 animate-pulse" />
          <div className="grid grid-cols-3 gap-2 animate-pulse">
            <div className="h-12 rounded-2xl bg-brand-100" />
            <div className="h-12 rounded-2xl bg-brand-100" />
            <div className="h-12 rounded-2xl bg-brand-100" />
          </div>
        </div>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="mx-auto max-w-lg px-4 pb-40 pt-16">
        <PageHeader title="تفاصيل المنتج" showBack />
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
    <main className="mx-auto max-w-lg px-4 pb-44 pt-16">
      <PageHeader title={product.name_ar} showBack />

      <div className="relative mt-4">
        <div className="aspect-[4/3] rounded-3xl overflow-hidden bg-gradient-to-br from-brand-100 via-brand-50 to-brand-200 relative">
          <div className="absolute inset-0 flex items-center justify-center text-[8rem] drop-shadow">
            {product.emoji}
          </div>
          {product.image_url && (
            <img
              src={product.image_url}
              alt={product.name_ar}
              className="absolute inset-0 h-full w-full object-cover opacity-90"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = "none";
              }}
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-brand-900/30 via-transparent to-transparent" />

          <div className="absolute top-4 left-4 right-4 flex justify-between items-start">
            <button
              onClick={() => router.back()}
              className="w-10 h-10 rounded-xl bg-white/90 backdrop-blur flex items-center justify-center shadow-lg shadow-brand-950/10 active:scale-95 transition-transform"
              aria-label="رجوع"
            >
              <ArrowLeftIcon className="w-5 h-5 text-brand-900" />
            </button>
            <div className="flex gap-2">
              <button
                className="w-10 h-10 rounded-xl bg-white/90 backdrop-blur flex items-center justify-center shadow-lg shadow-brand-950/10 active:scale-95 transition-transform"
                aria-label="مشاركة"
              >
                <ShareIcon className="w-5 h-5 text-brand-900" />
              </button>
              <button
                className="w-10 h-10 rounded-xl bg-white/90 backdrop-blur flex items-center justify-center shadow-lg shadow-brand-950/10 active:scale-95 transition-transform"
                aria-label="إضافة للمفضلة"
              >
                <HeartIcon className="w-5 h-5 text-brand-900" />
              </button>
            </div>
          </div>
        </div>

        <div className="absolute -bottom-6 left-4 right-4 flex justify-center">
          <div className="bg-white rounded-3xl shadow-2xl shadow-brand-950/15 p-4 w-full max-w-lg">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1">
                <h1 className="text-xl font-extrabold text-brand-900">{product.name_ar}</h1>
                <p className="text-sm text-brand-800/60 font-semibold mt-0.5" dir="ltr">{product.name_en}</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-extrabold text-brand-700">{formatPrice(basePrice)}</p>
                {product.is_featured && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-brand-600 bg-brand-100 rounded-full px-2 py-0.5 mt-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-600" />
                    الأكثر طلباً
                  </span>
                )}
              </div>
            </div>

            {product.description_ar && (
              <p className="mt-3 text-sm leading-relaxed text-brand-900/80 font-medium line-clamp-2">{product.description_ar}</p>
            )}

            {hasSizeOptions && (
              <section className="mt-4">
                <h2 className="font-black text-sm mb-2.5 flex items-center gap-1.5">
                  <BagIcon className="w-4 h-4 text-brand-600" />
                  الحجم
                </h2>
                <div className="grid grid-cols-3 gap-2">
                  {sizes.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => setSizeId(s.id)}
                      className={`relative rounded-2xl py-3 text-sm font-bold border transition-all duration-200 ${
                        sizeId === s.id
                          ? "bg-brand-700 text-brand-50 border-brand-700 shadow-lg shadow-brand-950/20"
                          : "bg-white border-brand-100 text-brand-900 hover:bg-brand-50"
                      }`}
                    >
                      <span className="block text-center">{s.label}</span>
                      <span className="absolute bottom-1 left-1/2 -translate-x-1/2 text-[10px] font-semibold opacity-80">
                        {s.delta > 0 ? `+ ${formatPrice(s.delta)}` : "السعر الأساسي"}
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            )}

            {hasExtras && (
              <section className="mt-4">
                <h2 className="font-black text-sm mb-2.5 flex items-center gap-1.5">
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

            {!hasSizeOptions && !hasExtras && (
              <div className="mt-4 p-3 rounded-2xl bg-brand-50 border border-brand-100 text-center text-sm font-semibold text-brand-800/70">
                لا توجد خيارات إضافية لهذا المنتج
              </div>
            )}

            <section className="mt-4 flex items-center justify-between bg-white border border-brand-100 rounded-2xl p-3">
              <span className="font-bold text-sm text-brand-800/70">الكمية</span>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="إنقاص"
                  className="w-10 h-10 rounded-xl bg-brand-50 border border-brand-100 flex items-center justify-center text-brand-800 active:scale-95 transition-transform"
                >
                  <MinusIcon className="w-5 h-5" />
                </button>
                <span className="w-10 text-center font-extrabold text-lg text-brand-900">{qty}</span>
                <button
                  onClick={() => setQty((q) => Math.min(99, q + 1))}
                  aria-label="زيادة"
                  className="w-10 h-10 rounded-xl bg-brand-700 text-brand-50 flex items-center justify-center active:scale-95 transition-transform"
                >
                  <PlusIcon className="w-5 h-5" />
                </button>
              </div>
            </section>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <button
                onClick={handleAddToCart}
                className="relative inline-flex items-center justify-center gap-2 whitespace-nowrap bg-white text-brand-900 font-extrabold text-sm rounded-2xl px-4 py-3.5 border border-brand-100 shadow-sm shadow-brand-950/5 active:scale-[.98] transition-transform"
              >
                <PlusIcon className="w-5 h-5" />
                أضف للسلة
                {count > 0 && (
                  <span className="absolute -top-1 -right-1 bg-brand-100 text-brand-900 text-[10px] font-black rounded-full min-w-5 h-5 px-1 inline-flex items-center justify-center">
                    {count}
                  </span>
                )}
              </button>
              <button
                onClick={handleOrderNow}
                className="relative inline-flex items-center justify-center gap-2 whitespace-nowrap bg-green-600 text-white font-extrabold text-sm rounded-2xl px-4 py-3.5 shadow-sm shadow-green-950/30 active:scale-[.98] transition-transform"
              >
                <CheckIcon className="w-5 h-5" />
                اطلب الآن
              </button>
            </div>

            <div className="mt-4 pt-4 border-t border-brand-100 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold text-brand-300">الإجمالي</p>
                <p className="font-extrabold text-xl leading-tight text-brand-700 whitespace-nowrap">
                  {formatPrice(unitPrice * qty)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[11px] font-semibold text-brand-300">سعر الوحدة</p>
                <p className="font-extrabold text-lg leading-tight text-brand-700 whitespace-nowrap">
                  {formatPrice(unitPrice)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {added && (
        <Link
          href="/cart"
          className="fixed bottom-24 inset-x-4 max-w-lg mx-auto z-50 flex items-center justify-center gap-2 rounded-full bg-brand-950 text-brand-50 py-3.5 font-bold text-sm shadow-xl animate-[fadeUp_.2s_ease-out]"
        >
          <CheckIcon className="w-4 h-4" />
          تمت الإضافة للسلة — اضغط للعرض
        </Link>
      )}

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