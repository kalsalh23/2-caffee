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
          <main className="pt-14 pb-16 min-h-screen">{children}</main>
          <SiteFooter />
          <BottomNav />
        </>
      )}
      {!showSplash && isBare && children}
    </>
  );
}
