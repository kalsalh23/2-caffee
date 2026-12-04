"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { formatPrice } from "@/lib/menu-config";
import { ClockIcon } from "@/components/icons";

type Plan = { id: string; title: string; time_label: string; price: number };

export default function SubscriptionsPage() {
  const [plans, setPlans] = useState<Plan[] | null>(null);

  useEffect(() => {
    supabase.from("subscription_plans").select("*").eq("active", true).order("sort_order").then(({ data }) => {
      setPlans((data as Plan[]) ?? []);
    });
  }, []);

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

      <div className="mt-4 space-y-3">
        {plans?.map((p) => (
          <div key={p.id} className="bg-white border border-brand-100 rounded-2xl p-4 shadow-sm shadow-brand-950/5 flex items-center justify-between">
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-11 h-11 rounded-2xl bg-brand-100 flex items-center justify-center shrink-0">
                <ClockIcon className="w-5 h-5 text-brand-700" />
              </span>
              <div className="min-w-0">
                <p className="font-extrabold text-sm text-brand-900 truncate">{p.title}</p>
                <p className="text-[11px] text-brand-800/60 font-semibold">{p.time_label}</p>
              </div>
            </div>
            <span className="font-black text-brand-700 text-sm whitespace-nowrap">{formatPrice(Number(p.price))}</span>
          </div>
        ))}
      </div>
    </main>
  );
}