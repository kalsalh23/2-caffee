"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { getOpeningStatus } from "@/lib/opening-hours";
import { CartItem, Product } from "@/lib/types";
import { extrasFor, formatPrice, sizesFor } from "@/lib/menu-config";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { useFavorites } from "@/context/FavoritesContext";
import { saveOrderRef } from "@/lib/orders";
import { useFreeProductIds } from "@/lib/subscription";
import { awardPointsLevel, deductReplacement } from "@/lib/subscription";
import { BagIcon, CheckIcon, MinusIcon, PlusIcon, HeartIcon, ShareIcon, ArrowLeftIcon } from "@/components/icons";

export default function ProductPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { dispatch, count } = useCart();
  const { user, loading: authLoading, addPoints } = useAuth();
  const { isFav, toggle: toggleFav } = useFavorites();
  const freeIds = useFreeProductIds();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [sizeId, setSizeId] = useState<string>("");
  const [extraIds, setExtraIds] = useState<string[]>([]);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [wizard, setWizard] = useState(0);
  const [wizardType, setWizardType] = useState<"pickup" | "delivery">("pickup");
  const [store, setStore] = useState<{ name: string; phone: string }>({ name: "قهوة 2", phone: "0986740110" });
  const [placing, setPlacing] = useState(false);
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [locating, setLocating] = useState(false);
  const [discount, setDiscount] = useState<{ percent: number; productIds: string[] } | null>(null);

  useEffect(() => {
    supabase.from("discounts").select("percent,product_ids").eq("active", true).limit(1).then(({ data }) => {
      const d = (data as Array<{ percent: number; product_ids: string[] }>)?.[0];
      if (d) setDiscount({ percent: d.percent, productIds: d.product_ids ?? [] });
    });
  }, []);

  useEffect(() => {
    supabase.from("settings").select("value").eq("key", "general").maybeSingle().then(({ data }) => {
      if (data?.value?.name) setStore({ name: data.value.name, phone: data.value.phone ?? "0986740110" });
    });
  }, []);

  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    setLoading(true);
    setError(null);
    (async () => {
      try {
        if (!id || typeof id !== "string") {
          setError("معرف المنتج غير صالح");
          setLoading(false);
          return;
        }
        const controller = new AbortController();
        timer = setTimeout(() => controller.abort(), 15000);
        const res = await supabase
          .from("products")
          .select("*, categories(slug)")
          .eq("id", id)
          .maybeSingle();
        if (!active) return;
        if (timer) clearTimeout(timer);
        if (res.error || !res.data) {
          setError("لم نجد هذا المنتج");
        } else {
          setProduct(res.data as Product);
          const first = sizesFor(res.data.price_mode)[0];
          setSizeId(first ? first.id : "");
        }
      } catch {
        if (!active) return;
        if (timer) clearTimeout(timer);
        setError("تعذر تحميل المنتج، تحقق من اتصالك بالإنترنت");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
      if (timer) clearTimeout(timer);
    };
  }, [id]);

  const sizes = useMemo(() => sizesFor(product?.price_mode ?? ""), [product]);
  const extras = useMemo(() => extrasFor(product?.categories?.slug), [product]);

  const size = sizes.find((s) => s.id === sizeId) ?? null;
  const chosenExtras = extras.filter((e) => extraIds.includes(e.id));

  const unitPrice = product
    ? Number(product.base_price) + (size?.delta ?? 0) + chosenExtras.reduce((s, e) => s + e.price, 0)
    : 0;

  const hasDiscount = !!(discount && product && discount.productIds.includes(product.id));
  const isFree = !!(product && freeIds.has(product.id));
  const finalUnit = isFree ? 0 : hasDiscount ? unitPrice * (1 - discount!.percent / 100) : unitPrice;

  function toggleExtra(exId: string) {
    setExtraIds((prev) => (prev.includes(exId) ? prev.filter((x) => x !== exId) : [...prev, exId]));
  }

  async function handleAddToCart() {
    if (authLoading) return;
    if (!user) {
      setShowAuthPrompt(true);
      return;
    }
    let chargePrice = unitPrice;
    if (isFree) {
      const ok = await deductReplacement(user.phone, product!.id);
      if (!ok) {
        chargePrice = Number(product!.base_price) + (size?.delta ?? 0) + chosenExtras.reduce((s, e) => s + e.price, 0);
        showToast("انتهت الاستبدالات المجانية، تمت الإضافة بالسعر");
      }
    }
    const item: CartItem = {
      key: [product!.id, sizeId, ...extraIds.slice().sort()].join("|"),
      productId: product!.id,
      nameAr: product!.name_ar,
      nameEn: product!.name_en,
      emoji: product!.emoji,
      imageUrl: product!.image_url ?? null,
      size,
      extras: chosenExtras,
      qty,
      unitPrice: chargePrice,
    };
    dispatch({ type: "ADD", item });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2500);
  }

  async function handleOrderNow() {
    const status = await getOpeningStatus();
    if (status.closed) { setToast(status.message); window.setTimeout(() => setToast(null), 5000); return; }
    if (authLoading) return;
    if (!user) {
      setShowAuthPrompt(true);
      return;
    }
    setWizardType("pickup");
    setWizard(1);
  }

  function detectLocation() {
    if (!("geolocation" in navigator)) { showToast("جهازك لا يدعم تحديد الموقع"); return; }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const url = `https://maps.google.com/?q=${lat},${lng}`;
        let place = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&accept-language=ar`, { headers: { Accept: "application/json" } });
          const data = await res.json();
          if (data?.display_name) place = data.display_name;
        } catch {}
        setDeliveryAddress(`${place} — ${url}`);
        setLocating(false);
      },
      () => { setLocating(false); showToast("تعذر تحديد الموقع، اسمح بالصلاحية"); },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }
    );
  }

  async function placeOrder() {
    if (!user || !product || placing) return;
    const status = await getOpeningStatus();
    if (status.closed) { showToast(status.message); return; }
    if (wizardType === "delivery" && !deliveryAddress.trim()) { showToast("فعّل موقعك أولاً"); return; }
    setPlacing(true);
    const orderId = crypto.randomUUID();
    const deliveryFee = wizardType === "delivery" ? 25000 : 0;
    const total = finalUnit * qty + deliveryFee;
    const { error: orderError } = await supabase.from("orders").insert({
      id: orderId,
      customer_name: user.name,
      phone: user.phone,
      order_type: wizardType,
      address: wizardType === "delivery" ? deliveryAddress : null,
      notes: null,
      subtotal: finalUnit * qty,
      delivery_fee: deliveryFee,
      total,
      status: "new",
    });
    if (!orderError) {
      await supabase.from("order_items").insert({
        order_id: orderId,
        product_id: product.id,
        product_name: product.name_ar,
        product_name_en: product.name_en,
        size: size?.label ?? null,
        image_url: product.image_url,
        extras: chosenExtras.map((e) => ({ label: e.label, price: e.price })),
        quantity: qty,
        unit_price: finalUnit,
        line_total: Number((finalUnit * qty).toFixed(2)),
      });
      try {
        const earned = (product.points ?? 0) * qty;
        if (earned > 0) {
          await awardPointsLevel(user.phone, earned);
          addPoints(earned);
        }
      } catch {}

      await supabase.from("sales").insert({ amount: total, type: "order", ref: orderId });
      const today = new Date().toISOString().slice(0, 10);
      const { data: st } = await supabase.from("site_stats").select("orders").eq("day", today).maybeSingle();
      await supabase.from("site_stats").upsert({ day: today, orders: (st?.orders ?? 0) + 1, updated_at: new Date().toISOString() });
      saveOrderRef(orderId);
      setWizard(0);
      dispatch({ type: "REMOVE", key: [product.id, sizeId, ...extraIds.slice().sort()].join("|") });
      router.replace(`/orders/${orderId}`);
    } else {
      setPlacing(false);
      showToast("تعذر إرسال الطلب، حاول مجدداً");
    }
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
      <main className="mx-auto max-w-lg pb-24">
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
      <main className="mx-auto max-w-lg px-4 pb-24">
        <div className="mt-16 text-center">
          <div className="w-20 h-20 mx-auto rounded-full bg-brand-100 flex items-center justify-center">
            <BagIcon className="w-9 h-9 text-brand-600" />
          </div>
          <p className="mt-4 font-bold">{error ?? "لم نجد هذا المنتج"}</p>
            <Link
              href="/"
              className="mt-5 inline-block bg-brand-700 text-brand-50 font-bold text-sm px-6 py-3 rounded-full"
            >
              رجوع للرئيسية
            </Link>
        </div>
      </main>
    );
  }

  const basePrice = Number(product.base_price);
  const hasSizeOptions = sizes.length > 1;
  const hasExtras = extras.length > 0;

  return (
    <main className="mx-auto max-w-lg pb-24">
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

        {/* Points Badge */}
        {product.points && product.points > 0 && (
          <div className="absolute bottom-3 left-3 z-10">
            <div className="inline-flex items-center gap-1.5 bg-brand-950/90 text-amber-300 backdrop-blur-xl rounded-full px-3 py-1.5 shadow-lg shadow-brand-950/40 border border-amber-300/30">
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
              <span className="font-black text-xs tracking-wide">{product.points} نقطة</span>
            </div>
          </div>
        )}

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
              <p className="text-2xl font-black text-brand-700 whitespace-nowrap">{isFree ? "مجاني" : formatPrice(hasDiscount ? finalUnit : basePrice)}</p>
              {isFree && (
                <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-black text-green-700 bg-green-50 rounded-full px-2 py-0.5">
                  مشمول في اشتراكك
                </span>
              )}
              {hasDiscount && !isFree && (
                <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-black text-green-700 bg-green-50 rounded-full px-2 py-0.5">
                  خصم {discount!.percent}%
                </span>
              )}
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
        <div className="mx-auto max-w-lg px-4 pb-[calc(env(safe-area-inset-bottom)+12px)] pt-2">
          <div className="rounded-2xl bg-[#3b2a20] text-brand-50 shadow-2xl shadow-brand-950/40 p-2 flex items-center gap-2">
            <div className="ps-1.5 shrink-0">
              <p className="font-black text-[11px] leading-tight whitespace-nowrap bg-white/10 rounded-md px-2 py-1">{formatPrice(finalUnit * qty)}</p>
            </div>
            <button
              onClick={handleAddToCart}
              className="relative flex-1 inline-flex items-center justify-center gap-1 bg-brand-50 text-brand-950 font-extrabold text-xs rounded-lg py-3.5 active:scale-[.98] transition-transform press"
            >
              <PlusIcon className="w-4 h-4" />
              أضف للسلة
              {count > 0 && (
                <span className="absolute -top-1 -right-1 bg-brand-700 text-brand-50 text-[9px] font-black rounded-full min-w-4 h-4 px-1 inline-flex items-center justify-center">
                  {count}
                </span>
              )}
            </button>
            <button
              onClick={handleOrderNow}
              className="inline-flex items-center justify-center gap-1 bg-green-600 text-white font-extrabold text-xs rounded-lg px-3 py-3.5 shadow-sm shadow-green-950/30 active:scale-[.98] transition-transform press"
            >
              <CheckIcon className="w-4 h-4" />
              اطلب الآن
            </button>
          </div>
        </div>
      </div>

      {wizard > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-950/60 backdrop-blur-sm" onClick={() => !placing && setWizard(0)}>
          <div className="w-full max-w-md bg-white rounded-3xl p-5 animate-pop max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            {wizard === 1 && (
              <div className="space-y-4">
                <h3 className="text-lg font-extrabold text-brand-900 text-center">تأكيد الطلب</h3>
                <div className="rounded-2xl bg-brand-50 border border-brand-100 p-4 space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-brand-800/60 font-semibold">الاسم</span>
                    <span className="font-extrabold text-brand-900">{user?.name}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-brand-800/60 font-semibold">الجوال</span>
                    <span className="font-extrabold text-brand-900" dir="ltr">{user?.phone}</span>
                  </div>
                  <div className="border-t border-dashed border-brand-200 pt-2 flex items-center justify-between">
                    <span className="text-brand-800/60 font-semibold truncate">{qty}× {product.name_ar}{size ? ` — ${size.label}` : ""}</span>
                    <span className="font-black text-brand-700">{formatPrice(finalUnit * qty)}</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <button onClick={() => setWizard(0)} className="rounded-2xl bg-red-50 border border-red-100 text-red-600 font-extrabold text-sm py-3.5 active:scale-95 transition-transform">إلغاء</button>
                  <button onClick={() => setWizard(2)} className="rounded-2xl bg-[#3b2a20] text-brand-50 font-extrabold text-sm py-3.5 active:scale-95 transition-transform">تأكيد</button>
                </div>
              </div>
            )}

            {wizard === 2 && (
              <div className="space-y-4">
                <h3 className="text-lg font-extrabold text-brand-900 text-center">طريقة الاستلام</h3>
                <div className="grid grid-cols-2 gap-3">
                  <button onClick={() => { setWizardType("delivery"); setWizard(3); }} className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-brand-200 bg-white p-6 active:scale-[.99] transition-transform">
                    <span className="font-extrabold text-base text-brand-900">توصيل للمنزل</span>
                    <span className="text-xs font-bold text-brand-600">+ {formatPrice(25000)}</span>
                  </button>
                  <button onClick={() => { setWizardType("pickup"); setWizard(3); }} className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-brand-200 bg-white p-6 active:scale-[.99] transition-transform">
                    <span className="font-extrabold text-base text-brand-900">استلام من المحل</span>
                    <span className="text-xs font-bold text-green-600">مجاني</span>
                  </button>
                </div>
              </div>
            )}

            {wizard === 3 && (
              <div className="space-y-4">
                <h3 className="text-lg font-extrabold text-brand-900 text-center">مراجعة الطلب</h3>
                <div className="rounded-2xl bg-brand-50 border border-brand-100 p-4 flex items-center gap-3">
                  <div className="w-16 h-16 rounded-xl bg-white border border-brand-100 flex items-center justify-center overflow-hidden shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/logo.png" alt="" className="w-full h-full object-contain" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-extrabold text-brand-900 truncate">{store.name}</p>
                    <p className="text-xs text-brand-800/60 font-semibold" dir="ltr">{store.phone}</p>
                  </div>
                </div>
                <div className="rounded-2xl border border-brand-100 p-4 space-y-1.5 text-sm">
                  <div className="flex justify-between font-semibold text-brand-900/80"><span>المجموع الفرعي</span><span>{formatPrice(finalUnit * qty)}</span></div>
                  <div className="flex justify-between font-semibold text-brand-900/80"><span>التوصيل</span><span>{wizardType === "delivery" ? formatPrice(25000) : "مجاني"}</span></div>
                  <div className="flex justify-between font-black text-brand-700 border-t border-dashed border-brand-200 pt-1.5"><span>الإجمالي</span><span>{formatPrice(finalUnit * qty + (wizardType === "delivery" ? 25000 : 0))}</span></div>
                </div>
                {wizardType === "delivery" && !deliveryAddress && (
                  <button onClick={detectLocation} disabled={locating} className="w-full rounded-xl bg-blue-600 text-white font-bold text-xs py-3 active:scale-95 transition-transform disabled:opacity-60">
                    {locating ? "جاري تحديد موقعك..." : "تفعيل الموقع وإرساله مع الطلب"}
                  </button>
                )}
                {deliveryAddress && wizardType === "delivery" && (
                  <p className="text-[11px] font-semibold text-green-700 bg-green-50 border border-green-100 rounded-xl p-2.5">✓ {deliveryAddress}</p>
                )}
                <div className="grid grid-cols-2 gap-3">
                  <button onClick={() => setWizard(0)} disabled={placing} className="rounded-2xl bg-red-50 border border-red-100 text-red-600 font-extrabold text-sm py-3.5 active:scale-95 transition-transform disabled:opacity-50">إلغاء الطلب</button>
                  <button onClick={placeOrder} disabled={placing} className="rounded-2xl bg-green-600 text-white font-extrabold text-sm py-3.5 active:scale-95 transition-transform disabled:opacity-50">{placing ? "..." : "تأكيد الطلب"}</button>
                </div>
              </div>
            )}
          </div>
        </div>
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