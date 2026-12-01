"use client";

import { useState, useEffect } from "react";
import { CartProvider } from "@/context/CartContext";
import { AuthProvider } from "@/context/AuthContext";
import BottomNav from "@/components/BottomNav";
import SiteFooter from "@/components/SiteFooter";
import TopBar from "@/components/TopBar";
import SplashScreen from "@/components/SplashScreen";

export default function ClientLayoutWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}
      {!showSplash && (
        <>
          <TopBar />
          <main className="pt-16 pb-20 min-h-screen">{children}</main>
          <SiteFooter />
          <BottomNav />
        </>
      )}
    </>
  );
}