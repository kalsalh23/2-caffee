"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { formatPrice } from "@/lib/menu-config";
import { StarIcon, ArrowLeftIcon, GiftIcon, SparklesIcon, LockIcon } from "@/components/icons";
import Logo from "@/components/Logo";
import { addMyReward } from "@/lib/subscription";
import Link from "next/link";
import { useRouter } from "next/navigation";

type Reward = { id: string; title: string; points: number; price: number; active: boolean; sort_order: number };
type Prod = { id: string; name_ar: string; image_url: string | null; base_price: number };

export default function PointsPage() {
  const { user, loading, addPoints } = useAuth();
  const router = useRouter();
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [products, setProducts] = useState<Prod[]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  const [selectedReward, setSelectedReward] = useState<Reward | null>(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [lockedReward, setLockedReward] = useState<Reward | null>(null);
  const [showLocked, setShowLocked] = useState(false);

  type Level = { name: string; points: number; rewards: string[] };
  const [levels, setLevels] = useState<Level[]>([]);
  useEffect(() => {
    supabase.from("settings").select("value").eq("key", "points_levels").maybeSingle().then(({ data }) => {
      const lv = (data?.value as { levels?: Level[] })?.levels;
      if (lv && lv.length) setLevels(lv);
    });
  }, []);

  useEffect(() => {
    supabase.from("rewards").select("*").eq("active", true).order("sort_order").then(({ data }) => setRewards((data as Reward[]) ?? []));
    supabase.from("products").select("id,name_ar,image_url,base_price").then(({ data }) => setProducts((data as Prod[]) ?? []));
  }, []);

  async function handleRedeem(r: Reward) {
    if (!user) return;
    if (user.points < r.points) {
      setLockedReward(r);
      setShowLocked(true);
      return;
    }
    setSelectedReward(r);
    setShowConfirm(true);
  }

  async function confirmRedeem() {
    if (!user || !selectedReward) return;
    const r = selectedReward;
    const next = user.points - r.points;
    await supabase.from("customers").update({ points: next }).eq("phone", user.phone);
    await supabase.from("sales").insert({ amount: r.price ?? 0, type: "reward", ref: r.id });
    const today = new Date().toISOString().slice(0, 10);
    const { data: st } = await supabase.from("site_stats").select("rewards").eq("day", today).maybeSingle();
    await supabase.from("site_stats").upsert({ day: today, rewards: (st?.rewards ?? 0) + 1, updated_at: new Date().toISOString() });
    addPoints(-r.points);
    const prod = products.find((p) => p.name_ar === r.title);
    await addMyReward(user.phone, { id: crypto.randomUUID(), title: r.title, product_id: prod?.id ?? "", status: "available", created_at: new Date().toISOString() });
    setMsg("تم استبدال المكافأة، طلبها من مكافآتي 🎉");
    window.setTimeout(() => setMsg(null), 2500);
    setShowConfirm(false);
    setSelectedReward(null);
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

  const sorted = [...levels].sort((a, b) => a.points - b.points);
  const tier = [...sorted].reverse().find((l) => user.points >= l.points) ?? sorted[0] ?? { name: "vip1", points: 0, rewards: [] };
  const nextTierPoints = sorted.find((l) => l.points > user.points)?.points ?? null;
  const progress = nextTierPoints ? Math.min(100, (user.points / nextTierPoints) * 100) : 100;

  return (
    <main className="mx-auto max-w-lg px-4 pb-24">
      <div className="mt-2 flex items-center gap-2">
        <button onClick={() => router.back()} className="w-10 h-10 rounded-2xl bg-white shadow-sm border border-brand-100 flex items-center justify-center text-brand-800 active:scale-95 transition-transform" aria-label="رجوع">
          <ArrowLeftIcon className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-extrabold">برنامج الولاء</h1>
      </div>

      {/* Tier Card */}
      <section className="mt-4">
        <div className="relative rounded-3xl bg-gradient-to-r from-[#3b2a20] to-[#5a4030] text-white p-5 shadow-xl shadow-brand-950/20 overflow-hidden">
          <div className="absolute -top-4 -right-4 w-24 h-24 bg-white/10 rounded-full blur-2xl" />
          <div className="absolute -bottom-4 -left-4 w-20 h-20 bg-white/5 rounded-full blur-2xl" />
          
          <div className="relative flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center">
              <Logo size={44} />
            </div>
            <div className="flex-1">
              <p className="text-xs font-bold opacity-80 uppercase tracking-wider">مستوى {tier.name}</p>
              <p className="text-2xl font-extrabold leading-none mt-1">{user.points.toLocaleString()} <span className="text-lg font-bold">نقطة</span></p>
            </div>
            <div className="text-right">
              <p className="text-xs font-bold opacity-80">النقاط للمستوى القادم</p>
              {nextTierPoints ? (
                <p className="text-xl font-extrabold mt-1">{nextTierPoints - user.points} نقطة</p>
              ) : (
                <p className="text-xl font-extrabold mt-1">الحد الأقصى 🎉</p>
              )}
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-5">
            <div className="flex justify-between text-[11px] font-bold mb-1.5">
              <span>تقدمك نحو {nextTierPoints ? `المستوى التالي` : "المستوى الأقصى"}</span>
              <span>{progress.toFixed(0)}%</span>
            </div>
            <div className="h-2.5 bg-white/30 rounded-full overflow-hidden">
              <div 
                className="h-full bg-white rounded-full transition-all duration-700 ease-out" 
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Tier Benefits */}
      <section className="mt-4">
        <h2 className="font-black text-lg mb-3 flex items-center gap-2">
          <SparklesIcon className="w-5 h-5 text-amber-500" />
          مزايا مستواك الحالي
        </h2>
        <div className="grid grid-cols-2 gap-2">
          {tier.rewards.map((benefit, i) => (
            <div key={i} className="bg-white border border-brand-100 rounded-2xl p-4 text-center">
              <div className="w-10 h-10 mx-auto rounded-xl bg-amber-50 flex items-center justify-center mb-2">
                <StarIcon className="w-5 h-5 text-amber-500" />
              </div>
              <p className="text-xs font-bold text-brand-900">{benefit}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Rewards */}
      <section className="mt-6">
        <h2 className="font-black text-lg mb-3 flex items-center gap-2">
          <GiftIcon className="w-5 h-5 text-[#3b2a20]" />
          المكافآت المتاحة للاستبدال
        </h2>
        {rewards.length === 0 && (
          <div className="bg-white border border-brand-100 rounded-3xl p-8 text-center">
            <LockIcon className="w-12 h-12 mx-auto text-brand-300 mb-3" />
            <p className="text-sm text-brand-800/60 font-bold">لا توجد مكافآت حالياً</p>
            <p className="text-xs text-brand-800/40 mt-1">تواصل مع الإدارة لتفعيل المكافآت</p>
          </div>
        )}
        {rewards.map((r) => {
          const p = prodByName.get(r.title);
          const can = user.points >= r.points;
          const progressPercent = Math.min(100, (user.points / r.points) * 100);
          return (
            <div key={r.id} className={`mt-3 bg-white border border-brand-100 rounded-2xl p-4 shadow-sm shadow-brand-950/5 transition-all ${!can ? "opacity-70" : ""}`}>
              <div className="flex items-center gap-3">
                <div className="relative w-16 h-16 rounded-xl bg-brand-100 flex items-center justify-center overflow-hidden shrink-0">
                  {p?.image_url ? (
                    <img src={p.image_url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-3xl">🎁</span>
                  )}
                  <span className="absolute top-1 start-1 bg-gradient-to-br from-amber-300 to-yellow-500 text-amber-950 text-[10px] font-black px-2 py-0.5 rounded-full shadow ring-1 ring-amber-200 z-10">VIP</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-extrabold text-sm text-brand-900 truncate">{r.title}</p>
                    <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-black ${
                      can ? "bg-green-100 text-green-700" : "bg-brand-100 text-brand-500"
                    }`}>
                      {can ? "متاح" : "مغلق"}
                    </span>
                  </div>
                  <p className="text-[11px] text-brand-800/60 font-semibold mt-0.5">{r.points} نقطة · قيمة {formatPrice(r.price ?? 0)}</p>
                  
                  {/* Progress to this reward */}
                  <div className="mt-2.5">
                    <div className="flex justify-between text-[10px] font-bold mb-1">
                      <span className="text-brand-800/50">تقدمك</span>
                      <span className={can ? "text-green-600" : "text-brand-800/70"}>
                        {user.points} / {r.points} نقطة
                      </span>
                    </div>
                    <div className="h-1.5 bg-brand-100 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-700 ${
                          can ? "bg-green-500" : "bg-brand-300"
                        }`} 
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => handleRedeem(r)}
                  className={`shrink-0 rounded-xl font-extrabold text-xs px-4 py-2.5 active:scale-95 transition-transform ${can ? "bg-[#3b2a20] text-brand-50 hover:bg-[#5a4030]" : "bg-amber-50 text-amber-700 border border-amber-200"}`}
                >
                  {can ? "استبدال" : "ترقية"}
                </button>
              </div>
            </div>
          );
        })}
      </section>

      {/* How it works */}
      <section className="mt-6">
        <h2 className="font-black text-lg mb-3 flex items-center gap-2">
          <StarIcon className="w-5 h-5 text-amber-500" />
          كيف يعمل البرنامج؟
        </h2>
        <div className="space-y-2">
          {[
            { icon: "1", text: "اكسب نقاط مع كل طلب تستلمه (تضاف تلقائياً عند التسليم)" },
            { icon: "2", text: "كل منتج له نقاط محددة تظهر في صفحة تفاصيل المنتج" },
            { icon: "3", text: "اجمع النقاط وارتقِ بمستواك لتحصل على مزايا حصرية" },
            { icon: "4", text: "استبدل نقاطك بمشروبات مجانية من قسم المكافآت" },
          ].map((step, i) => (
            <div key={i} className="flex gap-3 bg-white border border-brand-100 rounded-2xl p-3">
              <div className="w-7 h-7 rounded-full bg-brand-100 flex items-center justify-center shrink-0 text-xs font-black text-brand-700">{step.icon}</div>
              <p className="text-sm font-semibold text-brand-900 pt-0.5">{step.text}</p>
            </div>
          ))}
        </div>
      </section>

      {showLocked && lockedReward && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-950/60 backdrop-blur-sm" onClick={() => { setShowLocked(false); setLockedReward(null); }}>
          <div className="w-full max-w-sm bg-white rounded-3xl p-6 animate-pop text-center" onClick={(e) => e.stopPropagation()}>
            <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-50 flex items-center justify-center mb-3">
              <LockIcon className="w-8 h-8 text-amber-600" />
            </div>
            <h3 className="text-lg font-extrabold text-brand-900">رسالة مستوى الحساب</h3>
            <p className="mt-2 text-sm text-brand-800/70">لشراء هذا المنتج تحتاج ترقية حسابك إلى المستوى التالي</p>
            <p className="mt-1 text-xs font-bold text-amber-700">{lockedReward.title}</p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button onClick={() => { setShowLocked(false); setLockedReward(null); }} className="rounded-2xl bg-brand-100 text-brand-900 font-extrabold text-sm py-3 active:scale-95 transition-transform">إغلاق</button>
              <button onClick={() => { setShowLocked(false); setLockedReward(null); router.push("/profile"); }} className="rounded-2xl bg-[#3b2a20] text-brand-50 font-extrabold text-sm py-3 active:scale-95 transition-transform">ترقية</button>
            </div>
          </div>
        </div>
      )}

      {msg && (
        <div className="fixed top-20 inset-x-4 max-w-lg mx-auto z-50 rounded-2xl bg-[#3b2a20] text-brand-50 text-sm font-bold py-3 text-center shadow-xl animate-pop">
          {msg}
        </div>
      )}

      {/* Confirm Modal */}
      {showConfirm && selectedReward && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-950/60 backdrop-blur-sm" onClick={() => { setShowConfirm(false); setSelectedReward(null); }}>
          <div className="w-full max-w-md bg-white rounded-3xl p-6 animate-pop" onClick={(e) => e.stopPropagation()}>
            <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-[#3b2a20] to-[#5a4030] flex items-center justify-center mb-4">
              <GiftIcon className="w-8 h-8 text-brand-50" />
            </div>
            <h3 className="text-lg font-extrabold text-center text-brand-900">تأكيد الاستبدال</h3>
            <p className="mt-2 text-center text-sm text-brand-800/70">
              هل تريد استبدال <span className="font-extrabold">{selectedReward.points} نقطة</span> بـ <span className="font-extrabold">{selectedReward.title}</span>؟
            </p>
            <div className="mt-4 rounded-2xl bg-brand-50 border border-brand-100 p-4 text-center">
              <p className="text-2xl font-black text-brand-900">{selectedReward.title}</p>
              <p className="text-sm font-bold text-brand-800/60 mt-1">قيمة {formatPrice(selectedReward.price ?? 0)}</p>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button onClick={() => { setShowConfirm(false); setSelectedReward(null); }} className="rounded-2xl bg-red-50 border border-red-100 text-red-600 font-extrabold text-sm py-3 active:scale-95 transition-transform">إلغاء</button>
              <button onClick={confirmRedeem} className="rounded-2xl bg-green-600 text-white font-extrabold text-sm py-3 active:scale-95 transition-transform">تأكيد الاستبدال</button>
            </div>
          </div>
        </div>
      )}

      <style>{`@keyframes pop{from{opacity:0;transform:scale(.9)}to{opacity:1;transform:scale(1)}}`}</style>
    </main>
  );
}