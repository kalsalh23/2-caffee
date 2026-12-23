"use client";

import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import { BellIcon } from "@/components/icons";

const LAST_ID_KEY = "twoqahwa_last_notif";
const PERM_KEY = "twoqahwa_notif_perm_asked";

function playLoudChime() {
  try {
    const Ctx = (window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext) as typeof AudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(0.9, now + 0.02);
    master.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);
    master.connect(ctx.destination);

    [880, 1174.66, 1567.98].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.6, now + 0.02 + i * 0.12);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.9 + i * 0.12);
      osc.connect(g);
      g.connect(master);
      osc.start(now + i * 0.12);
      osc.stop(now + 1.2 + i * 0.12);
    });

    window.setTimeout(() => ctx.close(), 1600);
  } catch {}
}

export default function NotificationWatcher() {
  const [toast, setToast] = useState<{ title: string; body: string } | null>(null);
  const lastId = useRef<string | null>(null);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    try {
      lastId.current = window.localStorage.getItem(LAST_ID_KEY);
    } catch {}

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    const cutoff = new Date(Date.now() - 7 * 86400000).toISOString();
    supabase.from("notifications").delete().lt("created_at", cutoff).then(() => {});

    const check = async () => {
      const { data } = await supabase
        .from("notifications")
        .select("id,title,body")
        .order("created_at", { ascending: false })
        .limit(1);
      const latest = (data as Array<{ id: string; title: string; body: string | null }>)?.[0];
      if (!latest) return;

      if (!lastId.current) {
        lastId.current = latest.id;
        try { window.localStorage.setItem(LAST_ID_KEY, latest.id); } catch {}
        return;
      }
      if (latest.id === lastId.current) return;

      lastId.current = latest.id;
      try { window.localStorage.setItem(LAST_ID_KEY, latest.id); } catch {}

      playLoudChime();
      setToast({ title: latest.title, body: latest.body ?? "" });
      window.setTimeout(() => setToast(null), 5000);

      if ("Notification" in window && Notification.permission === "granted") {
        try {
          const reg = await navigator.serviceWorker.ready;
          reg.showNotification(latest.title, {
            body: latest.body ?? "",
            icon: "/logo.png",
            badge: "/logo.png",
            tag: "twoqahwa",
          });
        } catch {
          try { new Notification(latest.title, { body: latest.body ?? "", icon: "/logo.png" }); } catch {}
        }
      } else if ("Notification" in window && Notification.permission === "default") {
        try {
          if (!sessionStorage.getItem(PERM_KEY)) {
            sessionStorage.setItem(PERM_KEY, "1");
            Notification.requestPermission();
          }
        } catch {}
      }
    };

    check();
    const t = window.setInterval(check, 15000);
    return () => window.clearInterval(t);
  }, []);

  if (!toast) return null;

  return (
    <div className="fixed top-20 inset-x-4 max-w-lg mx-auto z-[60] animate-pop">
      <div className="flex items-start gap-3 rounded-2xl bg-brand-950 text-brand-50 p-4 shadow-2xl shadow-brand-950/40 border border-brand-800">
        <span className="w-10 h-10 rounded-xl bg-brand-800 flex items-center justify-center shrink-0">
          <BellIcon className="w-5 h-5 text-brand-100" />
        </span>
        <div className="flex-1 min-w-0">
          <p className="font-extrabold text-sm">{toast.title}</p>
          {toast.body && <p className="text-xs text-brand-200/80 font-semibold mt-0.5 leading-relaxed">{toast.body}</p>}
        </div>
        <button onClick={() => setToast(null)} className="text-brand-400 text-xs font-bold">✕</button>
      </div>
    </div>
  );
}