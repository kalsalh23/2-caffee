"use client";

import { useEffect, useRef } from "react";

export default function SplashScreen({ onComplete }: { onComplete: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const vid = videoRef.current;
    if (vid) {
      vid.muted = true;
      vid.preload = "auto";
      vid.play().catch(() => {});
    }
    const t1 = window.setTimeout(() => onComplete(), 2600);
    return () => window.clearTimeout(t1);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-brand-900" role="img" aria-label="شاشة ترحيب قهوة 2">
      <video
        ref={videoRef}
        className="fixed inset-0 h-full w-full object-cover -z-10"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
      >
        <source src="/fed.mp4" type="video/mp4" />
      </video>
      <div className="fixed inset-0 bg-black/30 -z-10" />

      <div className="absolute bottom-1/4 left-1/2 -translate-x-1/2 z-10 w-10 h-10 rounded-full border-[4px] border-white/10 border-t-amber-500/90 animate-spin" />
    </div>
  );
}
