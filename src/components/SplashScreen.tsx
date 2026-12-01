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
      <div className="mb-4 drop-shadow-[0_0_20px_rgba(255,255,255,0.3)]">
        <Logo size={80} />
      </div>
      <h1 className="text-3xl font-extrabold tracking-tight">قهوة 2</h1>
      <p className="mt-1 text-sm font-bold text-brand-200">Twoqahwa — قهوة مختصة</p>

      <div className="absolute bottom-12 inset-x-0 flex flex-col items-center gap-2 px-8">
        <div className="w-full max-w-xs h-1.5 bg-brand-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-brand-500 to-brand-300 rounded-full animate-[load_3s_ease-out_forwards]"
            style={{ transformOrigin: "left" }}
          />
        </div>
        <p className="text-[11px] font-bold text-brand-300">جاري التحميل...</p>
      </div>

      <style>{`
        @keyframes load {
          from { width: 0; }
          to { width: 100%; }
        }
      `}</style>
    </div>
  );
}