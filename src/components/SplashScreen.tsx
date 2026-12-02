"use client";

import { useEffect, useState } from "react";
import Logo from "@/components/Logo";

const TITLE = "قهوة 2";
const SUB = "قهوة مختصة — حماة";

export default function SplashScreen({ onComplete }: { onComplete: () => void }) {
  const [visible, setVisible] = useState(true);
  const [typed, setTyped] = useState("");
  const [sub, setSub] = useState("");

  useEffect(() => {
    const timers: number[] = [];
    timers.push(window.setTimeout(() => setVisible(false), 3200));
    timers.push(window.setTimeout(onComplete, 3500));

    let i = 0;
    const typeTitle = window.setInterval(() => {
      i++;
      setTyped(TITLE.slice(0, i));
      if (i >= TITLE.length) {
        window.clearInterval(typeTitle);
        let j = 0;
        const typeSub = window.setInterval(() => {
          j++;
          setSub(SUB.slice(0, j));
          if (j >= SUB.length) window.clearInterval(typeSub);
        }, 45);
      }
    }, 130);

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      window.clearInterval(typeTitle);
    };
  }, [onComplete]);

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-b from-[#fdfaf6] via-[#fbf4ea] to-[#f6ead9]"
      role="img"
      aria-label="شاشة ترحيب قهوة 2"
    >
      <div className="relative animate-pop">
        <div className="absolute -top-6 left-1/2 -translate-x-1/2 flex gap-1.5">
          <span className="steam-wisp block w-1 h-6 rounded-full bg-brand-400/50" />
          <span className="steam-wisp block w-1 h-6 rounded-full bg-brand-400/40" style={{ animationDelay: "0.5s" }} />
          <span className="steam-wisp block w-1 h-6 rounded-full bg-brand-400/30" style={{ animationDelay: "1s" }} />
        </div>
        <div className="w-28 h-28 rounded-3xl bg-white shadow-xl shadow-brand-950/10 flex items-center justify-center ring-1 ring-brand-100">
          <Logo size={72} />
        </div>
      </div>

      <h1 className="mt-6 text-4xl font-extrabold text-brand-900 font-display tracking-tight min-h-[2.5rem]">
        {typed}
        <span className="inline-block w-[2px] h-8 bg-brand-700 align-middle ms-0.5 animate-pulse" />
      </h1>
      <p className="mt-2 text-sm font-bold text-brand-500 min-h-[1.25rem]">{sub}</p>

      <div className="absolute bottom-14 w-24 h-1.5 bg-brand-200/60 rounded-full overflow-hidden">
        <div className="h-full bg-brand-700 rounded-full animate-[load_3.2s_ease-out_forwards]" style={{ transformOrigin: "left" }} />
      </div>
      <style>{`@keyframes load{from{width:0}to{width:100%}}`}</style>
    </div>
  );
}