"use client";

import { useEffect } from "react";
import Logo from "@/components/Logo";

const TITLE = "قهوة 2";
const SUB = "تجربة قهوة لا تُنسى";

export default function SplashScreen({ onComplete }: { onComplete: () => void }) {
  useEffect(() => {
    const t1 = window.setTimeout(() => onComplete(), 2500);
    return () => window.clearTimeout(t1);
  }, [onComplete]);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden"
      style={{ background: "linear-gradient(135deg, #1a0f0a 0%, #3b2a20 45%, #5a4030 100%)" }}
      role="img"
      aria-label="شاشة ترحيب قهوة 2"
    >
      <div className="absolute inset-0 opacity-[0.08] pointer-events-none" style={{ backgroundImage: "radial-gradient(#c9a227 1px, transparent 1px)", backgroundSize: "4px 4px" }} />

      <div className="relative animate-pop">
        <div className="absolute -top-4 left-1/2 -translate-x-1/2 flex gap-2">
          <span className="steam-wisp block w-1 h-6 rounded-full bg-c9a227/50 blur-[1px]" />
          <span className="steam-wisp block w-1 h-6 rounded-full bg-c9a227/40 blur-[1px]" style={{ animationDelay: "0.5s" }} />
          <span className="steam-wisp block w-1 h-6 rounded-full bg-c9a227/30 blur-[1px]" style={{ animationDelay: "1s" }} />
        </div>
        <div className="w-32 h-32 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10 shadow-2xl shadow-black/40 flex items-center justify-center ring-1 ring-white/20 overflow-hidden relative">
          <Logo size={64} />
        </div>
      </div>

      <h1 className="mt-8 text-3xl md:text-5xl font-extrabold text-brand-50 font-display tracking-tight animate-fade-up">{TITLE}</h1>
      <p className="mt-2 text-sm font-bold text-brand-100/80 animate-fade-up" style={{ animationDelay: "0.15s" }}>{SUB}</p>

      <div className="mt-10 w-40 h-2 bg-brand-500/20 rounded-full overflow-hidden">
        <div className="h-full bg-c9a227 rounded-full animate-pulse w-[70%]" />
      </div>
    </div>
  );
}