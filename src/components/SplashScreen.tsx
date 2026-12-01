"use client";

import { useEffect, useState } from "react";
import Logo from "@/components/Logo";

export default function SplashScreen({ onComplete }: { onComplete: () => void }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setVisible(false);
      window.setTimeout(onComplete, 300);
    }, 3000);
    return () => window.clearTimeout(timer);
  }, [onComplete]);

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-brand-900 text-brand-50"
      role="img"
      aria-label="شاشة ترحيب قهوة 2"
    >
      <div className="relative mb-5 animate-pop">
        <div className="absolute -top-6 left-1/2 -translate-x-1/2 flex gap-1.5">
          <span className="steam-wisp block w-1 h-6 rounded-full bg-white/40" />
          <span className="steam-wisp block w-1 h-6 rounded-full bg-white/30" style={{ animationDelay: "0.5s" }} />
          <span className="steam-wisp block w-1 h-6 rounded-full bg-white/20" style={{ animationDelay: "1s" }} />
        </div>
        <div className="drop-shadow-[0_0_24px_rgba(255,255,255,0.35)]">
          <Logo size={128} />
        </div>
      </div>
      <h1 className="text-4xl font-extrabold tracking-tight animate-fade-up">قهوة 2</h1>
      <p className="mt-1 text-sm font-bold text-brand-200 animate-fade-up" style={{ animationDelay: "0.1s" }}>
        Twoqahwa — قهوة مختصة
      </p>

      <div className="absolute bottom-12 inset-x-0 flex flex-col items-center gap-3 px-8">
        <div className="w-10 h-10 rounded-full border-[3px] border-brand-700 border-t-brand-300 animate-spin" />
        <p className="text-[11px] font-bold text-brand-300">جاري التحميل...</p>
      </div>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        .animate-spin {
          animation: spin 0.8s linear infinite;
        }
      `}</style>
    </div>
  );
}