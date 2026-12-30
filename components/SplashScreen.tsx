"use client";

import { useEffect } from "react";

export default function SplashScreen({ onComplete }: { onComplete: () => void }) {
  useEffect(() => {
    const t1 = window.setTimeout(() => onComplete(), 2600);
    return () => window.clearTimeout(t1);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-brand-900" role="img" aria-label="شاشة ترحيب قهوة 2">
      <img
        src="/ma.png"
        alt="splash background"
        className="fixed inset-0 h-full w-full object-cover -z-10"
      />
      <div className="fixed inset-0 bg-black/30 -z-10" />

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 w-10 h-10 rounded-full border-[4px] border-white/10 border-t-amber-500/90 animate-spin" />
    </div>
  );
}
