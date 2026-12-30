"use client";

import { useEffect, useRef } from "react";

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
      <video
        ref={videoRef}
        className="absolute inset-0 h-full w-full object-cover -z-10 bg-brand-900"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        poster="/logo.png"
        onError={(e) => {
          console.warn("Splash video failed to load:", e);
        }}
      >
        <source src="/fed.mp4" type="video/mp4" />
      </video>
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm -z-10" />

      <div className="absolute bottom-16 w-8 h-8 rounded-full border-[3px] border-white/10 border-t-amber-500/80 animate-spin" />
    </div>
  );
}
