"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { levelName } from "@/lib/subscription";
import { ArrowLeftIcon, TrophyIcon } from "@/components/icons";
import Logo from "@/components/Logo";

type Cust = { name: string; phone: string; points: number };

export default function TopCustomersPage() {
  const router = useRouter();
  const [rows, setRows] = useState<Cust[] | null>(null);
  const [avatars, setAvatars] = useState<Record<string, string>>({});
  const [levelNames, setLevelNames] = useState<Record<string, string>>({});

  useEffect(() => {
    supabase.from("customers").select("name,phone,points").order("points", { ascending: false }).limit(10).then(async ({ data }) => {
      const list = (data as Cust[]) ?? [];
      setRows(list);
      const entries = await Promise.all(list.map(async (c) => [c.phone, await levelName(c.phone)] as const));
      setLevelNames(Object.fromEntries(entries));
    });
    supabase.from("settings").select("key,value").like("key", "avatar_%").then(({ data }) => {
      const m: Record<string, string> = {};
      for (const r of (data as Array<{ key: string; value: { url?: string } }>) ?? []) m[r.key.replace("avatar_", "")] = r.value?.url ?? "";
      setAvatars(m);
    });
  }, []);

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
          <TrophyIcon className="w-8 h-8 text-amber-300" />
          <div>
            <p className="text-brand-200 text-xs font-bold">الأكثر ولاءً</p>
            <p className="text-lg font-extrabold">أفضل 10 عملاء</p>
          </div>
        </div>
      </div>

      {rows === null && <p className="mt-6 text-sm text-brand-800/60 font-bold text-center">جاري التحميل...</p>}
      {rows?.length === 0 && <p className="mt-6 text-sm text-brand-800/60 font-bold text-center">لا يوجد عملاء بعد</p>}

      {rows && rows.length > 0 && (
        <div className="mt-4 space-y-4">
          {/* 1st place - centered circle */}
          <div className="flex flex-col items-center gap-2">
            <div className="w-24 h-24 rounded-full bg-cyan-50 border-4 border-cyan-300 flex items-center justify-center overflow-hidden shadow-lg">
              {avatars[rows[0].phone] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={avatars[rows[0].phone]} alt="" className="w-full h-full object-cover" />
              ) : (
                <Logo size={40} />
              )}
            </div>
            <p className="font-extrabold text-base text-center">{rows[0].name}</p>
            <p className="text-xs font-semibold text-cyan-700">{rows[0].points.toLocaleString("en-US")} نقطة</p>
            <span className="text-xs font-black text-cyan-700 bg-cyan-100 rounded-full px-3 py-1">1</span>
          </div>

          {/* 2nd and 3rd place - same row */}
          {rows.length >= 2 && (
            <div className="flex justify-center gap-10">
              {[rows[1], rows[2]].filter(Boolean).map((c, idx) => (
                <div key={c.phone} className="flex flex-col items-center gap-2">
                  <div className="w-18 h-18 rounded-full bg-amber-50 border-4 border-amber-300 flex items-center justify-center overflow-hidden shadow-md" style={{ width: "72px", height: "72px" }}>
                    {avatars[c.phone] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={avatars[c.phone]} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <Logo size={28} />
                    )}
                  </div>
                  <p className="font-extrabold text-xs text-center">{c.name}</p>
                  <p className="text-[10px] font-semibold text-amber-700">{c.points.toLocaleString("en-US")} نقطة</p>
                  <span className="text-xs font-black text-amber-700 bg-amber-100 rounded-full px-2.5 py-0.5">{idx + 2}</span>
                </div>
              ))}
            </div>
          )}

          {/* Rest - each on its own row */}
          {rows.slice(3).map((c, i) => (
            <div key={c.phone} className="flex items-center gap-3 rounded-2xl border p-3 bg-brand-50 border-brand-200 text-brand-700">
              <span className="w-7 text-center font-black text-sm">{i + 4}</span>
              <div className="w-11 h-11 rounded-2xl bg-white/70 backdrop-blur flex items-center justify-center font-extrabold text-lg shrink-0 overflow-hidden">
                {avatars[c.phone] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={avatars[c.phone]} alt="" className="w-full h-full object-cover" />
                ) : (
                  <Logo size={20} />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-extrabold text-sm truncate">{c.name}</p>
                <p className="text-[11px] font-semibold opacity-70">{levelNames[c.phone] ?? ""}</p>
              </div>
              <span className="font-black text-sm whitespace-nowrap">{c.points.toLocaleString("en-US")}</span>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
