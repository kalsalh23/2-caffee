"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { BellIcon, CartIcon, UserIcon } from "@/components/icons";
import Logo from "@/components/Logo";

export default function TopBar() {
  const { user, loading } = useAuth();
  const { count } = useCart();

  if (loading) {
    return (
      <header className="fixed top-0 inset-x-0 z-40 bg-brand-100/70 backdrop-blur border-b border-brand-200/70">
        <div className="mx-auto max-w-lg h-16" />
      </header>
    );
  }

  return (
    <header className="fixed top-0 inset-x-0 z-40 bg-brand-100/70 backdrop-blur border-b border-brand-200/70 shadow-sm shadow-brand-950/5">
      <div className="mx-auto max-w-lg h-16 flex items-center justify-between px-4">
        <Link
          href={user ? "/profile" : "/login"}
          className="flex items-center gap-2 text-brand-900 active:opacity-70 transition-opacity"
          aria-label={user ? "الملف الشخصي" : "تسجيل الدخول"}
        >
          <Logo size={38} />
          <span className="font-extrabold text-lg">قهوة 2</span>
        </Link>

        <div className="flex items-center gap-1">
          <Link
            href="/notifications"
            className="relative p-2 rounded-xl text-brand-700 hover:bg-brand-200/50 transition-colors"
            aria-label="الإشعارات"
          >
            <BellIcon className="w-5 h-5" />
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-black rounded-full flex items-center justify-center">
              3
            </span>
          </Link>

          <Link
            href="/cart"
            className="relative p-2 rounded-xl text-brand-700 hover:bg-brand-200/50 transition-colors"
            aria-label="السلة"
          >
            <CartIcon className="w-5 h-5" />
            {count > 0 && (
              <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 bg-brand-700 text-brand-50 text-[10px] font-black rounded-full flex items-center justify-center">
                {count}
              </span>
            )}
          </Link>

          {user && (
            <Link
              href="/profile"
              className="p-2 rounded-xl text-brand-700 hover:bg-brand-200/50 transition-colors"
              aria-label="الملف الشخصي"
            >
              <UserIcon className="w-5 h-5" />
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}