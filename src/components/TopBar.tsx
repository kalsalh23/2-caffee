"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { supabase } from "@/lib/supabase";
import { BellIcon, CartIcon, UserIcon } from "@/components/icons";
import Logo from "@/components/Logo";

export default function TopBar() {
  const { user, loading } = useAuth();
  const { count } = useCart();
  const [notifCount, setNotifCount] = useState(0);

  useEffect(() => {
    let active = true;
    supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .then(({ count: c }) => {
        if (active) setNotifCount(c ?? 0);
      });
    return () => {
      active = false;
    };
  }, []);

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
          <span className="font-extrabold text-lg font-display">قهوة 2</span>
        </Link>

        {user ? (
          <div className="flex items-center gap-1">
            <Link
              href="/notifications"
              className="relative p-2 rounded-xl text-brand-700 hover:bg-brand-200/50 transition-colors press"
              aria-label="الإشعارات"
            >
              <BellIcon className="w-5 h-5" />
              {notifCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 bg-red-500 text-white text-[10px] font-black rounded-full flex items-center justify-center">
                  {notifCount}
                </span>
              )}
            </Link>

            <Link
              href="/cart"
              className="relative p-2 rounded-xl text-brand-700 hover:bg-brand-200/50 transition-colors press"
              aria-label="السلة"
            >
              <CartIcon className="w-5 h-5" />
              {count > 0 && (
                <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 bg-brand-700 text-brand-50 text-[10px] font-black rounded-full flex items-center justify-center">
                  {count}
                </span>
              )}
            </Link>

            <Link
              href="/profile"
              className="p-2 rounded-xl text-brand-700 hover:bg-brand-200/50 transition-colors press"
              aria-label="الملف الشخصي"
            >
              <UserIcon className="w-5 h-5" />
            </Link>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="text-sm font-bold text-brand-800 px-3 py-2 rounded-xl hover:bg-brand-200/50 transition-colors press"
            >
              دخول
            </Link>
            <Link
              href="/signup"
              className="text-sm font-extrabold text-brand-50 bg-brand-900 rounded-xl px-4 py-2 shadow-md shadow-brand-950/20 hover:bg-brand-800 transition-colors press"
            >
              إنشاء حساب
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}