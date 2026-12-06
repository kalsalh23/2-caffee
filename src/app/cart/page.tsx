"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { formatPrice, DELIVERY_FEE } from "@/lib/menu-config";
import { CartIcon, MinusIcon, PlusIcon, TrashIcon } from "@/components/icons";

export default function CartPage() {
  const { items, subtotal, count, hydrated, dispatch } = useCart();
  const router = useRouter();

  if (!hydrated) {
    return (
      <main className="mx-auto max-w-lg px-4 pb-40">
        <div className="mt-6 space-y-3" aria-busy="true">
          <div className="h-8 w-24 rounded-lg bg-brand-100 animate-pulse" />
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-24 rounded-3xl bg-brand-100 animate-pulse" />
          ))}
        </div>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="mx-auto max-w-lg px-4 pb-40">
        <div className="mt-20 text-center">
          <div className="w-24 h-24 mx-auto rounded-full bg-brand-100 flex items-center justify-center">
            <CartIcon className="w-10 h-10 text-brand-600" />
          </div>
          <h2 className="mt-5 text-lg font-black">سلتك فاضية</h2>
          <p className="mt-1 text-sm text-brand-800/70 font-bold">
            تصفح المنيو واخترلك شي يشدك
          </p>
          <Link
            href="/menu"
            className="mt-6 inline-block bg-brand-700 text-brand-50 font-extrabold text-sm px-8 py-3.5 rounded-full active:scale-95 transition-transform"
          >
            تصفح الممنو
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-lg px-4 pb-4">
      <section className="mt-4 mb-4 rounded-3xl bg-gradient-to-bl from-[#3b2a20] via-[#4a3527] to-[#5a4030] text-brand-50 p-5 relative overflow-hidden">
        <div className="absolute -bottom-8 -left-8 w-32 h-32 rounded-full bg-white/5" />
        <div className="relative flex items-center justify-between">
          <div>
            <p className="text-brand-200 text-xs font-bold">سلة التسوق</p>
            <p className="text-xl font-extrabold mt-0.5">{count} عنصر</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur flex items-center justify-center">
            <CartIcon className="w-6 h-6" />
          </div>
        </div>
      </section>

      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item.key}
            className="bg-white border border-brand-100 rounded-3xl p-3 flex gap-3 items-center"
          >
            <div className="relative w-16 h-16 shrink-0 rounded-2xl bg-gradient-to-br from-brand-100 to-brand-200 flex items-center justify-center text-3xl overflow-hidden">
              {item.emoji}
              {item.imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.imageUrl}
                  alt={item.nameAr}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = "none";
                  }}
                />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-extrabold text-sm leading-snug">{item.nameAr}</h3>
                <button
                  onClick={() => dispatch({ type: "REMOVE", key: item.key })}
                  aria-label="حذف"
                  className="text-brand-800/40 hover:text-red-500 transition-colors p-1"
                >
                  <TrashIcon className="w-4 h-4" />
                </button>
              </div>
              <p className="text-[11px] text-brand-800/60 font-semibold mt-0.5 truncate">
                {[item.size?.label, ...item.extras.map((e) => e.label)].filter(Boolean).join(" • ") ||
                  "بدون إضافات"}
              </p>
              <div className="mt-2 flex items-center justify-between">
                <span className="font-black text-brand-700 text-sm">
                  {formatPrice(item.unitPrice * item.qty)}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => dispatch({ type: "SET_QTY", key: item.key, qty: item.qty - 1 })}
                    aria-label="إنقاص"
                    className="w-7 h-7 rounded-lg bg-brand-50 border border-brand-100 flex items-center justify-center text-brand-800 active:scale-95 transition-transform"
                  >
                    <MinusIcon className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-5 text-center font-black text-sm">{item.qty}</span>
                  <button
                    onClick={() => dispatch({ type: "SET_QTY", key: item.key, qty: Math.min(99, item.qty + 1) })}
                    aria-label="زيادة"
                    className="w-7 h-7 rounded-lg bg-brand-700 text-brand-50 flex items-center justify-center active:scale-95 transition-transform"
                  >
                    <PlusIcon className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-5 bg-white border border-brand-100 rounded-3xl p-4 space-y-2">
        <div className="flex justify-between text-sm font-bold">
          <span className="text-brand-800/70">المجموع الفرعي</span>
          <span>{formatPrice(subtotal)}</span>
        </div>
        <div className="flex justify-between text-xs font-semibold text-brand-800/60">
          <span>رسوم التوصيل</span>
          <span>{formatPrice(DELIVERY_FEE)} — تُحسب عند اختيار التوصيل</span>
        </div>
      </div>

      <section className="mt-4 rounded-3xl bg-brand-900 text-brand-50 shadow-xl shadow-brand-950/25 flex items-center justify-between p-3 ps-5">
        <div>
          <p className="text-[11px] font-semibold text-brand-300">المجموع الفرعي</p>
          <p className="font-black text-lg leading-tight">{formatPrice(subtotal)}</p>
        </div>
        <button
          onClick={() => router.push("/checkout")}
          className="bg-white text-brand-900 font-extrabold text-sm rounded-2xl px-6 py-3 active:scale-95 transition-transform"
        >
          متابعة الطلب
        </button>
      </section>
    </main>
  );
}