"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { formatPrice } from "@/lib/menu-config";
import { StarIcon, ArrowLeftIcon } from "@/components/icons";
import Link from "next/link";
import { useRouter } from "next/navigation";

type Reward = { id: string; title: string; points: number; price: number; active: boolean };
type Prod = { id: string; name_ar: string; image_url: string | null; base_price: number };

export default function PointsPage() {
  const { user, loading, addPoints } = useAuth();
  const router = useRouter();
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [products, setProducts] = useState<Prod[]>([]);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    supabase.from("rewards").select("*").eq("active", true).order("sort_order").then(({ data }) => setRewards((data as Reward[]) ?? []));
    supabase.from("products").select("id,name_ar,image_url,base_price").then(({ data }) => setProducts((data as Prod[]) ?? []));
  }, []);

  async function redeem(r: Reward) {
    if (!user) return;
    if (user.points < r.points) {
      setMsg("نقاطك غير كافية للاستبدال");
      window.setTimeout(() => setMsg(null), 2200);
      return;
    }
    const next = user.points - r.points;
    await supabase.from("customers").update({ points: next }).eq("phone", user.phone);
    await supabase.from("sales").insert({ amount: r.price ?? 0, type: "reward", ref: r.id });
    const today = new Date().toISOString().slice(0, 10);
    const { data: st } = await supabase.from("site_stats").select("rewards").eq("day", today).maybeSingle();
    await supabase.from("site_stats").upsert({ day: today, rewards: (st?.rewards ?? 0) + 1, updated_at: new Date().toISOString() });
    addPoints(-r.points);
    setMsg("تم استبدال المكافأة بنجاح 🎉");
    window.setTimeout(() => setMsg(null), 2500);
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-lg px-4 pb-24">
        <div className="mt-6 space-y-3" aria-busy="true">
          <div className="h-8 w-32 rounded-lg bg-brand-100 animate-pulse" />
          <div className="h-28 rounded-3xl bg-brand-100 animate-pulse" />
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="mx-auto max-w-lg px-4 pb-24">
        <div className="mt-20 text-center">
          <div className="w-24 h-24 mx-auto rounded-full bg-brand-100 flex items-center justify-center">
            <StarIcon className="w-10 h-10 text-brand-600" />
          </div>
          <h2 className="mt-5 text-lg font-black">يجب تسجيل الدخول أولاً</h2>
          <Link href="/login" className="mt-6 inline-block bg-brand-700 text-brand-50 font-extrabold text-sm px-8 py-3.5 rounded-full active:scale-95 transition-transform">
            تسجيل الدخول
          </Link>
        </div>
      </main>
    );
  }

  const prodByName = new Map(products.map((p) => [p.name_ar, p]));

  return (
    <main className="mx-auto max-w-lg px-4 pb-24">
      <div className="mt-2 flex items-center gap-2">
        <button onClick={() => router.back()} className="w-10 h-10 rounded-2xl bg-white shadow-sm border border-brand-100 flex items-center justify-center text-brand-800 active:scale-95 transition-transform" aria-label="رجوع">
          <ArrowLeftIcon className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-extrabold">النقاط</h1>
      </div>

      <section className="mt-3 bg-white border border-brand-100 rounded-3xl p-5 text-center shadow-sm shadow-brand-950/5">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-[#3b2a20] to-[#5a4030] flex items-center justify-center mb-3">
          <StarIcon className="w-8 h-8 text-brand-50" />
        </div>
        <p className="text-4xl font-extrabold text-brand-900 leading-none">{user.points.toLocaleString()}</p>
        <p className="mt-1 text-xs font-bold text-brand-800/70">نقطة ولاء</p>
      </section>

      <section className="mt-4 space-y-3">
        <h2 className="font-black text-lg">المكافآت المتاحة</h2>
        {rewards.length === 0 && <p className="text-sm text-brand-800/60 font-bold">لا توجد مكافآت حالياً</p>}
        {rewards.map((r) => {
          const p = prodByName.get(r.title);
          const can = user.points >= r.points;
          return (
            <div key={r.id} className="bg-white border border-brand-100 rounded-2xl p-3 shadow-sm shadow-brand-950/5 flex items-center gap-3">
              <div className="w-16 h-16 rounded-xl bg-brand-100 flex items-center justify-center overflow-hidden shrink-0 text-3xl">
                {p?.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.image_url} alt="" className="w-full h-full object-cover" />
                ) : "🎁"}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-extrabold text-sm text-brand-900 truncate">{r.title}</p>
                <p className="text-[11px] text-brand-800/60 font-semibold">{r.points} نقطة · {formatPrice(r.price ?? 0)}</p>
              </div>
              <button
                onClick={() => redeem(r)}
                disabled={!can}
                className={`shrink-0 rounded-xl font-extrabold text-xs px-4 py-2.5 active:scale-95 transition-transform ${can ? "bg-[#3b2a20] text-brand-50" : "bg-brand-100 text-brand-400"}`}
              >
                {can ? "استبدال" : "نقاط غير كافية"}
              </button>
            </div>
          );
        })}
      </section>

      {msg && (
        <div className="fixed top-20 inset-x-4 max-w-lg mx-auto z-50 rounded-2xl bg-[#3b2a20] text-brand-50 text-sm font-bold py-3 text-center shadow-xl animate-pop">
          {msg}
        </div>
      )}
    </main>
  );
}