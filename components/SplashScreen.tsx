"use client";

import { useEffect, useRef } from "react";
import Logo from "@/components/Logo";

const TITLE = "قهوة 2";
const SUB = "أهلاً بك في 2026";

export default function SplashScreen({ onComplete }: { onComplete: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = true;
      videoRef.current.play().catch(() => {});
    }
    const t1 = window.setTimeout(() => onComplete(), 2600);
    return () => window.clearTimeout(t1);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-brand-900" role="img" aria-label="شاشة ترحيب قهوة 2">
      {/* Video background */}
      <video
        ref={videoRef}
        className="absolute inset-0 h-full w-full object-cover -z-10"
        autoPlay
        muted
        loop
        playsInline
        poster="/logo.png"
      >
        <source src="/splash.mp4" type="video/mp4" />
      </video>
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm -z-10" />

      {/* Subtle snow */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {Array.from({ length: 30 }).map((_, i) => (
          <span
            key={i}
            className="absolute block rounded-full bg-white"
            style={{
              left: `${(i * 37) % 100}%`,
              top: `-${(i * 13) % 15}%`,
              width: `${1 + (i % 2)}px`,
              height: `${1 + (i % 2)}px`,
              animation: `snowfall ${5 + (i % 4)}s linear infinite`,
              animationDelay: `${(i * 0.4) % 4}s`,
              opacity: 0.3 + (i % 4) * 0.1,
            }}
          />
        ))}
      </div>

      {/* Santa hat + logo */}
      <div className="relative animate-pop">
        <div className="absolute -top-6 left-1/2 -translate-x-1/2 z-10" style={{ transform: "translateX(-50%) rotate(-8deg)" }}>
          <svg width="56" height="46" viewBox="0 0 64 52" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M32 4 C32 4 8 30 6 46 C6 46 20 42 32 42 C44 42 58 46 58 46 C56 30 32 4 32 4 Z" fill="#c41e3a" />
            <path d="M6 46 C6 46 20 42 32 42 C44 42 58 46 58 46 C58 50 44 52 32 52 C20 52 6 50 6 46 Z" fill="#f5f0e8" />
            <circle cx="32" cy="6" r="4" fill="#f5f0e8" />
          </svg>
        </div>
        <div className="w-32 h-32 rounded-2xl bg-white/5 border border-white/10 shadow-2xl shadow-black/50 flex items-center justify-center overflow-hidden relative">
          <Logo size={64} />
        </div>
      </div>

      <h1 className="mt-8 text-4xl md:text-5xl font-extrabold text-white font-display tracking-tight animate-fade-up">{TITLE}</h1>
      <p className="mt-2 text-sm font-bold text-white/60 animate-fade-up" style={{ animationDelay: "0.15s" }}>{SUB}</p>

      <div className="absolute bottom-16 w-8 h-8 rounded-full border-[3px] border-white/10 border-t-amber-500/80 animate-spin" />

      <style>{`
        @keyframes snowfall {
          0% { transform: translateY(0) translateX(0); opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { transform: translateY(100vh) translateX(-5px); opacity: 0; }
        }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}