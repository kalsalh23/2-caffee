"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { formatPrice } from "@/lib/menu-config";
import { ClockIcon, CheckIcon } from "@/components/icons";
import { fetchSubRequests, SubRequest, remainingDuration, replacementProgress, hasReplacementsRemaining } from "@/lib/subscription";

type Plan = { id: string; title: string; time_label: string; price: number; image_url: string | null; product_ids: string[]; start_hour: number; end_hour: number; replacements_total_weekly: number; replacements_total_monthly: number };
type Prod = { id: string; name_ar: string; base_price: number; image_url: string | null };

export default function SubscriptionsPage() {
  const { user } = useAuth();
  const [plans, setPlans] = useState<Plan[] | null>(null);
  const [products, setProducts] = useState<Prod[]>([]);
  const [reqs, setReqs] = useState<SubRequest[]>([]);
  const [periods, setPeriods] = useState<Record<string, string>>({});
  const [discounts, setDiscounts] = useState<Record<string, { weekly: number; monthly: number }>>({});
  const [open, setOpen] = useState<Plan | null>(null);
  const [period, setPeriod] = useState<"monthly" | "weekly">("monthly");
  const [selected, setSelected] = useState<string[]>([]);
  const [confirmCancel, setConfirmCancel] = useState(false);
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
    const { data: dc } = await supabase.from("settings").select("key,value").like("key", "plan_discount_%");
    const dm: Record<string, { weekly: number; monthly: number }> = {};
    for (const r of (dc as Array<{ key: string; value: { weekly?: number; monthly?: number } }>) ?? []) dm[r.key.replace("plan_discount_", "")] = { weekly: r.value?.weekly ?? 15, monthly: r.value?.monthly ?? 35 };
    setDiscounts(dm);
  };

  useEffect(() => { load(); }, [user]);

  const reqFor = (planId: string) => reqs.find((r) => r.plan_id === planId && r.phone === user?.phone);
  const discountFor = (p: Plan, period: "monthly" | "weekly") => discounts[p.id]?.[period] ?? (period === "monthly" ? 35 : 15);
  const computed = () => {
    const sum = products.filter((x) => selected.includes(x.id)).reduce((s, x) => s + Number(x.base_price), 0);
    const d = open ? discountFor(open, period) : 0;
    const days = period === "monthly" ? 30 : 7;
    return Math.round(sum * (1 - d / 100) * days);
  };

  function openPlan(p: Plan) {
    setOpen(p); setSelected([]); setConfirmCancel(false);
    setPeriod((periods[p.id] as "monthly" | "weekly") ?? "monthly");
  }

  async function subscribe(p: Plan) {
    if (!user) return;
    if (selected.length === 0) { setMsg("اختر منتجاً واحداً على الأقل"); return; }
    const id = `subreq_${crypto.randomUUID()}`;
    await supabase.from("settings").insert({
      key: id,
      value: { id, phone: user.phone, name: user.name, plan_id: p.id, plan_title: p.title, period, product_ids: selected, amount: computed(), start_hour: p.start_hour, end_hour: p.end_hour, status: "pending", created_at: new Date().toISOString(), replacements_total: period === "weekly" ? Number(p.replacements_total_weekly ?? 0) : Number(p.replacements_total_monthly ?? 0), replacements_used: 0 },
    });
    setMsg("تم إرسال طلب الاشتراك، بانتظار الموافقة");
    setOpen(null); load();
  }

  async function cancelSub(p: Plan) {
    const existing = reqFor(p.id);
    if (!existing) return;
    await supabase.from("settings").delete().eq("key", existing.id);
    setMsg("تم إلغاء الاشتراك"); setConfirmCancel(false); setOpen(null); load();
  }

  useEffect(() => {
    if (msg) { const t = window.setTimeout(() => setMsg(null), 2500); return () => window.clearTimeout(t); }
  }, [msg]);

  return (
    <main className="mx-auto max-w-lg px-4 pb-24">
      <div className="mt-3 rounded-3xl bg-gradient-to-bl from-[#3b2a20] via-[#4a3527] to-[#5a4030] text-brand-50 p-6 relative overflow-hidden">
        <div className="absolute -bottom-8 -left-8 w-32 h-32 rounded-full bg-white/5" />
        <p className="text-brand-200 text-xs font-bold">اشتراكات</p>
        <h1 className="text-2xl font-extrabold mt-1.5">باقات قهوة 2</h1>
        <p className="text-sm text-brand-100/80 mt-2 font-bold">اختر الباقة والمنتجات ثم اشترك</p>
      </div>

      {plans === null && <p className="mt-6 text-sm text-brand-800/60 font-bold text-center">جاري التحميل...</p>}
      {plans?.length === 0 && <p className="mt-6 text-sm text-brand-800/60 font-bold text-center">لا توجد باقات حالياً</p>}

      <div className="mt-4 grid grid-cols-2 gap-3">
        {plans?.map((p) => {
          const r = reqFor(p.id);
          const per = periods[p.id] === "weekly" ? "أسبوعي" : "شهري";
          return (
            <button key={p.id} onClick={() => openPlan(p)} className="bg-white border border-brand-100 rounded-2xl overflow-hidden shadow-sm shadow-brand-950/5 text-start active:scale-[.98] transition-transform">
              <div className="relative aspect-[4/3] bg-brand-100 flex items-center justify-center text-4xl overflow-hidden">
                {p.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.image_url} alt="" className="w-full h-full object-cover" />
                ) : "🎁"}
                {r?.status === "approved" && <span className="absolute top-2 end-2 bg-green-600 text-white text-[10px] font-black px-2 py-0.5 rounded-md">مشترك</span>}
                {r?.status === "pending" && <span className="absolute top-2 end-2 bg-amber-500 text-white text-[10px] font-black px-2 py-0.5 rounded-md">قيد المراجعة</span>}
                <span className="absolute bottom-2 left-2 bg-green-600 text-white text-[10px] font-black px-2 py-0.5 rounded-md">خصم {discountFor(p, per === "أسبوعي" ? "weekly" : "monthly")}%</span>
              </div>
              <div className="p-3">
                <p className="font-extrabold text-sm text-brand-900 truncate">{p.title}</p>
                <p className="text-[11px] text-brand-800/60 font-semibold">{p.time_label} · {per}</p>
                <p className="mt-1 font-black text-green-600 text-sm">خصم {discountFor(p, per === "أسبوعي" ? "weekly" : "monthly")}%</p>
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
                <span className="font-black text-brand-700 text-sm">{open.time_label}</span>
              </div>

              {reqFor(open.id)?.status === "approved" ? (
                confirmCancel ? (
                  <div className="space-y-3">
                    <p className="text-sm font-bold text-red-600 bg-red-50 border border-red-100 rounded-2xl p-3 text-center">
                      سيتم فقدان اشتراكك ومزايا المشروبات المجانية. هل تريد التأكيد؟
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                      <button onClick={() => setConfirmCancel(false)} className="rounded-2xl bg-white border-brand-200 text-brand-900 font-extrabold text-sm py-3">تراجع</button>
                      <button onClick={() => cancelSub(open)} className="rounded-2xl bg-red-600 text-white font-extrabold text-sm py-3">تأكيد الإلغاء</button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="rounded-2xl bg-brand-50 border border-brand-100 p-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold text-brand-800/70">نوع الاشتراك</span>
                        <span className="font-bold text-brand-900">{reqFor(open.id)?.period === "weekly" ? "أسبوعي" : "شهري"}</span>
                      </div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold text-brand-800/70">المدة المتبقية</span>
                        <span className="font-bold text-brand-900">{remainingDuration(reqFor(open.id)!).days} يوم · {remainingDuration(reqFor(open.id)!).hours} ساعة</span>
                      </div>
                      <p className="text-xs font-bold text-brand-800/70 mb-1">المنتجات المشمولة</p>
                      <div className="space-y-1 max-h-40 overflow-y-auto pr-1">
                        {products.filter((pr) => open.product_ids.includes(pr.id)).map((pr) => (
                          <div key={pr.id} className="flex items-center justify-between text-sm font-semibold">
                            <span>{pr.name_ar}</span>
                            <span className={hasReplacementsRemaining(reqFor(open.id)!) ? "text-green-600" : "text-brand-400"}>
                              {hasReplacementsRemaining(reqFor(open.id)!) ? "مجاني" : "مدفوع"}
                            </span>
                          </div>
                        ))}
                      </div>
                      <div className="mt-2 pt-2 border-t border-brand-100/50">
                        <p className="text-xs font-bold text-brand-800/70 mb-1">استبدالات الباقة</p>
                        <div className="w-full bg-brand-200/40 rounded-full h-2">
                          <div className="bg-brand-700 h-2 rounded-full" style={{ width: `${replacementProgress(reqFor(open.id)!).pct}%` }} />
                        </div>
                        <p className="text-[11px] text-brand-800/60 font-bold text-center mt-1">
                          {`تم استخدامها ${replacementProgress(reqFor(open.id)!).used} من ${replacementProgress(reqFor(open.id)!).total === 0 ? "غير محدودة" : replacementProgress(reqFor(open.id)!).total} · المتبقي ${replacementProgress(reqFor(open.id)!).total === 0 ? "∞" : Math.max(0, replacementProgress(reqFor(open.id)!).total - replacementProgress(reqFor(open.id)!).used)}`}
                        </p>
                      </div>
                    </div>
                    <button onClick={() => setConfirmCancel(true)} className="w-full rounded-2xl bg-red-50 border border-red-100 text-red-600 font-extrabold text-sm py-3.5">إلغاء الاشتراك</button>
                  </div>
                )
              ) : reqFor(open.id)?.status === "pending" ? (
                <button disabled className="w-full rounded-2xl bg-brand-100 text-brand-400 font-extrabold text-sm py-3.5">بانتظار الموافقة</button>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <button onClick={() => setPeriod("monthly")} className={`rounded-xl py-2.5 text-sm font-bold border ${period === "monthly" ? "bg-[#3b2a20] text-brand-50 border-[#3b2a20]" : "bg-white border-brand-200 text-brand-900"}`}>شهري</button>
                    <button onClick={() => setPeriod("weekly")} className={`rounded-xl py-2.5 text-sm font-bold border ${period === "weekly" ? "bg-[#3b2a20] text-brand-50 border-[#3b2a20]" : "bg-white border-brand-200 text-brand-900"}`}>أسبوعي</button>
                  </div>

                  <div>
                    <p className="text-xs font-bold text-brand-800/70 mb-1.5">اختر المنتجات المشمولة</p>
                    <div className="space-y-1.5 max-h-52 overflow-y-auto">
                      {products.filter((pr) => open.product_ids.includes(pr.id)).map((pr) => {
                        const on = selected.includes(pr.id);
                        return (
                          <button
                            key={pr.id}
                            onClick={() => setSelected((s) => s.includes(pr.id) ? s.filter((x) => x !== pr.id) : [...s, pr.id])}
                            className={`w-full flex items-center gap-2.5 p-2 rounded-xl border text-start transition-colors ${on ? "bg-[#3b2a20] text-brand-50 border-[#3b2a20]" : "bg-white border-brand-100"}`}
                          >
                            <span className="w-9 h-9 rounded-lg bg-brand-100 flex items-center justify-center overflow-hidden shrink-0">
                              {pr.image_url ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={pr.image_url} alt="" className="w-full h-full object-cover" />
                              ) : "☕"}
                            </span>
                            <span className="flex-1 truncate text-sm font-bold">{pr.name_ar}</span>
                            <span className="text-[11px] font-semibold opacity-80">{formatPrice(Number(pr.base_price))}</span>
                            <span className={`w-5 h-5 rounded-md border flex items-center justify-center ${on ? "bg-brand-50 border-brand-50" : "border-brand-300"}`}>
                              {on && <CheckIcon className="w-3.5 h-3.5 text-brand-900" />}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="rounded-2xl bg-brand-50 border border-brand-100 p-3 flex items-center justify-between">
                    <span className="text-sm font-bold text-brand-800/70">سعر الباقة</span>
                    <span className="font-black text-brand-700">{formatPrice(computed())}</span>
                  </div>

                  {!user ? (
                    <Link href="/login" className="block text-center rounded-2xl bg-brand-900 text-brand-50 font-extrabold text-sm py-3.5">تسجيل الدخول للاشتراك</Link>
                  ) : (
                    <button
                      onClick={() => subscribe(open)}
                      disabled={selected.length === 0}
                      className="w-full rounded-2xl bg-green-600 text-white font-extrabold text-sm py-3.5 active:scale-95 transition-transform disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      {selected.length === 0 ? "اختر منتجات أولاً" : "اشتراك"}
                    </button>
                  )}
                </>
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
