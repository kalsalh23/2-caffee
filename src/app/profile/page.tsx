"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { formatPrice } from "@/lib/menu-config";
import { OrderItemRecord, OrderRecord } from "@/lib/types";
import StatusChip from "@/components/StatusChip";
import {
  LogOutIcon, UserIcon, StarIcon, BagIcon, HistoryIcon, ArrowLeftIcon,
  BellIcon, PhoneIcon, InstagramIcon, InfoIcon, GiftIcon, HeartIcon,
} from "@/components/icons";

type OrderRow = { order: OrderRecord; items: OrderItemRecord[] };

const NOTIF_KEY = "twoqahwa_notif_v1";

export default function ProfilePage() {
  const { user, logout, loading: authLoading } = useAuth();
  const router = useRouter();

  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [notifOn, setNotifOn] = useState(true);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(NOTIF_KEY);
      if (raw !== null) setNotifOn(raw === "1");
    } catch {}
  }, []);

  function toggleNotif() {
    setNotifOn((prev) => {
      const next = !prev;
      try { window.localStorage.setItem(NOTIF_KEY, next ? "1" : "0"); } catch {}
      return next;
    });
  }

  useEffect(() => {
    if (!user) return;
    let active = true;
    (async () => {
      try {
        const res = await supabase.rpc("get_user_orders", { p_phone: user.phone });
        if (!active) return;
        if (!res.error && res.data) setOrders(res.data as OrderRow[]);
      } catch {
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [user]);

  if (authLoading) {
    return (
      <main className="mx-auto max-w-lg px-4 pb-40">
        <div className="mt-6 space-y-3" aria-busy="true">
          <div className="h-8 w-32 rounded-lg bg-brand-100 animate-pulse" />
          <div className="h-28 rounded-3xl bg-brand-100 animate-pulse" />
          <div className="h-28 rounded-3xl bg-brand-100 animate-pulse" />
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="mx-auto max-w-lg px-4 pb-40">
        <div className="mt-20 text-center">
          <div className="w-24 h-24 mx-auto rounded-full bg-brand-100 flex items-center justify-center">
            <UserIcon className="w-10 h-10 text-brand-600" />
          </div>
          <h2 className="mt-5 text-lg font-black">يجب تسجيل الدخول أولاً</h2>
          <p className="mt-1 text-sm text-brand-800/70 font-bold">لتتمكن من عرض ملفك الشخصي وطلباتك</p>
          <Link href="/login" className="mt-6 inline-block bg-brand-700 text-brand-50 font-extrabold text-sm px-8 py-3.5 rounded-full active:scale-95 transition-transform">
            تسجيل الدخول
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-lg px-4 pb-40">
      <div className="mt-2 flex items-center gap-2">
        <button
          onClick={() => router.back()}
          className="w-10 h-10 rounded-2xl bg-white shadow-sm shadow-brand-950/5 border border-brand-100 flex items-center justify-center text-brand-800 active:scale-95 transition-transform"
        >
          <ArrowLeftIcon className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-extrabold">الملف الشخصي</h1>
      </div>

      <section className="mt-4 bg-white border border-brand-100 rounded-3xl p-5 space-y-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-600 to-brand-800 flex items-center justify-center text-2xl font-extrabold text-brand-50">
            {user.name.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="font-extrabold text-lg truncate">{user.name}</h2>
            <p className="text-sm font-semibold text-brand-800/60 mt-0.5" dir="ltr">{user.phone}</p>
          </div>
          <Link
            href="/points"
            className="flex items-center gap-1.5 bg-brand-50 border border-brand-100 rounded-2xl px-4 py-2 text-sm font-bold text-brand-700 shrink-0"
          >
            <StarIcon className="w-4 h-4" />
            <span>{user.points.toLocaleString()} نقطة</span>
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-3 border-t border-brand-100">
          <Link href="/orders" className="flex items-center gap-3 p-3 rounded-2xl bg-white border border-brand-100 shadow-sm shadow-brand-950/5 active:scale-[.98] transition-transform">
            <span className="w-9 h-9 rounded-xl bg-brand-100 flex items-center justify-center shrink-0">
              <BagIcon className="w-4 h-4 text-brand-700" />
            </span>
            <span className="text-xs font-bold text-brand-900">طلباتي</span>
          </Link>
          <Link href="/points" className="flex items-center gap-3 p-3 rounded-2xl bg-white border border-brand-100 shadow-sm shadow-brand-950/5 active:scale-[.98] transition-transform">
            <span className="w-9 h-9 rounded-xl bg-brand-100 flex items-center justify-center shrink-0">
              <GiftIcon className="w-4 h-4 text-brand-700" />
            </span>
            <span className="text-xs font-bold text-brand-900">المكافأة</span>
          </Link>
        </div>

        <button
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 rounded-2xl bg-red-50 border border-red-100 text-red-600 font-extrabold text-sm py-3 active:scale-[.98] transition-transform"
        >
          <LogOutIcon className="w-4 h-4" />
          تسجيل الخروج
        </button>
      </section>

      <Link
        href="/favorites"
        className="mt-3 flex items-center justify-between bg-white border border-brand-100 rounded-2xl p-3.5 shadow-sm shadow-brand-950/5 active:scale-[.99] transition-transform"
      >
        <span className="flex items-center gap-3">
          <span className="w-9 h-9 rounded-xl bg-red-50 flex items-center justify-center shrink-0">
            <HeartIcon className="w-4 h-4 text-red-500" />
          </span>
          <span className="font-bold text-sm text-brand-900">المفضلة</span>
        </span>
        <ArrowLeftIcon className="w-4 h-4 text-brand-800/40" />
      </Link>

      <section className="mt-3 bg-white border border-brand-100 rounded-2xl shadow-sm shadow-brand-950/5 overflow-hidden">
        <button
          onClick={toggleNotif}
          className="w-full flex items-center justify-between p-3.5 active:bg-brand-50 transition-colors"
          role="switch"
          aria-checked={notifOn}
        >
          <span className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-xl bg-brand-100 flex items-center justify-center shrink-0">
              <BellIcon className="w-4 h-4 text-brand-700" />
            </span>
            <span className="font-bold text-sm text-brand-900">الإشعارات</span>
          </span>
          <span className={`relative w-11 h-6 rounded-full transition-colors ${notifOn ? "bg-brand-700" : "bg-brand-200"}`}>
            <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${notifOn ? "right-0.5" : "right-[22px]"}`} />
          </span>
        </button>
      </section>

      <section className="mt-3 bg-white border border-brand-100 rounded-2xl p-3.5 shadow-sm shadow-brand-950/5 space-y-2.5">
        <h2 className="font-black text-sm flex items-center gap-2">
          <span className="w-8 h-8 rounded-lg bg-brand-100 flex items-center justify-center shrink-0">
            <PhoneIcon className="w-4 h-4 text-brand-700" />
          </span>
          الدعم
        </h2>
        <a href="tel:0986740110" className="flex items-center justify-between p-3 rounded-xl bg-brand-50 border border-brand-100 active:scale-[.99] transition-transform">
          <span className="font-bold text-sm text-brand-900">اتصل بنا</span>
          <span className="font-extrabold text-brand-700" dir="ltr">0986740110</span>
        </a>
        <a href="https://instagram.com/two.qahwa" target="_blank" rel="noopener noreferrer" className="flex items-center justify-between p-3 rounded-xl bg-brand-50 border border-brand-100 active:scale-[.99] transition-transform">
          <span className="flex items-center gap-2 font-bold text-sm text-brand-900">
            <InstagramIcon className="w-4 h-4 text-brand-700" />
            انستغرام
          </span>
          <span className="font-extrabold text-brand-700" dir="ltr">@two.qahwa</span>
        </a>
      </section>

      <Link
        href="/about"
        className="mt-3 flex items-center justify-between bg-white border border-brand-100 rounded-2xl p-3.5 shadow-sm shadow-brand-950/5 active:scale-[.99] transition-transform"
      >
        <span className="flex items-center gap-3">
          <span className="w-9 h-9 rounded-xl bg-brand-100 flex items-center justify-center shrink-0">
            <InfoIcon className="w-4 h-4 text-brand-700" />
          </span>
          <span className="font-bold text-sm text-brand-900">عن المحل</span>
        </span>
        <ArrowLeftIcon className="w-4 h-4 text-brand-800/40" />
      </Link>

      {orders.length > 0 && (
        <section className="mt-6">
          <h2 className="font-black text-lg mb-3 flex items-center gap-2">
            <HistoryIcon className="w-5 h-5 text-brand-700" />
            طلبات سابقة
          </h2>
          <div className="space-y-3">
            {orders.slice(0, 5).map(({ order, items }) => (
              <Link key={order.id} href={`/orders/${order.id}`} className="block bg-brand-900 text-brand-50 border border-brand-800 rounded-3xl p-4 shadow-lg shadow-brand-950/20 active:scale-[.99] transition-transform">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-brand-300" dir="ltr">#{order.id.slice(0, 8).toUpperCase()}</span>
                  <StatusChip status={order.status} />
                </div>
                <p className="mt-2 font-extrabold text-sm truncate">
                  {items.length > 0 ? `${items[0].product_name}${items.length > 1 ? ` + ${items.length - 1} أصناف` : ""}` : "طلب"}
                </p>
                <div className="mt-1.5 flex items-center justify-between">
                  <span className="text-xs font-semibold text-brand-200/80">
                    {new Intl.DateTimeFormat("ar-EG-u-nu-latn", { dateStyle: "medium", timeStyle: "short" }).format(new Date(order.created_at))}
                  </span>
                  <span className="font-black text-brand-100 text-sm">{formatPrice(Number(order.total))}</span>
                </div>
              </Link>
            ))}
            {orders.length > 5 && (
              <Link href="/orders" className="block text-center bg-brand-50 border border-brand-100 rounded-3xl p-4 font-bold text-brand-700">
                عرض جميع الطلبات ({orders.length})
              </Link>
            )}
          </div>
        </section>
      )}

      {orders.length === 0 && !loading && (
        <section className="mt-6 text-center">
          <div className="w-20 h-20 mx-auto rounded-3xl bg-brand-100 flex items-center justify-center">
            <BagIcon className="w-8 h-8 text-brand-600" />
          </div>
          <p className="mt-4 font-bold">لا توجد طلبات سابقة</p>
          <p className="mt-1 text-sm text-brand-800/70 font-bold">أول طلب لك سيظهر هنا</p>
          <Link href="/menu" className="mt-4 inline-block bg-brand-700 text-brand-50 font-extrabold text-sm px-6 py-3 rounded-full active:scale-95 transition-transform">
            تصفح المنيو
          </Link>
        </section>
      )}
    </main>
  );
}