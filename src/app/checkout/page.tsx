"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { formatPrice, DELIVERY_FEE } from "@/lib/menu-config";
import { saveOrderRef } from "@/lib/orders";
import PageHeader from "@/components/PageHeader";
import { BagIcon, CartIcon, CheckIcon, MapPinIcon, UserIcon, PhoneIcon } from "@/components/icons";

export default function CheckoutPage() {
  const { items, subtotal, hydrated, dispatch } = useCart();
  const { user, loading: authLoading } = useAuth();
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
        <PageHeader title="Ø¥ØªÙ…Ø§Ù… Ø§Ù„Ø·Ù„Ø¨" />
        <div className="mt-6 space-y-3" aria-busy="true">
          <div className="h-40 rounded-3xl bg-brand-100 animate-pulse" />
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="mx-auto max-w-lg px-4 pb-40">
        <PageHeader title="Ø¥ØªÙ…Ø§Ù… Ø§Ù„Ø·Ù„Ø¨" />
        <div className="mt-20 text-center">
          <div className="w-24 h-24 mx-auto rounded-full bg-brand-100 flex items-center justify-center">
            <CartIcon className="w-10 h-10 text-brand-600" />
          </div>
          <h2 className="mt-5 text-lg font-black">ÙŠØ¬Ø¨ ØªØ³Ø¬ÙŠÙ„ Ø§Ù„Ø¯Ø®ÙˆÙ„ Ø£ÙˆÙ„Ø§Ù‹</h2>
          <p className="mt-1 text-sm text-brand-800/70 font-bold">Ù„ØªØªÙ…ÙƒÙ† Ù…Ù† Ø¥ØªÙ…Ø§Ù… Ø§Ù„Ø·Ù„Ø¨</p>
          <div className="mt-6 flex gap-3 justify-center">
            <button
              onClick={() => router.push("/login")}
              className="bg-brand-700 text-brand-50 font-bold text-sm px-6 py-3 rounded-full"
            >
              ØªØ³Ø¬ÙŠÙ„ Ø¯Ø®ÙˆÙ„
            </button>
            <button
              onClick={() => router.push("/signup")}
              className="bg-white border border-brand-100 text-brand-900 font-bold text-sm px-6 py-3 rounded-full"
            >
              Ø¥Ù†Ø´Ø§Ø¡ Ø­Ø³Ø§Ø¨
            </button>
          </div>
        </div>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="mx-auto max-w-lg px-4 pb-40">
        <PageHeader title="Ø¥ØªÙ…Ø§Ù… Ø§Ù„Ø·Ù„Ø¨" />
        <div className="mt-20 text-center">
          <div className="w-24 h-24 mx-auto rounded-full bg-brand-100 flex items-center justify-center">
            <CartIcon className="w-10 h-10 text-brand-600" />
          </div>
          <p className="mt-4 font-bold">Ù…Ø§ ÙÙŠÙ‡ Ø´ÙŠ ÙÙŠ Ø§Ù„Ø³Ù„Ø©</p>
          <button
            onClick={() => router.push("/menu")}
            className="mt-5 bg-brand-700 text-brand-50 font-bold text-sm px-6 py-3 rounded-full"
          >
            ØªØµÙØ­ Ø§Ù„Ù…Ù†ÙŠÙˆ
          </button>
        </div>
      </main>
    );
  }

  function detectLocation() {
    setLocError(null);
    if (!("geolocation" in navigator)) {
      setLocError("Ø¬Ù‡Ø§Ø²Ùƒ Ù„Ø§ ÙŠØ¯Ø¹Ù… ØªØ­Ø¯ÙŠØ¯ Ø§Ù„Ù…ÙˆÙ‚Ø¹");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const url = `https://maps.google.com/?q=${lat},${lng}`;
        let place = `Ø¥Ø­Ø¯Ø§Ø«ÙŠØ§Øª: ${lat.toFixed(5)}, ${lng.toFixed(5)}`;
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&accept-language=ar`,
            { headers: { Accept: "application/json" } }
          );
          const data = await res.json();
          if (data?.display_name) place = data.display_name;
        } catch {
        }
        setAddress(`${place} â€” ${url}`);
        setMapsUrl(url);
        setLocating(false);
      },
      (err) => {
        setLocating(false);
        setLocError(
          err.code === err.PERMISSION_DENIED
            ? "Ù„Ù… ÙŠØªÙ… Ø§Ù„Ø³Ù…Ø§Ø­ Ø¨Ø§Ù„ÙˆØµÙˆÙ„ Ù„Ù„Ù…ÙˆÙ‚Ø¹ â€” Ø§Ø³Ù…Ø­ Ø¨ØµÙ„Ø§Ø­ÙŠØ© Ø§Ù„Ù…ÙˆÙ‚Ø¹ Ù…Ù† Ø§Ù„Ù…ØªØµÙØ­ Ø«Ù… Ø£Ø¹Ø¯ Ø§Ù„Ù…Ø­Ø§ÙˆÙ„Ø©"
            : "ØªØ¹Ø°Ø± ØªØ­Ø¯ÙŠØ¯ Ø§Ù„Ù…ÙˆÙ‚Ø¹ØŒ ØªØ£ÙƒØ¯ Ù…Ù† ØªØ´ØºÙŠÙ„ Ø®Ø¯Ù…Ø© Ø§Ù„Ù…ÙˆÙ‚Ø¹ ÙˆØ¬Ø±Ù‘Ø¨ Ù…Ø±Ø© Ø«Ø§Ù†ÙŠØ©"
        );
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }
    );
  }

  async function submit() {
    setError(null);
    if (!name.trim()) return setError("Ø§ÙƒØªØ¨ Ø§Ø³Ù…Ùƒ Ø£ÙˆÙ„Ø§Ù‹");
    if (!/^[\d+\s-]{9,15}$/.test(phone.trim())) return setError("Ø£Ø¯Ø®Ù„ Ø±Ù‚Ù… Ø¬ÙˆØ§Ù„ ØµØ­ÙŠØ­");
    if (orderType === "delivery" && !address.trim())
      return setError("Ø­Ø¯Ø¯ Ù…ÙˆÙ‚Ø¹Ùƒ ØªÙ„Ù‚Ø§Ø¦ÙŠØ§Ù‹ Ø£ÙˆÙ„Ø§Ù‹ Ø­ØªÙ‰ Ù†ÙˆØµÙ„Ùƒ");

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
            ? [address.trim(), addressDetails.trim()].filter(Boolean).join(" â€” ")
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

      saveOrderRef(orderId);
      dispatch({ type: "CLEAR" });
      router.replace(`/orders/${orderId}`);
    } catch {
      setError("ØªØ¹Ø°Ø± Ø¥Ø±Ø³Ø§Ù„ Ø§Ù„Ø·Ù„Ø¨ØŒ ØªØ£ÙƒØ¯ Ù…Ù† Ø§ØªØµØ§Ù„Ùƒ ÙˆØ¬Ø±Ù‘Ø¨ Ù…Ø±Ø© Ø«Ø§Ù†ÙŠØ©");
      setSubmitting(false);
    }
  }

  const inputCls =
    "w-full rounded-2xl border border-brand-100 bg-white px-4 py-3 text-sm font-semibold placeholder:text-brand-800/40 focus:outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100";

  return (
    <main className="mx-auto max-w-lg px-4 pb-28">
      <PageHeader title="Ø¥ØªÙ…Ø§Ù… Ø§Ù„Ø·Ù„Ø¨" />

      <section className="mt-2">
        <h2 className="font-black text-sm mb-2.5">Ø·Ø±ÙŠÙ‚Ø© Ø§Ù„Ø§Ø³ØªÙ„Ø§Ù…</h2>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => setOrderType("pickup")}
            className={`flex items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-bold border transition-colors ${
              orderType === "pickup"
                ? "bg-brand-700 text-brand-50 border-brand-700"
                : "bg-white border-brand-100 text-brand-900"
            }`}
          >
            <BagIcon className="w-4 h-4" />
            Ø§Ø³ØªÙ„Ø§Ù… Ù…Ù† Ø§Ù„ÙØ±Ø¹
          </button>
          <button
            onClick={() => setOrderType("delivery")}
            className={`flex items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-bold border transition-colors ${
              orderType === "delivery"
                ? "bg-brand-700 text-brand-50 border-brand-700"
                : "bg-white border-brand-100 text-brand-900"
            }`}
          >
            <MapPinIcon className="w-4 h-4" />
            ØªÙˆØµÙŠÙ„ ({formatPrice(DELIVERY_FEE)})
          </button>
        </div>
      </section>

      <section className="mt-5 space-y-3">
        <div>
          <label className="block text-xs font-bold text-brand-800/70 mb-1.5">Ø§Ù„Ø§Ø³Ù…</label>
          <div className="relative">
            <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-800/40" aria-hidden="true" />
            <input
              className={`${inputCls} pl-12`}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ù…Ø«Ø§Ù„: Ø¹Ø¨Ø¯Ø§Ù„Ù„Ù‡"
              maxLength={60}
              autoComplete="name"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold text-brand-800/70 mb-1.5">Ø±Ù‚Ù… Ø§Ù„Ø¬ÙˆØ§Ù„</label>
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
            <label className="block text-xs font-bold text-brand-800/70 mb-1.5">
              Ù…ÙˆÙ‚Ø¹ Ø§Ù„ØªÙˆØµÙŠÙ„
            </label>
            <button
              type="button"
              onClick={detectLocation}
              disabled={locating}
              className="w-full rounded-2xl border border-brand-200 bg-white px-4 py-3.5 text-sm font-extrabold text-brand-800 inline-flex items-center justify-center gap-2 active:scale-[.98] transition-transform disabled:opacity-60"
            >
              <MapPinIcon className="w-4 h-4" />
              {locating ? "Ø¬Ø§Ø±ÙŠ ØªØ­Ø¯ÙŠØ¯ Ù…ÙˆÙ‚Ø¹Ùƒ..." : "ØªØ­Ø¯ÙŠØ¯ Ù…ÙˆÙ‚Ø¹ÙŠ ØªÙ„Ù‚Ø§Ø¦ÙŠØ§Ù‹"}
            </button>
            {locError && (
              <p className="mt-2 text-[11px] font-bold text-red-600 bg-red-50 rounded-xl p-2.5">
                {locError}
              </p>
            )}
            {address && (
              <div className="mt-2 rounded-2xl bg-brand-50 border border-brand-100 p-3">
                <p className="text-[11px] font-extrabold text-brand-700">
                  âœ“ ØªÙ… ØªØ­Ø¯ÙŠØ¯ Ù…ÙˆÙ‚Ø¹ Ø§Ù„ØªÙˆØµÙŠÙ„
                </p>
                <p className="text-xs font-semibold text-brand-900/80 mt-1 break-words">
                  {address}
                </p>
                {mapsUrl && (
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] font-bold text-brand-700 underline mt-1 inline-block"
                    dir="ltr"
                  >
                    Ø§ÙØªØ­ Ø§Ù„Ù…ÙˆÙ‚Ø¹ Ø¹Ù„Ù‰ Ø§Ù„Ø®Ø±ÙŠØ·Ø©
                  </a>
                )}
              </div>
            )}
            <input
              className={`${inputCls} mt-2`}
              value={addressDetails}
              onChange={(e) => setAddressDetails(e.target.value)}
              placeholder="ØªÙØ§ØµÙŠÙ„ Ø¥Ø¶Ø§ÙÙŠØ© (Ø§Ø®ØªÙŠØ§Ø±ÙŠ): Ø·Ø§Ø¨Ù‚ØŒ Ø¨Ù†Ø§ÙŠØ©ØŒ Ø£Ù‚Ø±Ø¨ Ù…Ø¹Ù„Ù…..."
              maxLength={200}
            />
          </div>
        )}
        <div>
          <label className="block text-xs font-bold text-brand-800/70 mb-1.5">
            Ù…Ù„Ø§Ø­Ø¸Ø§Øª (Ø§Ø®ØªÙŠØ§Ø±ÙŠ)
          </label>
          <textarea
            className={`${inputCls} h-16 resize-none`}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Ù…Ø«Ø§Ù„: Ø¨Ø¯ÙˆÙ† Ø³ÙƒØ±ØŒ Ø§Ø³ØªÙ„Ø§Ù… Ø¨Ø¹Ø¯ 10 Ø¯Ù‚Ø§Ø¦Ù‚..."
            maxLength={300}
          />
        </div>
      </section>

      <section className="mt-5 bg-white border border-brand-100 rounded-3xl p-4 space-y-2.5">
        <h2 className="font-black text-sm mb-1">Ù…Ù„Ø®Øµ Ø§Ù„Ø·Ù„Ø¨</h2>
        {items.map((i) => (
          <div key={i.key} className="flex justify-between text-xs font-semibold text-brand-900/80">
            <span className="truncate">
              {i.qty}Ã— {i.nameAr}
              {i.size ? ` (${i.size.label})` : ""}
            </span>
            <span className="whitespace-nowrap">{formatPrice(i.unitPrice * i.qty)}</span>
          </div>
        ))}
        <div className="border-t border-dashed border-brand-200 pt-2.5 space-y-1.5">
          <div className="flex justify-between text-xs font-bold">
            <span className="text-brand-800/70">Ø§Ù„Ù…Ø¬Ù…ÙˆØ¹ Ø§Ù„ÙØ±Ø¹ÙŠ</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          <div className="flex justify-between text-xs font-bold">
            <span className="text-brand-800/70">Ø§Ù„ØªÙˆØµÙŠÙ„</span>
            <span>{deliveryFee > 0 ? formatPrice(deliveryFee) : "Ù…Ø¬Ø§Ù†ÙŠ"}</span>
          </div>
          <div className="flex justify-between text-sm font-black text-brand-700">
            <span>Ø§Ù„Ø¥Ø¬Ù…Ø§Ù„ÙŠ</span>
            <span>{formatPrice(total)}</span>
          </div>
        </div>
      </section>

      {error && (
        <p className="mt-4 text-center text-sm font-bold text-red-600 bg-red-50 rounded-2xl py-3 px-4">
          {error}
        </p>
      )}

      <div className="fixed bottom-0 inset-x-0 z-40">
        <div className="mx-auto max-w-lg px-4 pb-[calc(env(safe-area-inset-bottom)+14px)] pt-2">
          <div className="rounded-3xl bg-brand-900 text-brand-50 shadow-xl shadow-brand-950/25 flex items-center justify-between p-3 ps-5">
            <div>
              <p className="text-[11px] font-semibold text-brand-300">Ø§Ù„Ø¥Ø¬Ù…Ø§Ù„ÙŠ</p>
              <p className="font-black text-lg leading-tight">{formatPrice(total)}</p>
            </div>
            <button
              onClick={submit}
              disabled={submitting}
              className="inline-flex items-center gap-2 bg-white text-brand-900 font-extrabold text-sm rounded-2xl px-6 py-3 active:scale-95 transition-transform disabled:opacity-60"
            >
              {submitting ? (
                "Ø¬Ø§Ø±ÙŠ Ø¥Ø±Ø³Ø§Ù„ Ø§Ù„Ø·Ù„Ø¨..."
              ) : (
                <>
                  <CheckIcon className="w-4 h-4" />
                  ØªØ£ÙƒÙŠØ¯ Ø§Ù„Ø·Ù„Ø¨
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
