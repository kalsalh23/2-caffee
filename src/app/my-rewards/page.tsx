"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { fetchMyRewards, setMyRewardStatus, MyReward } from "@/lib/subscription";
import { saveOrderRef } from "@/lib/orders";
import { ArrowLeftIcon, GiftIcon } from "@/components/icons";

export default function MyRewardsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [items, setItems] = useState<MyReward[] | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const load = async () => {
    if (!user) return;
    const all = await fetchMyRewards(user.phone);
    setItems(all.filter((r) => r.status !== "requested" || Date.now() - new Date(r.created_at).getTime() < 2 * 86400000));
  };
  useEffect(() => { load(); }, [user]);

  async function request(r: MyReward) {
    if (!user) return;
    const orderId = crypto.randomUUID();
    let price = 0;
    let image: string | null = null;
    let nameEn: string | null = null;
    if (r.product_id) {
      const { data: p } = await supabase.from("products").select("base_price,image_url,name_en").eq("id", r.product_id).maybeSingle();
      const prod = p as { base_price: number; image_url: string | null; name_en: string | null } | null;
      price = Number(prod?.base_price ?? 0);
      image = prod?.image_url ?? null;
      nameEn = prod?.name_en ?? null;
    }
    await supabase.from("orders").insert({
      id: orderId,
      customer_name: user.name,
      phone: user.phone,
      order_type: "reward",
      address: null,
      notes: `طلب مكافأة: ${r.title}`,
      subtotal: price,
      delivery_fee: 0,
      total: 0,
      status: "new",
    });
    await supabase.from("order_items").insert({
      order_id: orderId,
      product_id: r.product_id || null,
      product_name: r.title,
      product_name_en: nameEn,
      size: null,
      image_url: image,
      extras: [],
      quantity: 1,
      unit_price: price,
      line_total: price,
    });
    await setMyRewardStatus(user.phone, r.id, "requested");
    saveOrderRef(orderId);
    setMsg("تم إرسال طلب المكافأة");
    load();
  }

  useEffect(() => {
    if (msg) { const t = window.setTimeout(() => setMsg(null), 2200); return () => window.clearTimeout(t); }
  }, [msg]);

  if (loading) return <main className="mx-auto max-w-lg px-4 pb-24"><p className="mt-6 text-sm text-brand-800/60 font-bold">جاري التحميل...</p></main>;

  if (!user) {
    return (
      <main className="mx-auto max-w-lg px-4 pb-24">
        <div className="mt-20 text-center">
          <div className="w-24 h-24 mx-auto rounded-full bg-brand-100 flex items-center justify-center">
            <GiftIcon className="w-10 h-10 text-brand-600" />
          </div>
          <h2 className="mt-5 text-lg font-black">يجب تسجيل الدخول</h2>
          <Link href="/login" className="mt-6 inline-block bg-brand-700 text-brand-50 font-extrabold text-sm px-8 py-3.5 rounded-full">تسجيل الدخول</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-lg px-4 pb-24">
      <div className="mt-2 flex items-center gap-2">
        <button onClick={() => router.back()} className="w-10 h-10 rounded-2xl bg-white shadow-sm border border-brand-100 flex items-center justify-center text-brand-800 active:scale-95 transition-transform" aria-label="رجوع">
          <ArrowLeftIcon className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-extrabold">مكافآتي</h1>
      </div>

      {items === null && <p className="mt-6 text-sm text-brand-800/60 font-bold text-center">جاري التحميل...</p>}
      {items?.length === 0 && (
        <div className="mt-16 text-center">
          <div className="w-20 h-20 mx-auto rounded-3xl bg-brand-100 flex items-center justify-center">
            <GiftIcon className="w-8 h-8 text-brand-600" />
          </div>
          <p className="mt-4 font-bold">لا توجد مكافآت</p>
          <p className="mt-1 text-sm text-brand-800/70 font-bold">استبدل نقاطك من صفحة النقاط</p>
          <Link href="/points" className="mt-4 inline-block bg-brand-700 text-brand-50 font-extrabold text-sm px-6 py-3 rounded-full">النقاط</Link>
        </div>
      )}

      <div className="mt-4 space-y-2.5">
        {items?.map((r) => (
          <div key={r.id} className="bg-white border border-brand-100 rounded-2xl p-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center shrink-0">
                <GiftIcon className="w-5 h-5 text-amber-500" />
              </span>
              <div className="min-w-0">
                <p className="font-extrabold text-sm text-brand-900 truncate">{r.title}</p>
                <p className="text-[11px] font-semibold text-brand-800/60">{r.status === "requested" ? "تم الطلب" : "متاحة للطلب"}</p>
              </div>
            </div>
            {r.status === "available" ? (
              <button onClick={() => request(r)} className="rounded-xl bg-green-600 text-white font-extrabold text-xs px-4 py-2 active:scale-95 transition-transform">طلب</button>
            ) : (
              <span className="text-[11px] font-black text-green-600">✓</span>
            )}
          </div>
        ))}
      </div>

      {msg && <div className="fixed top-16 inset-x-4 max-w-lg mx-auto z-50 rounded-2xl bg-[#3b2a20] text-brand-50 text-sm font-bold py-3 text-center shadow-xl animate-pop">{msg}</div>}
    </main>
  );
}