"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { ClockIcon } from "@/components/icons";

const lira = (n: number) => `${Number(n || 0).toLocaleString("en-US")} ل.س`;

type Plan = { id: string; title: string; time_label: string; price: number; image_url: string | null; product_ids: string[]; start_hour: number; end_hour: number };
type Req = { id: string; plan_id: string; status: string };

export default function SubscriptionsPage() {
  const { user } = useAuth();
  const [plans, setPlans] = useState<Plan[] | null>(null);
  const [reqs, setReqs] = useState<Req[]>([]);
  const [open, setOpen] = useState<Plan | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const load = async () => {
    const { data } = await supabase.from("subscription_plans").select("*").eq("active", true).order("sort_order");
    setPlans((data as Plan[]) ?? []);
    if (user) {
      const { data: r } = await supabase.from("subscription_requests").select("id,plan_id,status").eq("phone", user.phone);
      setReqs((r as Req[]) ?? []);
    }
  };

  useEffect(() => { load(); }, [user]);

  function reqFor(planId: string) {
    return reqs.find((r) => r.plan_id === planId);
  }

  async function subscribe(p: Plan) {
    if (!user) return;
    const existing = reqFor(p.id);
    if (existing?.status === "approved") {
      await supabase.from("subscription_requests").delete().eq("id", existing.id);
      setMsg("تم إلغاء الاشتراك");
      load();
      return;
    }
    if (existing) return;
    const { error } = await supabase.from("subscription_requests").insert({ plan_id: p.id, phone: user.phone, name: user.name, status: "pending" });
    if (error) { setMsg("تعذر إرسال الطلب"); return; }
    setMsg("تم إرسال طلب الاشتراك، بانتظار الموافقة");
    load();
  }

  useEffect(() => {
    if (msg) { const t = window.setTimeout(() => setMsg(null), 2500); return () => window.clearTimeout(t); }
  }, [msg]);

  return (
    <main className="mx-auto max-w-lg px-4 pb-24">
      <div className="mt-3 rounded-3xl bg-gradient-to-bl from-[#3b2a20] via-[#4a3527] to-[#5a4030] text-brand-50 p-6 relative overflow-hidden">
        <div className="absolute -bottom-8 -left-8 w-32 h-32 rounded-full bg-white/5" />
        <p className="text-brand-200 text-xs font-bold">اشتراكات شهرية</p>
        <h1 className="text-2xl font-extrabold mt-1.5">باقات قهوة 2</h1>
        <p className="text-sm text-brand-100/80 mt-2 font-bold">اختر الباقة المناسبة لوقتك واستمتع بالقهوة المختصة</p>
      </div>

      {plans === null && <p className="mt-6 text-sm text-brand-800/60 font-bold text-center">جاري التحميل...</p>}
      {plans?.length === 0 && <p className="mt-6 text-sm text-brand-800/60 font-bold text-center">لا توجد باقات حالياً</p>}

      <div className="mt-4 grid grid-cols-2 gap-3">
        {plans?.map((p) => {
          const r = reqFor(p.id);
          return (
            <button key={p.id} onClick={() => setOpen(p)} className="bg-white border border-brand-100 rounded-2xl overflow-hidden shadow-sm shadow-brand-950/5 text-start active:scale-[.98] transition-transform">
              <div className="relative aspect-[4/3] bg-brand-100 flex items-center justify-center text-4xl overflow-hidden">
                {p.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.image_url} alt="" className="w-full h-full object-cover" />
                ) : "🎁"}
                {r?.status === "approved" && (
                  <span className="absolute top-2 end-2 bg-green-600 text-white text-[10px] font-black px-2 py-0.5 rounded-md">مشترك</span>
                )}
                {r?.status === "pending" && (
                  <span className="absolute top-2 end-2 bg-amber-500 text-white text-[10px] font-black px-2 py-0.5 rounded-md">قيد المراجعة</span>
                )}
              </div>
              <div className="p-3">
                <p className="font-extrabold text-sm text-brand-900 truncate">{p.title}</p>
                <p className="text-[11px] text-brand-800/60 font-semibold">{p.time_label}</p>
                <p className="mt-1 font-black text-brand-700 text-sm">{lira(Number(p.price))}</p>
              </div>
            </button>
          );
        })}
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-950/60 backdrop-blur-sm" onClick={() => setOpen(null)}>
          <div className="w-full max-w-md bg-white rounded-3xl overflow-hidden animate-pop max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="relative aspect-[16/9] bg-brand-100 flex items-center justify-center text-5xl overflow-hidden">
              {open.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={open.image_url} alt="" className="w-full h-full object-cover" />
              ) : "🎁"}
            </div>
            <div className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-extrabold text-brand-900">{open.title}</h3>
                <span className="font-black text-brand-700">{lira(Number(open.price))}</span>
              </div>
              <p className="flex items-center gap-2 text-sm font-bold text-brand-800/70">
                <ClockIcon className="w-4 h-4 text-brand-600" />
                {open.time_label}
              </p>
              <p className="text-xs font-semibold text-brand-800/60">{open.product_ids?.length ?? 0} منتج مشمول</p>
              {!user ? (
                <Link href="/login" className="block text-center rounded-2xl bg-brand-900 text-brand-50 font-extrabold text-sm py-3.5">تسجيل الدخول للاشتراك</Link>
              ) : (
                <button
                  onClick={() => subscribe(open)}
                  className={`w-full rounded-2xl font-extrabold text-sm py-3.5 active:scale-95 transition-transform ${reqFor(open.id)?.status === "approved" ? "bg-red-50 border border-red-100 text-red-600" : "bg-green-600 text-white"}`}
                >
                  {reqFor(open.id)?.status === "approved" ? "إلغاء الاشتراك" : reqFor(open.id)?.status === "pending" ? "بانتظار الموافقة" : "اشتراك"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {msg && (
        <div className="fixed top-16 inset-x-4 max-w-lg mx-auto z-[60] rounded-2xl bg-[#3b2a20] text-brand-50 text-sm font-bold py-3 text-center shadow-xl animate-pop">{msg}</div>
      )}
    </main>
  );
}
