"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { BellIcon, ArrowLeftIcon, TrashIcon } from "@/components/icons";
import Link from "next/link";
import { useRouter } from "next/navigation";

type Notif = { id: string; title: string; body: string | null; created_at: string };

function EnableNotifications() {
  const [perm, setPerm] = useState<string>("default");
  useEffect(() => {
    if ("Notification" in window) setPerm(Notification.permission);
  }, []);
  if (!("Notification" in window) || perm === "granted") return null;
  return (
    <div className="mt-3 flex items-center justify-between gap-3 bg-white border border-brand-100 rounded-2xl p-3.5 shadow-sm shadow-brand-950/5">
      <div className="min-w-0">
        <p className="font-bold text-sm text-brand-900">الإشعارات الخارجية</p>
        <p className="text-[11px] text-brand-800/60 font-semibold">تفعيل التنبيهات حتى خارج التطبيق</p>
      </div>
      <button
        onClick={async () => {
          try {
            const p = await Notification.requestPermission();
            setPerm(p);
          } catch {}
        }}
        className="shrink-0 rounded-xl bg-brand-900 text-brand-50 font-extrabold text-xs px-4 py-2 active:scale-95 transition-transform"
      >
        {perm === "denied" ? "محظور" : "تفعيل"}
      </button>
    </div>
  );
}

export default function NotificationsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [rows, setRows] = useState<Notif[] | null>(null);

  useEffect(() => {
    let active = true;
    supabase
      .from("notifications")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        if (!active) return;
        const list = (data as Notif[]) ?? [];
        setRows(list);
        if (list[0]?.id) {
          try { window.localStorage.setItem("twoqahwa_seen_notif", list[0].id); } catch {}
        }
      });
    return () => {
      active = false;
    };
  }, []);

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
            <BellIcon className="w-10 h-10 text-brand-600" />
          </div>
          <h2 className="mt-5 text-lg font-black">يجب تسجيل الدخول أولاً</h2>
          <Link href="/login" className="mt-6 inline-block bg-brand-700 text-brand-50 font-extrabold text-sm px-8 py-3.5 rounded-full active:scale-95 transition-transform">
            تسجيل الدخول
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-lg px-4 pb-24">
      <div className="mt-2 flex items-center gap-2">
        <button
          onClick={() => router.back()}
          className="w-10 h-10 rounded-2xl bg-white shadow-sm shadow-brand-950/5 border border-brand-100 flex items-center justify-center text-brand-800 active:scale-95 transition-transform"
          aria-label="رجوع"
        >
          <ArrowLeftIcon className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-extrabold">الإشعارات</h1>
      </div>

      <EnableNotifications />

      {rows === null && <p className="mt-6 text-sm text-brand-800/60 font-bold">جاري التحميل...</p>}

      {rows?.length === 0 && (
        <div className="mt-16 text-center">
          <div className="w-20 h-20 mx-auto rounded-3xl bg-brand-100 flex items-center justify-center">
            <BellIcon className="w-8 h-8 text-brand-600" />
          </div>
          <p className="mt-4 font-bold">لا توجد إشعارات</p>
        </div>
      )}

      {rows && rows.length > 0 && (
        <div className="mt-4 space-y-2.5">
          {rows.map((n) => (
            <div key={n.id} className="bg-white border border-brand-100 rounded-2xl p-4 shadow-sm shadow-brand-950/5">
              <div className="flex items-start gap-3">
                <span className="w-9 h-9 rounded-xl bg-brand-100 flex items-center justify-center shrink-0">
                  <BellIcon className="w-4 h-4 text-brand-700" />
                </span>
                <div className="flex-1 min-w-0">
                  <p className="font-extrabold text-sm text-brand-900">{n.title}</p>
                  {n.body && <p className="text-xs text-brand-800/70 font-semibold mt-0.5 leading-relaxed">{n.body}</p>}
                  <p className="text-[10px] text-brand-800/40 font-semibold mt-1">
                    {new Intl.DateTimeFormat("ar-EG-u-nu-latn", { dateStyle: "medium", timeStyle: "short" }).format(new Date(n.created_at))}
                  </p>
                </div>
                <button
                  onClick={async () => {
                    await supabase.from("notifications").delete().eq("id", n.id);
                    setRows((p) => (p ?? []).filter((x) => x.id !== n.id));
                  }}
                  aria-label="حذف"
                  className="w-8 h-8 rounded-lg bg-red-50 text-red-500 flex items-center justify-center shrink-0"
                >
                  <TrashIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}