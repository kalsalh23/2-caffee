"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import BottomNav from "@/components/BottomNav";
import SiteFooter from "@/components/SiteFooter";
import TopBar from "@/components/TopBar";
import SplashScreen from "@/components/SplashScreen";

export default function ClientLayoutWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  const isBare =
    pathname?.startsWith("/admin") ||
    pathname === "/login" ||
    pathname === "/signup";

  return (
    <>
      {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}
      {!showSplash && !isBare && (
        <>
          <TopBar />
          <main className="pt-16 pb-20 min-h-screen">
            <div key={pathname} className="animate-page">
              {children}
            </div>
          </main>
          <SiteFooter />
          <BottomNav />
        </>
      )}
      {!showSplash && isBare && <div key={pathname} className="animate-page">{children}</div>}
    </>
  );
}