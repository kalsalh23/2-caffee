"use client";

import { useEffect } from "react";
import Logo from "@/components/Logo";

const TITLE = "قهوة 2";
const SUB = "أهلاً بك في 2026";

export default function SplashScreen({ onComplete }: { onComplete: () => void }) {
  useEffect(() => {
    const t1 = window.setTimeout(() => onComplete(), 2800);
    return () => window.clearTimeout(t1);
  }, [onComplete]);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden"
      style={{ background: "linear-gradient(180deg, #0a1628 0%, #1a2744 40%, #2d3a5c 100%)" }}
      role="img"
      aria-label="شاشة ترحيب قهوة 2"
    >
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {Array.from({ length: 40 }).map((_, i) => (
          <span
            key={i}
            className="absolute block rounded-full bg-white/70"
            style={{
              left: `${(i * 37) % 100}%`,
              top: `-${(i * 13) % 20}%`,
              width: `${2 + (i % 3)}px`,
              height: `${2 + (i % 3)}px`,
              animation: `snowfall ${4 + (i % 5)}s linear infinite`,
              animationDelay: `${(i * 0.3) % 3}s`,
              opacity: 0.4 + (i % 5) * 0.1,
            }}
          />
        ))}
      </div>

      <div className="absolute top-12 left-8 text-2xl opacity-60 animate-pulse">✨</div>
      <div className="absolute top-20 right-10 text-xl opacity-50 animate-pulse" style={{ animationDelay: "0.7s" }}>❄️</div>
      <div className="absolute bottom-24 left-12 text-lg opacity-40 animate-pulse" style={{ animationDelay: "1.2s" }}>⭐</div>
      <div className="absolute bottom-32 right-14 text-xl opacity-50 animate-pulse" style={{ animationDelay: "0.3s" }}>✨</div>

      <div className="relative animate-pop">
        <div className="absolute -top-7 left-1/2 -translate-x-1/2 z-10" style={{ transform: "translateX(-50%) rotate(-12deg)" }}>
          <svg width="64" height="52" viewBox="0 0 64 52" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M32 4 C32 4 8 30 6 46 C6 46 20 42 32 42 C44 42 58 46 58 46 C56 30 32 4 32 4 Z" fill="#c41e3a" />
            <path d="M6 46 C6 46 20 42 32 42 C44 42 58 46 58 46 C58 50 44 52 32 52 C20 52 6 50 6 46 Z" fill="#ffffff" />
            <circle cx="32" cy="6" r="5" fill="#ffffff" />
          </svg>
        </div>
        <div className="w-32 h-32 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 shadow-2xl shadow-black/40 flex items-center justify-center ring-1 ring-white/30 overflow-hidden relative">
          <Logo size={64} />
        </div>
      </div>

      <h1 className="mt-8 text-4xl md:text-5xl font-extrabold text-white font-display tracking-tight animate-fade-up">{TITLE}</h1>
      <p className="mt-2 text-sm font-bold text-white/70 animate-fade-up" style={{ animationDelay: "0.15s" }}>{SUB}</p>

      <div className="mt-10 w-48 h-1.5 bg-white/10 rounded-full overflow-hidden">
        <div className="h-full bg-gradient-to-r from-red-500 via-amber-400 to-red-500 rounded-full animate-pulse w-[75%]" />
      </div>

      <style>{`
        @keyframes snowfall {
          0% { transform: translateY(0) translateX(0); }
          25% { transform: translateY(25vh) translateX(10px); }
          50% { transform: translateY(50vh) translateX(-8px); }
          75% { transform: translateY(75vh) translateX(12px); }
          100% { transform: translateY(100vh) translateX(-5px); }
        }
      `}</style>
    </div>
  );
}