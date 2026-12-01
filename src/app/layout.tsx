import type { Metadata, Viewport } from "next";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { AuthProvider } from "@/context/AuthContext";
import { FavoritesProvider } from "@/context/FavoritesContext";
import ClientLayoutWrapper from "@/components/ClientLayoutWrapper";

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
  return (
    <html lang="ar" dir="rtl">
      <body>
        <AuthProvider>
          <CartProvider>
            <FavoritesProvider>
              <ClientLayoutWrapper>{children}</ClientLayoutWrapper>
            </FavoritesProvider>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}