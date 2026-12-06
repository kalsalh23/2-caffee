"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { ClockIcon } from "@/components/icons";
import { fetchSubRequests, SubRequest } from "@/lib/subscription";

const lira = (n: number) => `${Number(n || 0).toLocaleString("en-US")} ل.س`;

type Plan = { id: string; title: string; time_label: string; price: number; image_url: string | null; product_ids: string[]; start_hour: number; end_hour: number };
type Prod = { id: string; name_ar: string; base_price: number; image_url: string | null };

export default function SubscriptionsPage() {
  const { user } = useAuth();
  const [plans, setPlans] = useState<Plan[] | null>(null);
  const [products, setProducts] = useState<Prod[]>([]);
  const [reqs, setReqs] = useState<SubRequest[]>([]);
  const [periods, setPeriods] = useState<Record<string, string>>({});
  const [open, setOpen] = useState<Plan | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [msg, setMsg] = useState<string | null>(null);

  const load = async () => {
    const { data } = await supabase.from("subscription_plans").select("*").eq("active", true).order("sort_order");
    setPlans((data as Plan[]) ?? []);
    const { data: prods } = await supabase.from("products").select("id,name_ar,base_price,image_url").order("name_ar");
    setProducts((prods as Prod[]) ?? []);
    setReqs(await fetchSubRequests());
    const { data: pm } = await supabase.from("settings").select("key,value").like("key", "plan_period_%");
    const map: Record<string, string> = {};
    for (const r of (pm as Array<{ key: string; value: { period: string } }>) ?? []) map[r.key.replace("plan_period_", "")] = r.value?.period ?? "monthly";
    setPeriods(map);
  };

  useEffect(() => { load(); }, [user]);

  const reqFor = (planId: string) => reqs.find((r) => r.plan_id === planId && r.phone === user?.phone);

  const computed = (p: Plan) => {
    const sum = products.filter((x) => selected.includes(x.id)).reduce((s, x) => s + Number(x.base_price), 0);
    return Math.max(0, sum - 750);
  };

  function openPlan(p: Plan) {
    setOpen(p);
    setSelected([]);
  }

  async function subscribe(p: Plan) {
    if (!user) return;
    if (selected.length === 0) { setMsg("اختر منتجاً واحداً على الأقل"); return; }
    const existing = reqFor(p.id);
    if (existing?.status === "approved") {
      await supabase.from("settings").delete().eq("key", existing.id);
      setMsg("تم إلغاء الاشتراك"); load(); return;
    }
    if (existing) { setMsg("طلبك قيد المراجعة"); return; }
    const id = `subreq_${crypto.randomUUID()}`;
    await supabase.from("settings").insert({
      key: id,
      value: { id, phone: user.phone, name: user.name, plan_id: p.id, plan_title: p.title, period: periods[p.id] ?? "monthly", product_ids: selected, amount: computed(p), start_hour: p.start_hour, end_hour: p.end_hour, status: "pending", created_at: new Date().toISOString() },
    });
    setMsg("تم إرسال طلب الاشتراك، بانتظار الموافقة");
    setOpen(null); load();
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
        <p className="text-sm text-brand-100/80 mt-2 font-bold">اختر الباقة والمنتجات ثم اشترك</p>
      </div>

      {plans === null && <p className="mt-6 text-sm text-brand-800/60 font-bold text-center">جاري التحميل...</p>}
      {plans?.length === 0 && <p className="mt-6 text-sm text-brand-800/60 font-bold text-center">لا توجد باقات حالياً</p>}

      <div className="mt-4 grid grid-cols-2 gap-3">
        {plans?.map((p) => {
          const r = reqFor(p.id);
          return (
            <button key={p.id} onClick={() => openPlan(p)} className="bg-white border border-brand-100 rounded-2xl overflow-hidden shadow-sm shadow-brand-950/5 text-start active:scale-[.98] transition-transform">
              <div className="relative aspect-[4/3] bg-brand-100 flex items-center justify-center text-4xl overflow-hidden">
                {p.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.image_url} alt="" className="w-full h-full object-cover" />
                ) : "🎁"}
                {r?.status === "approved" && <span className="absolute top-2 end-2 bg-green-600 text-white text-[10px] font-black px-2 py-0.5 rounded-md">مشترك</span>}
                {r?.status === "pending" && <span className="absolute top-2 end-2 bg-amber-500 text-white text-[10px] font-black px-2 py-0.5 rounded-md">قيد المراجعة</span>}
              </div>
              <div className="p-3">
                <p className="font-extrabold text-sm text-brand-900 truncate">{p.title}</p>
                <p className="text-[11px] text-brand-800/60 font-semibold">{p.time_label} · {periods[p.id] === "weekly" ? "أسبوعي" : "شهري"}</p>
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
                <span className="font-black text-brand-700">{open.time_label} · {periods[open.id] === "weekly" ? "أسبوعي" : "شهري"}</span>
              </div>

              <div>
                <p className="text-xs font-bold text-brand-800/70 mb-1.5">اختر المنتجات المشمولة (يمكن اختيار عدة)</p>
                <div className="max-h-48 overflow-y-auto border border-brand-100 rounded-2xl p-2 space-y-1">
                  {products.map((pr) => (
                    <label key={pr.id} className="flex items-center gap-2 text-sm font-semibold text-brand-900 p-1.5 rounded-lg hover:bg-brand-50">
                      <input type="checkbox" checked={selected.includes(pr.id)} onChange={() => setSelected((s) => s.includes(pr.id) ? s.filter((x) => x !== pr.id) : [...s, pr.id])} />
                      <span className="flex-1 truncate">{pr.name_ar}</span>
                      <span className="text-[11px] text-brand-800/60">{lira(Number(pr.base_price))}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl bg-brand-50 border border-brand-100 p-3 flex items-center justify-between">
                <span className="text-sm font-bold text-brand-800/70">سعر الباقة</span>
                <span className="font-black text-brand-700">{lira(computed(open))}</span>
              </div>

              {!user ? (
                <Link href="/login" className="block text-center rounded-2xl bg-brand-900 text-brand-50 font-extrabold text-sm py-3.5">تسجيل الدخول للاشتراك</Link>
              ) : (
                <button
                  onClick={() => subscribe(open)}
                  disabled={selected.length === 0 || reqFor(open.id)?.status === "pending"}
                  className={`w-full rounded-2xl font-extrabold text-sm py-3.5 active:scale-95 transition-transform disabled:opacity-40 disabled:cursor-not-allowed ${reqFor(open.id)?.status === "approved" ? "bg-red-50 border border-red-100 text-red-600" : "bg-green-600 text-white"}`}
                >
                  {reqFor(open.id)?.status === "approved" ? "إلغاء الاشتراك" : reqFor(open.id)?.status === "pending" ? "بانتظار الموافقة" : selected.length === 0 ? "اختر منتجات أولاً" : "اشتراك"}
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