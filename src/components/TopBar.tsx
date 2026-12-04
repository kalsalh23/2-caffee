"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { supabase } from "@/lib/supabase";
import { BellIcon, CartIcon, UserIcon, GlobeIcon } from "@/components/icons";
import Logo from "@/components/Logo";

const SEEN_KEY = "twoqahwa_seen_notif";
const LANG_KEY = "twoqahwa_lang";

export default function TopBar() {
  const { user, loading } = useAuth();
  const { count } = useCart();
  const [unread, setUnread] = useState(false);
  const [lang, setLang] = useState<"ar" | "en">("ar");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(LANG_KEY) as "ar" | "en" | null;
      if (saved) {
        setLang(saved);
        document.documentElement.lang = saved;
        document.documentElement.dir = saved === "ar" ? "rtl" : "ltr";
      }
    } catch {}
  }, []);

  const toggleLang = () => {
    const next = lang === "ar" ? "en" : "ar";
    setLang(next);
    try {
      window.localStorage.setItem(LANG_KEY, next);
    } catch {}
    document.documentElement.lang = next;
    document.documentElement.dir = next === "ar" ? "rtl" : "ltr";
  };

  useEffect(() => {
    let active = true;
    supabase
      .from("notifications")
      .select("id")
      .order("created_at", { ascending: false })
      .limit(1)
      .then(({ data }) => {
        if (!active) return;
        const latest = (data as Array<{ id: string }>)?.[0];
        let seen: string | null = null;
        try { seen = window.localStorage.getItem(SEEN_KEY); } catch {}
        setUnread(!!latest && latest.id !== seen);
      });
    return () => {
      active = false;
    };
  }, [user]);

  if (loading) {
    return (
      <header className="fixed top-0 inset-x-0 z-40 bg-brand-900 border-b border-brand-800">
        <div className="mx-auto max-w-lg h-14" />
      </header>
    );
  }

  return (
      <header className="fixed top-0 inset-x-0 z-40 bg-brand-900/95 backdrop-blur border-b border-brand-800 shadow-lg shadow-brand-950/30">
        <div className="mx-auto max-w-lg h-14 flex items-center justify-between px-4">
        <Link
          href={user ? "/profile" : "/login"}
          className="flex items-center gap-2 text-brand-50 active:opacity-70 transition-opacity"
          aria-label={user ? "الملف الشخصي" : "تسجيل الدخول"}
        >
          <Logo size={38} />
          <span className="font-extrabold text-lg font-display">قهوة 2</span>
        </Link>

        {user ? (
          <div className="flex items-center gap-3">
            <button
              onClick={toggleLang}
              className="p-2 rounded-xl text-brand-100 hover:bg-brand-800 transition-colors press"
              aria-label={lang === "ar" ? "Switch to English" : "التبديل للعربية"}
            >
              <GlobeIcon className="w-5 h-5" />
            </button>

            <Link
              href="/notifications"
              className="relative p-2 rounded-xl text-brand-100 hover:bg-brand-800 transition-colors press"
              aria-label="الإشعارات"
            >
              <BellIcon className="w-5 h-5" />
              {unread && (
                <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 bg-red-500 text-white text-[10px] font-black rounded-full flex items-center justify-center">
                  1
                </span>
              )}
            </Link>

            <Link
              href="/cart"
              className="relative p-2 rounded-xl text-brand-100 hover:bg-brand-800 transition-colors press"
              aria-label="السلة"
            >
              <CartIcon className="w-5 h-5" />
              {count > 0 && (
                <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 bg-brand-50 text-brand-900 text-[10px] font-black rounded-full flex items-center justify-center">
                  {count}
                </span>
              )}
            </Link>

            <Link
              href="/profile"
              className="p-2 rounded-xl text-brand-100 hover:bg-brand-800 transition-colors press"
              aria-label="الملف الشخصي"
            >
              <UserIcon className="w-5 h-5" />
            </Link>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <button
              onClick={toggleLang}
              className="p-2 rounded-xl text-brand-100 hover:bg-brand-800 transition-colors press"
              aria-label={lang === "ar" ? "Switch to English" : "التبديل للعربية"}
            >
              <GlobeIcon className="w-5 h-5" />
            </button>

            <Link
              href="/login"
              className="text-sm font-bold text-brand-100 px-3 py-2 rounded-xl hover:bg-brand-800 transition-colors press"
            >
              دخول
            </Link>
            <Link
              href="/signup"
              className="text-sm font-extrabold text-brand-950 bg-brand-50 rounded-xl px-4 py-2 shadow-md shadow-brand-950/40 hover:bg-white transition-colors press"
            >
              إنشاء حساب
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}


