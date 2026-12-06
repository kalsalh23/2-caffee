"use client";

import { useEffect, useState } from "react";
import Logo from "@/components/Logo";

const TITLE = "قهوة 2";
const SUB = "قهوة مختصة — حماة";

export default function SplashScreen({ onComplete }: { onComplete: () => void }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    setVisible(true);
    const t1 = window.setTimeout(() => setVisible(false), 3000);
    const t2 = window.setTimeout(onComplete, 3300);
    return () => { window.clearTimeout(t1); window.clearTimeout(t2); };
  }, [onComplete]);

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden"
      style={{ background: "radial-gradient(circle at 50% 35%, #fdf8f1 0%, #f7ecdc 55%, #efe0cb 100%)" }}
      role="img"
      aria-label="شاشة ترحيب قهوة 2"
    >
      <div
        className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{ backgroundImage: "radial-gradient(#000 1px, transparent 1px)", backgroundSize: "3px 3px" }}
      />

      <div className="relative animate-pop">
        <div className="absolute -top-6 left-1/2 -translate-x-1/2 flex gap-2">
          <span className="steam-wisp block w-1.5 h-7 rounded-full bg-brand-400/40 blur-[1px]" />
          <span className="steam-wisp block w-1.5 h-7 rounded-full bg-brand-400/30 blur-[1px]" style={{ animationDelay: "0.6s" }} />
          <span className="steam-wisp block w-1.5 h-7 rounded-full bg-brand-400/20 blur-[1px]" style={{ animationDelay: "1.2s" }} />
        </div>
        <div className="w-28 h-28 rounded-3xl bg-white shadow-xl shadow-brand-950/10 flex items-center justify-center ring-1 ring-brand-100">
          <Logo size={72} />
        </div>
      </div>

      <h1 className="mt-8 text-4xl font-extrabold text-brand-900 font-display tracking-tight animate-fade-up">{TITLE}</h1>
      <p className="mt-2 text-sm font-bold text-brand-500 animate-fade-up" style={{ animationDelay: "0.1s" }}>{SUB}</p>

      <div className="absolute bottom-14 w-9 h-9 rounded-full border-[3px] border-brand-200/70 border-t-brand-700 animate-spin" />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}.animate-spin{animation:spin .8s linear infinite}`}</style>
    </div>
  );
}