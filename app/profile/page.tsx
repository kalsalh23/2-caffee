"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { formatPrice, orderCardClass } from "@/lib/menu-config";
import { OrderItemRecord, OrderRecord } from "@/lib/types";
import StatusChip from "@/components/StatusChip";
import Logo from "@/components/Logo";
import { LogOutIcon, UserIcon, StarIcon, BagIcon, HistoryIcon, ArrowLeftIcon, BellIcon, PhoneIcon, InfoIcon, HeartIcon, GiftIcon } from "@/components/icons";

type OrderRow = { order: OrderRecord; items: OrderItemRecord[] };

export default function ProfilePage() {
  const { user, logout, loading: authLoading } = useAuth();
  const router = useRouter();

  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [showOrders, setShowOrders] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const [avatar, setAvatar] = useState<string | null>(null);
  const [distinguished, setDistinguished] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f || !user) return;
    const ext = (f.name.split(".").pop() || "jpg").toLowerCase();
    const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const { error } = await supabase.storage.from("admin-images").upload(path, f, { upsert: true, contentType: f.type });
    if (error) return;
    const { data } = supabase.storage.from("admin-images").getPublicUrl(path);
    setAvatar(data.publicUrl);
    await supabase.from("settings").upsert({ key: `avatar_${user.phone}`, value: { url: data.publicUrl } });
  }

  useEffect(() => {
    if (!user) return;
    supabase.from("settings").select("value").eq("key", `avatar_${user.phone}`).maybeSingle().then(({ data }) => {
      setAvatar((data?.value as { url?: string } | null)?.url ?? null);
    });
    supabase.from("settings").select("value").eq("key", "points_levels").maybeSingle().then(({ data }) => {
      const lv = (data?.value as { levels?: Array<{ points: number }> } | null)?.levels;
      if (lv && lv.length) {
        const min = Math.min(...lv.map((l) => l.points));
        setDistinguished(min > 0 && user.points >= min);
      }
    });
  }, [user]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    (async () => {
      try {
        const res = await supabase.rpc("get_user_orders", { p_phone: user.phone });
        if (!active) return;
        if (!res.error && res.data) {
          const list = (res.data as OrderRow[]).filter(({ order }) => order.status !== "completed" || Date.now() - new Date(order.created_at).getTime() < 2 * 86400000);
          if (active) setOrders(list);
        }
      } catch {}
    })();
    return () => { active = false; };
  }, [user]);

  if (authLoading) {
    return (
      <main className="mx-auto max-w-lg px-4 pb-20">
        <div className="mt-6 space-y-3" aria-busy="true">
          <div className="h-8 w-32 rounded-lg bg-brand-100 animate-pulse" />
          <div className="h-28 rounded-3xl bg-brand-100 animate-pulse" />
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="mx-auto max-w-lg px-4 pb-20">
        <div className="mt-20 text-center">
          <div className="w-24 h-24 mx-auto rounded-full bg-brand-100 flex items-center justify-center">
            <UserIcon className="w-10 h-10 text-brand-600" />
          </div>
          <h2 className="mt-5 text-lg font-black">يجب تسجيل الدخول أولاً</h2>
          <p className="mt-1 text-sm text-brand-800/70 font-bold">لتتمكن من عرض ملفك الشخصي</p>
          <Link href="/login" className="mt-6 inline-block bg-brand-700 text-brand-50 font-extrabold text-sm px-8 py-3.5 rounded-full active:scale-95 transition-transform">
            تسجيل الدخول
          </Link>
        </div>
      </main>
    );
  }

  const shortcuts = [
    { href: "/orders", label: "طلباتي", Icon: BagIcon, color: "bg-brand-100 text-brand-700" },
    { href: "/favorites", label: "المفضلة", Icon: HeartIcon, color: "bg-red-50 text-red-500" },
    { href: "/my-rewards", label: "مكافآتي", Icon: GiftIcon, color: "bg-amber-50 text-amber-600" },
    { href: "/points", label: "النقاط", Icon: StarIcon, color: "bg-amber-50 text-amber-600" },
    { href: "/notifications", label: "الإشعارات", Icon: BellIcon, color: "bg-brand-100 text-brand-700" },
    { href: "/about", label: "عن المحل", Icon: InfoIcon, color: "bg-brand-100 text-brand-700" },
  ];

  return (
    <main className="mx-auto max-w-lg px-4 pb-20">
      <div className="mt-2 flex items-center gap-2">
        <button onClick={() => router.back()} className="w-10 h-10 rounded-2xl bg-white shadow-sm border border-brand-100 flex items-center justify-center text-brand-800 active:scale-95 transition-transform" aria-label="رجوع">
          <ArrowLeftIcon className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-extrabold">الملف الشخصي</h1>
      </div>

      <section className="mt-3 rounded-3xl bg-gradient-to-bl from-[#3b2a20] via-[#4a3527] to-[#5a4030] text-brand-50 p-5 shadow-lg shadow-brand-950/20 relative overflow-hidden">
        <div className="absolute -bottom-8 -left-8 w-32 h-32 rounded-full bg-white/5" />
        <div className="relative flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-white/15 backdrop-blur flex items-center justify-center text-2xl font-extrabold ring-1 ring-white/20 overflow-hidden">
            {avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={avatar} alt="" className="w-full h-full object-cover" />
            ) : (
              <Logo size={32} />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="font-extrabold text-lg truncate flex items-center gap-1.5">
              {user.name}
              {distinguished && <StarIcon className="w-4 h-4 text-amber-400 shrink-0" />}
            </h2>
            <p className="text-sm font-semibold text-brand-200/80 mt-0.5" dir="ltr">{user.phone}</p>
          </div>
          <Link href="/points" className="flex items-center gap-1.5 bg-white/15 backdrop-blur rounded-2xl px-3.5 py-2 text-sm font-bold shrink-0">
            <StarIcon className="w-4 h-4" />
            {user.points.toLocaleString()}
          </Link>
        </div>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onPick} />
        <button
          onClick={() => fileRef.current?.click()}
          className="mt-3 w-full rounded-xl bg-white/15 backdrop-blur text-brand-50 font-bold text-xs py-2.5 active:scale-95 transition-transform"
        >
          تعديل الصورة
        </button>
      </section>

      <section className="mt-3 bg-white border border-brand-100 rounded-3xl p-3 shadow-sm shadow-brand-950/5">
        <div className="grid grid-cols-3 gap-2">
          {shortcuts.map((s) => (
            <Link key={s.href} href={s.href} className="flex flex-col items-center gap-2 p-3 rounded-2xl active:scale-95 transition-transform">
              <span className={`w-11 h-11 rounded-2xl flex items-center justify-center ${s.color}`}>
                <s.Icon className="w-5 h-5" />
              </span>
              <span className="text-[11px] font-bold text-brand-900">{s.label}</span>
            </Link>
          ))}
          <button onClick={() => setSupportOpen((v) => !v)} className="flex flex-col items-center gap-2 p-3 rounded-2xl active:scale-95 transition-transform">
            <span className="w-11 h-11 rounded-2xl flex items-center justify-center bg-brand-100 text-brand-700">
              <PhoneIcon className="w-5 h-5" />
            </span>
            <span className="text-[11px] font-bold text-brand-900">الدعم</span>
          </button>
        </div>

        {supportOpen && (
          <div className="mt-2 pt-2 border-t border-brand-100 space-y-2 animate-fade-up">
            <a href="tel:0986740110" className="flex items-center justify-between p-3 rounded-xl bg-brand-50 border border-brand-100">
              <span className="font-bold text-sm text-brand-900">اتصل بنا</span>
              <span className="font-extrabold text-brand-700" dir="ltr">0986740110</span>
            </a>
            <a href="https://instagram.com/two.qahwa" target="_blank" rel="noopener noreferrer" className="flex items-center justify-between p-3 rounded-xl bg-brand-50 border border-brand-100">
              <span className="font-bold text-sm text-brand-900">انستغرام</span>
              <span className="font-extrabold text-brand-700" dir="ltr">@two.qahwa</span>
            </a>
          </div>
        )}
      </section>

      <button
        onClick={() => setShowOrders((v) => !v)}
        className="mt-3 w-full flex items-center justify-between bg-white border border-brand-100 rounded-2xl p-3.5 shadow-sm shadow-brand-950/5 active:scale-[.99] transition-transform"
      >
        <span className="flex items-center gap-3">
          <span className="w-9 h-9 rounded-xl bg-brand-100 flex items-center justify-center">
            <HistoryIcon className="w-4 h-4 text-brand-700" />
          </span>
          <span className="font-bold text-sm text-brand-900">طلبات سابقة</span>
        </span>
        <ArrowLeftIcon className={`w-4 h-4 text-brand-800/40 transition-transform ${showOrders ? "-rotate-90" : ""}`} />
      </button>

      {showOrders && (
        <div className="mt-3 space-y-2.5 animate-fade-up">
          {orders.length === 0 && <p className="text-center text-sm text-brand-800/60 font-bold py-4">لا توجد طلبات سابقة</p>}
          {orders.slice(0, 5).map(({ order, items }) => (
            <Link key={order.id} href={`/orders/${order.id}`} className={`block ${orderCardClass(order.status)} border rounded-2xl p-4 shadow-lg shadow-brand-950/20 active:scale-[.99] transition-transform`}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold opacity-70" dir="ltr">#{order.id.slice(0, 8).toUpperCase()}</span>
                <StatusChip status={order.status} />
              </div>
              <p className="mt-2 font-extrabold text-sm truncate">
                {items.length > 0 ? `${items[0].product_name}${items.length > 1 ? ` + ${items.length - 1} أصناف` : ""}` : "طلب"}
              </p>
              <div className="mt-1.5 flex items-center justify-between">
                <span className="text-xs font-semibold opacity-80">
                  {new Intl.DateTimeFormat("ar-EG-u-nu-latn", { dateStyle: "medium", timeStyle: "short" }).format(new Date(order.created_at))}
                </span>
                <span className="font-black text-sm">{formatPrice(Number(order.total))}</span>
              </div>
            </Link>
          ))}
        </div>
      )}

      <button onClick={logout} className="mt-3 w-full flex items-center justify-center gap-2 rounded-2xl bg-red-50 border border-red-100 text-red-600 font-extrabold text-sm py-3.5 active:scale-[.98] transition-transform">
        <LogOutIcon className="w-4 h-4" />
        تسجيل الخروج
      </button>
    </main>
  );
}