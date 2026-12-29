"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { getOpeningStatus } from "@/lib/opening-hours";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { formatPrice, DELIVERY_FEE } from "@/lib/menu-config";
import { saveOrderRef } from "@/lib/orders";
import { awardPointsLevel } from "@/lib/subscription";
import PageHeader from "@/components/PageHeader";
import { BagIcon, CartIcon, CheckIcon, MapPinIcon, UserIcon, PhoneIcon } from "@/components/icons";

export default function CheckoutPage() {
  const { items, subtotal, hydrated, dispatch } = useCart();
  const { user, loading: authLoading, addPoints } = useAuth();
  const router = useRouter();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [orderType, setOrderType] = useState<"pickup" | "delivery">("pickup");
  const [address, setAddress] = useState("");
  const [addressDetails, setAddressDetails] = useState("");
  const [mapsUrl, setMapsUrl] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [closedPopup, setClosedPopup] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const deliveryFee = orderType === "delivery" ? DELIVERY_FEE : 0;
  const total = subtotal + deliveryFee;

  useEffect(() => {
    if (user && !authLoading) {
      setName(user.name);
      setPhone(user.phone);
    }
  }, [user, authLoading]);

  if (!hydrated || authLoading) {
    return (
      <main className="mx-auto max-w-lg px-4 pb-40">
        <PageHeader title="إتمام الطلب" />
        <div className="mt-6 space-y-3" aria-busy="true">
          <div className="h-40 rounded-3xl bg-brand-100 animate-pulse" />
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="mx-auto max-w-lg px-4 pb-40">
        <PageHeader title="إتمام الطلب" />
        <div className="mt-20 text-center">
          <div className="w-24 h-24 mx-auto rounded-full bg-brand-100 flex items-center justify-center">
            <CartIcon className="w-10 h-10 text-brand-600" />
          </div>
          <h2 className="mt-5 text-lg font-black">يجب تسجيل الدخول أولاً</h2>
          <p className="mt-1 text-sm text-brand-800/70 font-bold">لتتمكن من إتمام الطلب</p>
          <div className="mt-6 flex gap-3 justify-center">
            <button onClick={() => router.push("/login")} className="bg-brand-700 text-brand-50 font-bold text-sm px-6 py-3 rounded-full">
              تسجيل دخول
            </button>
            <button onClick={() => router.push("/signup")} className="bg-white border border-brand-100 text-brand-900 font-bold text-sm px-6 py-3 rounded-full">
              إنشاء حساب
            </button>
          </div>
        </div>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="mx-auto max-w-lg px-4 pb-40">
        <PageHeader title="إتمام الطلب" />
        <div className="mt-20 text-center">
          <div className="w-24 h-24 mx-auto rounded-full bg-brand-100 flex items-center justify-center">
            <CartIcon className="w-10 h-10 text-brand-600" />
          </div>
          <p className="mt-4 font-bold">ما فيه شي في السلة</p>
          <button onClick={() => router.push("/")} className="mt-5 bg-brand-700 text-brand-50 font-bold text-sm px-6 py-3 rounded-full">
            تصفح المنتجات
          </button>
        </div>
      </main>
    );
  }

  function detectLocation() {
    setLocError(null);
    if (!("geolocation" in navigator)) {
      setLocError("جهازك لا يدعم تحديد الموقع");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const url = `https://maps.google.com/?q=${lat},${lng}`;
        let place = `إحداثيات: ${lat.toFixed(5)}، ${lng.toFixed(5)}`;
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&accept-language=ar`,
            { headers: { Accept: "application/json" } }
          );
          const data = await res.json();
          if (data?.display_name) place = data.display_name;
        } catch {
        }
        setAddress(`${place} — ${url}`);
        setMapsUrl(url);
        setLocating(false);
      },
      (err) => {
        setLocating(false);
        setLocError(
          err.code === err.PERMISSION_DENIED
            ? "لم يتم السماح بالوصول للموقع — اسمح بصلاحية الموقع من المتصفح ثم أعد المحاولة"
            : "تعذر تحديد الموقع، تأكد من تشغيل خدمة الموقع وجرّب مرة ثانية"
        );
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }
    );
  }

  async function submit() {
    setError(null);
    const status = await getOpeningStatus();
    if (status.closed) {
      setClosedPopup(status.message);
      window.setTimeout(() => setClosedPopup(null), 5000);
      return;
    }
    if (!name.trim()) return setError("اكتب اسمك أولاً");
    if (!/^[\d+\s-]{9,15}$/.test(phone.trim())) return setError("أدخل رقم جوال صحيح");
    if (orderType === "delivery" && !address.trim())
      return setError("حدد موقعك تلقائياً أولاً حتى نوصلك");

    setSubmitting(true);
    try {
      const orderId = crypto.randomUUID();

      const { error: orderError } = await supabase.from("orders").insert({
        id: orderId,
        customer_name: name.trim(),
        phone: phone.trim(),
        order_type: orderType,
        address:
          orderType === "delivery"
            ? [address.trim(), addressDetails.trim()].filter(Boolean).join(" — ")
            : null,
        notes: notes.trim() || null,
        subtotal,
        delivery_fee: deliveryFee,
        total,
        status: "new",
      });

      if (orderError) throw orderError;

      const { error: itemsError } = await supabase.from("order_items").insert(
        items.map((i) => ({
          order_id: orderId,
          product_id: i.productId,
          product_name: i.nameAr,
          product_name_en: i.nameEn,
          size: i.size?.label ?? null,
          image_url: i.imageUrl,
          extras: i.extras.map((e) => ({ label: e.label, price: e.price })),
          quantity: i.qty,
          unit_price: i.unitPrice,
          line_total: Number((i.unitPrice * i.qty).toFixed(2)),
        }))
      );

      if (itemsError) throw itemsError;

      try {
        const { data: prods } = await supabase.from("products").select("id,points").in("id", items.map((i) => i.productId));
        const pointMap = new Map<string, number>(((prods as Array<{ id: string; points: number }>) ?? []).map((p) => [p.id, p.points]));
        const earned = items.reduce((sum, i) => sum + (pointMap.get(i.productId) ?? 0) * i.qty, 0);
        if (earned > 0) {
          await awardPointsLevel(phone.trim(), earned);
          addPoints(earned);
        }
      } catch {}

      await supabase.from("sales").insert({ amount: total, type: "order", ref: orderId });
      const today = new Date().toISOString().slice(0, 10);
      const { data: st } = await supabase.from("site_stats").select("orders").eq("day", today).maybeSingle();
      await supabase.from("site_stats").upsert({ day: today, orders: (st?.orders ?? 0) + 1, updated_at: new Date().toISOString() });

      saveOrderRef(orderId);
      dispatch({ type: "CLEAR" });
      router.replace(`/orders/${orderId}`);
    } catch {
      setError("تعذر إرسال الطلب، تأكد من اتصالك وجرّب مرة ثانية");
      setSubmitting(false);
    }
  }

  const inputCls =
    "w-full rounded-2xl border border-brand-100 bg-white px-4 py-3 text-sm font-semibold placeholder:text-brand-800/40 focus:outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100";

  return (
    <>
    {closedPopup && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
        <div className="bg-white rounded-2xl px-6 py-4 text-center font-bold text-brand-900 shadow-xl">
          {closedPopup}
        </div>
      </div>
    )}
    <main className="mx-auto max-w-lg px-4 pb-24">
      <PageHeader title="إتمام الطلب" />

      <section className="mt-2">
        <h2 className="font-black text-sm mb-2.5">طريقة الاستلام</h2>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => setOrderType("pickup")}
            className={`flex items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-bold border transition-colors ${
              orderType === "pickup" ? "bg-brand-700 text-brand-50 border-brand-700" : "bg-white border-brand-100 text-brand-900"
            }`}
          >
            <BagIcon className="w-4 h-4" />
            استلام من الفرع
          </button>
          <button
            onClick={() => setOrderType("delivery")}
            className={`flex items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-bold border transition-colors ${
              orderType === "delivery" ? "bg-brand-700 text-brand-50 border-brand-700" : "bg-white border-brand-100 text-brand-900"
            }`}
          >
            <MapPinIcon className="w-4 h-4" />
            توصيل ({formatPrice(DELIVERY_FEE)})
          </button>
        </div>
      </section>

      <section className="mt-5 space-y-3">
        <div>
          <label className="block text-xs font-bold text-brand-800/70 mb-1.5">الاسم</label>
          <div className="relative">
            <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-800/40" aria-hidden="true" />
            <input
              className={`${inputCls} pl-12`}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="مثال: عبدالله"
              maxLength={60}
              autoComplete="name"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold text-brand-800/70 mb-1.5">رقم الجوال</label>
          <div className="relative">
            <PhoneIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-800/40" aria-hidden="true" />
            <input
              className={`${inputCls} pl-12`}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="05xxxxxxxx"
              inputMode="tel"
              dir="ltr"
              maxLength={15}
              autoComplete="tel"
            />
          </div>
        </div>
        {orderType === "delivery" && (
          <div>
            <label className="block text-xs font-bold text-brand-800/70 mb-1.5">موقع التوصيل</label>
            <button
              type="button"
              onClick={detectLocation}
              disabled={locating}
              className="w-full rounded-2xl border border-brand-200 bg-white px-4 py-3.5 text-sm font-extrabold text-brand-800 inline-flex items-center justify-center gap-2 active:scale-[.98] transition-transform disabled:opacity-60"
            >
              <MapPinIcon className="w-4 h-4" />
              {locating ? "جاري تحديد موقعك..." : "تحديد موقعي تلقائياً"}
            </button>
            {locError && (
              <p className="mt-2 text-[11px] font-bold text-red-600 bg-red-50 rounded-xl p-2.5">{locError}</p>
            )}
            {address && (
              <div className="mt-2 rounded-2xl bg-brand-50 border border-brand-100 p-3">
                <p className="text-[11px] font-extrabold text-brand-700">✓ تم تحديد موقع التوصيل</p>
                <p className="text-xs font-semibold text-brand-900/80 mt-1 break-words">{address}</p>
                {mapsUrl && (
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] font-bold text-brand-700 underline mt-1 inline-block"
                    dir="ltr"
                  >
                    افتح الموقع على الخريطة
                  </a>
                )}
              </div>
            )}
            <input
              className={`${inputCls} mt-2`}
              value={addressDetails}
              onChange={(e) => setAddressDetails(e.target.value)}
              placeholder="تفاصيل إضافية (اختياري): طابق، بناية، أقرب معلم..."
              maxLength={200}
            />
          </div>
        )}
        <div>
          <label className="block text-xs font-bold text-brand-800/70 mb-1.5">ملاحظات (اختياري)</label>
          <textarea
            className={`${inputCls} h-16 resize-none`}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="مثال: بدون سكر، استلام بعد 10 دقائق..."
            maxLength={300}
          />
        </div>
      </section>

      <section className="mt-5 bg-white border border-brand-100 rounded-3xl p-4 space-y-2.5">
        <h2 className="font-black text-sm mb-1">ملخص الطلب</h2>
        {items.map((i) => (
          <div key={i.key} className="flex justify-between text-xs font-semibold text-brand-900/80 gap-2">
            <span className="truncate">
              {i.nameAr}
              {i.size ? ` — ${i.size.label}` : ""}
              {i.extras.length > 0 ? ` (${i.extras.map((e) => e.label).join("، ")})` : ""}
              {" × "}
              {i.qty}
            </span>
            <span className="whitespace-nowrap">{formatPrice(i.unitPrice * i.qty)}</span>
          </div>
        ))}
        <div className="border-t border-dashed border-brand-200 pt-2.5 space-y-1.5">
          <div className="flex justify-between text-xs font-bold">
            <span className="text-brand-800/70">المجموع الفرعي</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          <div className="flex justify-between text-xs font-bold">
            <span className="text-brand-800/70">التوصيل</span>
            <span>{deliveryFee > 0 ? formatPrice(deliveryFee) : "مجاني"}</span>
          </div>
          <div className="flex justify-between text-sm font-black text-brand-700">
            <span>الإجمالي</span>
            <span>{formatPrice(total)}</span>
          </div>
        </div>
      </section>

      {error && (
        <p className="mt-4 text-center text-sm font-bold text-red-600 bg-red-50 rounded-2xl py-3 px-4">{error}</p>
      )}

      <div className="fixed bottom-0 inset-x-0 z-40">
        <div className="mx-auto max-w-lg px-4 pb-[calc(env(safe-area-inset-bottom)+14px)] pt-2">
          <div className="rounded-3xl bg-brand-900 text-brand-50 shadow-xl shadow-brand-950/25 flex items-center justify-between p-3 ps-5">
            <div>
              <p className="text-[11px] font-semibold text-brand-300">الإجمالي</p>
              <p className="font-black text-lg leading-tight">{formatPrice(total)}</p>
            </div>
            <button
              onClick={submit}
              disabled={submitting}
              className="inline-flex items-center gap-2 bg-white text-brand-900 font-extrabold text-sm rounded-2xl px-6 py-3 active:scale-95 transition-transform disabled:opacity-60"
            >
              {submitting ? (
                "جاري إرسال الطلب..."
              ) : (
                <>
                  <CheckIcon className="w-4 h-4" />
                  تأكيد الطلب
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </main>
    </>
  );
}