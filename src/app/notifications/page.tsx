"use client";

import { useAuth } from "@/context/AuthContext";
import { BellIcon, ArrowLeftIcon } from "@/components/icons";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function NotificationsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  if (loading) {
    return (
      <main className="mx-auto max-w-lg px-4 pb-40">
        <div className="mt-6 space-y-3" aria-busy="true">
          <div className="h-8 w-32 rounded-lg bg-brand-100 animate-pulse" />
          <div className="h-28 rounded-3xl bg-brand-100 animate-pulse" />
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="mx-auto max-w-lg px-4 pb-40">
        <div className="mt-20 text-center">
          <div className="w-24 h-24 mx-auto rounded-full bg-brand-100 flex items-center justify-center">
            <BellIcon className="w-10 h-10 text-brand-600" />
          </div>
          <h2 className="mt-5 text-lg font-black">يجب تسجيل الدخول أولاً</h2>
          <Link href="/login" className="mt-6 inline-block bg-brand-700 text-brand-50 font-extrabold text-sm px-8 py-3.5 rounded-full active:scale-95 transition-transform">
            تسجيل الدخول
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-lg px-4 pb-40">
      <div className="mt-2 flex items-center gap-2">
        <button
          onClick={() => router.back()}
          className="w-10 h-10 rounded-2xl bg-white shadow-sm shadow-brand-950/5 border border-brand-100 flex items-center justify-center text-brand-800 active:scale-95 transition-transform"
        >
          <ArrowLeftIcon className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-extrabold">الإشعارات</h1>
      </div>
      <div className="mt-6 text-center">
        <div className="w-20 h-20 mx-auto rounded-3xl bg-brand-100 flex items-center justify-center">
          <BellIcon className="w-8 h-8 text-brand-600" />
        </div>
        <p className="mt-4 font-bold">لا توجد إشعارات جديدة</p>
        <p className="mt-1 text-sm text-brand-800/70 font-bold">ستظهر هنا تحديثات طلباتك والعروض</p>
      </div>
    </main>
  );
}