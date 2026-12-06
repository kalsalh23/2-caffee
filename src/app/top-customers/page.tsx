"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { ArrowLeftIcon, CrownIcon } from "@/components/icons";

type Level = { name: string; points: number; rewards: string[] };
type Cust = { name: string; phone: string; points: number };

export default function TopCustomersPage() {
  const router = useRouter();
  const [rows, setRows] = useState<Cust[] | null>(null);
  const [levels, setLevels] = useState<Level[]>([]);
  const [avatars, setAvatars] = useState<Record<string, string>>({});

  useEffect(() => {
    supabase.from("customers").select("name,phone,points").order("points", { ascending: false }).limit(10).then(({ data }) => {
      setRows((data as Cust[]) ?? []);
    });
    supabase.from("settings").select("value").eq("key", "points_levels").maybeSingle().then(({ data }) => {
      const lv = (data?.value as { levels?: Level[] })?.levels;
      if (lv?.length) setLevels(lv);
    });
    supabase.from("settings").select("key,value").like("key", "avatar_%").then(({ data }) => {
      const m: Record<string, string> = {};
      for (const r of (data as Array<{ key: string; value: { url?: string } }>) ?? []) m[r.key.replace("avatar_", "")] = r.value?.url ?? "";
      setAvatars(m);
    });
  }, []);

  const levelOf = (points: number) => {
    const sorted = [...levels].sort((a, b) => a.points - b.points);
    return [...sorted].reverse().find((l) => points >= l.points)?.name ?? sorted[0]?.name ?? "vip1";
  };

  const rankStyle = (i: number) => {
    if (i === 0) return "bg-cyan-50 border-cyan-300 text-cyan-700";
    if (i === 1 || i === 2) return "bg-amber-50 border-amber-300 text-amber-700";
    return "bg-brand-50 border-brand-200 text-brand-700";
  };

  return (
    <main className="mx-auto max-w-lg px-4 pb-24">
      <div className="mt-2 flex items-center gap-2">
        <button onClick={() => router.back()} className="w-10 h-10 rounded-2xl bg-white shadow-sm border border-brand-100 flex items-center justify-center text-brand-800 active:scale-95 transition-transform" aria-label="رجوع">
          <ArrowLeftIcon className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-extrabold">العملاء المميزون</h1>
      </div>

      <div className="mt-3 rounded-3xl bg-gradient-to-bl from-[#3b2a20] via-[#4a3527] to-[#5a4030] text-brand-50 p-5 relative overflow-hidden">
        <div className="absolute -bottom-8 -left-8 w-32 h-32 rounded-full bg-white/5" />
        <div className="relative flex items-center gap-3">
          <CrownIcon className="w-8 h-8 text-amber-300" />
          <div>
            <p className="text-brand-200 text-xs font-bold">الأكثر ولاءً</p>
            <p className="text-lg font-extrabold">أفضل 10 عملاء</p>
          </div>
        </div>
      </div>

      {rows === null && <p className="mt-6 text-sm text-brand-800/60 font-bold text-center">جاري التحميل...</p>}
      {rows?.length === 0 && <p className="mt-6 text-sm text-brand-800/60 font-bold text-center">لا يوجد عملاء بعد</p>}

      <div className="mt-4 space-y-2.5">
        {rows?.map((c, i) => (
          <div key={c.phone} className={`flex items-center gap-3 rounded-2xl border p-3 ${rankStyle(i)}`}>
            <span className="w-7 text-center font-black text-sm">{i + 1}</span>
            <div className="w-11 h-11 rounded-2xl bg-white/70 backdrop-blur flex items-center justify-center font-extrabold text-lg shrink-0 overflow-hidden">
              {avatars[c.phone] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={avatars[c.phone]} alt="" className="w-full h-full object-cover" />
              ) : (
                c.name.charAt(0)
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-extrabold text-sm truncate">{c.name}</p>
              <p className="text-[11px] font-semibold opacity-70">{levelOf(c.points)}</p>
            </div>
            <span className="font-black text-sm whitespace-nowrap">{c.points.toLocaleString("en-US")}</span>
          </div>
        ))}
      </div>
    </main>
  );
}