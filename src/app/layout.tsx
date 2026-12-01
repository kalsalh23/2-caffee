"use client";

import type { Metadata, Viewport } from "next";
import { useState, useEffect } from "react";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { AuthProvider } from "@/context/AuthContext";
import BottomNav from "@/components/BottomNav";
import SiteFooter from "@/components/SiteFooter";
import TopBar from "@/components/TopBar";
import SplashScreen from "@/components/SplashScreen";

export const metadata: Metadata = {
  title: "قهوة 2 | Twoqahwa — قهوة مختصة",
  description:
    "قهوة 2 (Twoqahwa) — قهوة مختصة ومشروبات وحلويات في حماة، مقابل القلعة أول مدخل المدينة. اطلب الآن واستلم من الفرع أو نوصلها لباب بيتك.",
};

export const viewport: Viewport = {
  themeColor: "#1a1815",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <html lang="ar" dir="rtl">
      <body>
        <AuthProvider>
          <CartProvider>
            {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}
            {!showSplash && (
              <>
                <TopBar />
                <main className="pt-16 pb-20 min-h-screen">{children}</main>
                <SiteFooter />
                <BottomNav />
              </>
            )}
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}