"use client";

import { useEffect, useState } from "react";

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
      {/* subtle grain */}
      <div
        className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{ backgroundImage: "radial-gradient(#000 1px, transparent 1px)", backgroundSize: "3px 3px" }}
      />

      {/* CSS coffee cup */}
      <div className="relative w-44 h-44 animate-pop">
        {/* steam */}
        <div className="absolute -top-8 left-1/2 -translate-x-1/2 flex gap-2">
          <span className="steam-wisp block w-1.5 h-8 rounded-full bg-brand-400/40 blur-[1px]" />
          <span className="steam-wisp block w-1.5 h-8 rounded-full bg-brand-400/30 blur-[1px]" style={{ animationDelay: "0.6s" }} />
          <span className="steam-wisp block w-1.5 h-8 rounded-full bg-brand-400/20 blur-[1px]" style={{ animationDelay: "1.2s" }} />
        </div>

        {/* saucer */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 w-40 h-5 bg-white rounded-full shadow-md shadow-brand-950/10 border border-brand-100" />

        {/* cup body */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-28 h-24 bg-white rounded-b-[2rem] rounded-t-md border-4 border-brand-100 shadow-lg shadow-brand-950/10">
          {/* coffee surface */}
          <div className="absolute -top-2 inset-x-1 h-5 bg-[#3b2a20] rounded-full border-2 border-white" />
          {/* handle */}
          <div className="absolute -right-7 top-5 w-11 h-11 border-4 border-brand-100 rounded-full" />
        </div>
      </div>

      <h1 className="mt-8 text-4xl font-extrabold text-brand-900 font-display tracking-tight animate-fade-up">{TITLE}</h1>
      <p className="mt-2 text-sm font-bold text-brand-500 animate-fade-up" style={{ animationDelay: "0.1s" }}>{SUB}</p>

      <div className="absolute bottom-14 flex flex-col items-center gap-2">
        <div className="w-16 h-1 bg-brand-200/70 rounded-full overflow-hidden">
          <div className="h-full bg-brand-700 rounded-full animate-[load_3s_ease-out_forwards]" style={{ transformOrigin: "left" }} />
        </div>
        <p className="text-[11px] font-bold text-brand-400">جاري التحميل...</p>
      </div>

      <style>{`@keyframes load{from{width:0}to{width:100%}}`}</style>
    </div>
  );
}