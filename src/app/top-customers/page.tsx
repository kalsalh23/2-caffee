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
      for (const r of (data as Array<{ key: string; value: { url: string } }>) ?? []) m[r.key.replace("avatar_", "")] = r.value?.url;
      setAvatars(m);
    });
  }, []);

  const levelOf = (points: number) => {
    const sorted = [...levels].sort((a, b) => a.points - b.points);
    return [...sorted].reverse().find((l) => points >= l.points)?.name ?? sorted[0]?.name ?? "vip1";
  };

  const avatarOf = (c: Cust) => avatars[c.phone];

  return (
    <main className="mx-auto max-w-lg px-4 pb-24">
      <div className="mt-2 flex items-center gap-2">
        <button onClick={() => router.back()} className="w-10 h-10 rounded-2xl bg-white shadow-sm border border-brand-100 flex items-center justify-center text-brand-800 active:scale-95 transition-transform" aria-label="رجوع">
          <ArrowLeftIcon className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-extrabold">العملاء المميزون</h1>
      </div>

      {rows === null && <p className="mt-6 text-sm text-brand-800/60 font-bold text-center">جاري التحميل...</p>}
      {rows?.length === 0 && <p className="mt-6 text-sm text-brand-800/60 font-bold text-center">لا يوجد عملاء بعد</p>}

      {rows && rows.length > 0 && (
        <>
          {/* 1st place - hero podium card */}
          <div className="mt-4 rounded-3xl bg-gradient-to-b from-[#2a211b] to-[#3b2a20] text-brand-50 p-5 relative overflow-hidden shadow-xl">
            <div className="absolute -top-6 left-1/2 -translate-x-1/2">
              <CrownIcon className="w-10 h-10 text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.7)]" />
            </div>
            <div className="mt-6 flex flex-col items-center text-center">
              <div className="w-20 h-20 rounded-full p-0.5 bg-gradient-to-b from-cyan-300 to-cyan-500">
                <div className="w-full h-full rounded-full bg-[#2a211b] flex items-center justify-center overflow-hidden">
                  {avatarOf(rows[0]) ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={avatarOf(rows[0])} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-3xl font-extrabold">{rows[0].name.charAt(0)}</span>
                  )}
                </div>
              </div>
              <p className="mt-2 text-lg font-extrabold">{rows[0].name}</p>
              <p className="text-xs font-bold text-cyan-300">{levelOf(rows[0].points)}</p>
              <p className="mt-1 text-2xl font-black text-amber-300">{rows[0].points.toLocaleString("en-US")} <span className="text-sm">نقطة</span></p>
            </div>
          </div>

          {/* 2nd & 3rd - side by side podium */}
          <div className="mt-3 grid grid-cols-2 gap-3">
            {[rows[1], rows[2]].map((c, i) => {
              if (!c) return <div key={i} />;
              const place = i + 2;
              return (
                <div key={c.phone} className={`rounded-2xl p-4 border-2 ${place === 2 ? "bg-slate-50 border-slate-300" : "bg-amber-50 border-amber-300"}`}>
                  <div className="flex items-center justify-between">
                    <span className={`w-7 h-7 rounded-full text-white text-xs font-black flex items-center justify-center ${place === 2 ? "bg-slate-400" : "bg-amber-500"}`}>{place}</span>
                    <div className={`w-14 h-14 rounded-full overflow-hidden border-2 ${place === 2 ? "border-slate-300" : "border-amber-300"}`}>
                      {avatarOf(c) ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={avatarOf(c)} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full bg-white flex items-center justify-center text-xl font-extrabold text-brand-700">{c.name.charAt(0)}</div>
                      )}
                    </div>
                  </div>
                  <p className="mt-2 font-extrabold text-sm truncate text-brand-900">{c.name}</p>
                  <p className="text-[11px] font-bold text-brand-600">{levelOf(c.points)}</p>
                  <p className="mt-1 font-black text-brand-800 text-sm">{c.points.toLocaleString("en-US")}</p>
                </div>
              );
            })}
          </div>

          {/* rest */}
          {rows.length > 3 && (
            <div className="mt-3 space-y-2">
              {rows.slice(3).map((c, i) => (
                <div key={c.phone} className="flex items-center gap-3 rounded-2xl border border-brand-200 bg-white p-3">
                  <span className="w-6 text-center font-black text-brand-500">{i + 4}</span>
                  <div className="w-10 h-10 rounded-xl overflow-hidden bg-brand-100 flex items-center justify-center font-extrabold text-brand-700 shrink-0">
                    {avatarOf(c) ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={avatarOf(c)} alt="" className="w-full h-full object-cover" />
                    ) : c.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm truncate text-brand-900">{c.name}</p>
                    <p className="text-[11px] font-semibold text-brand-500">{levelOf(c.points)}</p>
                  </div>
                  <span className="font-black text-brand-700 text-sm">{c.points.toLocaleString("en-US")}</span>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </main>
  );
}