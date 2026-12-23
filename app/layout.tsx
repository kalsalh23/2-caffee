import type { Metadata, Viewport } from "next";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { AuthProvider } from "@/context/AuthContext";
import { FavoritesProvider } from "@/context/FavoritesContext";
import { LanguageProvider } from "@/context/LanguageContext";
import ClientLayoutWrapper from "@/components/ClientLayoutWrapper";
import NotificationWatcher from "@/components/NotificationWatcher";

export const metadata: Metadata = {
  title: "قهوة 2 | Twoqahwa — قهوة مختصة",
  description:
    "قهوة 2 (Twoqahwa) — قهوة مختصة ومشروبات وحلويات في حماة، مقابل القلعة أول مدخل المدينة. اطلب الآن واستلم من الفرع أو نوصلها لباب بيتك.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "قهوة 2",
  },
  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#1a1815",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <body>
        <AuthProvider>
          <CartProvider>
            <FavoritesProvider>
              <LanguageProvider>
                <ClientLayoutWrapper>{children}</ClientLayoutWrapper>
                <NotificationWatcher />
              </LanguageProvider>
            </FavoritesProvider>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}