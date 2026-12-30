"use client";

import { useEffect } from "react";

export default function SplashScreen({ onComplete }: { onComplete: () => void }) {
  useEffect(() => {
    const t1 = window.setTimeout(() => onComplete(), 10000);
    return () => window.clearTimeout(t1);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-brand-900" role="img" aria-label=" shoreline ترحيب قهوة 2">
      <img
        src="/mm.png"
        alt="splash background"
        className="fixed inset-0 h-full w-full object-cover"
      />
      <div className="fixed inset-0 bg-black/30" />

      <div className="absolute bottom-24 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-3">
        <p className="text-2xl md:text-3xl font-extrabold text-white drop-shadow-lg animate-pulse tracking-wide">
          ✨ أهلاً بك في 2 قهوة ✨
        </p>
        <p className="text-sm font-bold text-white/80 drop-shadow-md">
          قهوة مختصة في حماة
        </p>
        <div className="w-10 h-10 rounded-full border-[4px] border-white/10 border-t-amber-500/90 animate-spin" />
      </div>
    </div>
  );
}
