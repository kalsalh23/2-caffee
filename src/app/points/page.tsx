"use client";

import { useAuth } from "@/context/AuthContext";
import { StarIcon, ArrowLeftIcon } from "@/components/icons";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function PointsPage() {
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
            <StarIcon className="w-10 h-10 text-brand-600" />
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
        <h1 className="text-lg font-extrabold">نقاطي</h1>
      </div>

      <section className="mt-6 bg-white border border-brand-100 rounded-3xl p-5 text-center">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-brand-600 to-brand-800 flex items-center justify-center mb-3">
          <StarIcon className="w-8 h-8 text-brand-50" />
        </div>
        <p className="text-4xl font-extrabold text-brand-900 leading-none">{user.points.toLocaleString()}</p>
        <p className="mt-1 text-xs font-bold text-brand-800/70">نقطة ولاء</p>
        <p className="mt-3 text-xs text-brand-800/60 font-semibold">
          كل 1000 ل.س = 10 نقاط، استبدلها بخصومات على طلبك القادم
        </p>
      </section>

      <section className="mt-6 space-y-3">
        <h2 className="font-black text-lg">كيف تكسب النقاط</h2>
        <div className="bg-white border border-brand-100 rounded-3xl p-4 space-y-3 text-sm">
          <div className="flex items-center justify-between text-brand-900/80 font-semibold">
            <span>كل طلبية</span>
            <span className="font-black text-brand-700">+10 نقاط</span>
          </div>
          <div className="flex items-center justify-between text-brand-900/80 font-semibold">
            <span>كل 1000 ل.س تنفقها</span>
            <span className="font-black text-brand-700">+10 نقاط</span>
          </div>
          <div className="flex items-center justify-between text-brand-900/80 font-semibold">
            <span>تقييم طلب</span>
            <span className="font-black text-brand-700">+5 نقاط</span>
          </div>
          <div className="flex items-center justify-between text-brand-900/80 font-semibold">
            <span>إحالة صديق</span>
            <span className="font-black text-brand-700">+50 نقطة</span>
          </div>
        </div>
      </section>

      <section className="mt-6 space-y-3">
        <h2 className="font-black text-lg">المكافآت المتاحة</h2>
        <div className="bg-white border border-brand-100 rounded-3xl p-4 space-y-3 text-sm">
          <div className="flex items-center justify-between p-3 rounded-2xl bg-brand-50 border border-brand-100">
            <div>
              <p className="font-black text-brand-900">خصم 1,000 ل.س</p>
              <p className="text-xs text-brand-800/60">100 نقطة</p>
            </div>
            <button className="bg-brand-700 text-brand-50 font-bold text-xs px-4 py-2 rounded-xl">استبدال</button>
          </div>
          <div className="flex items-center justify-between p-3 rounded-2xl bg-brand-50 border border-brand-100">
            <div>
              <p className="font-black text-brand-900">مشروب مجاني (حتى 5,000 ل.س)</p>
              <p className="text-xs text-brand-800/60">500 نقطة</p>
            </div>
            <button className="bg-brand-700 text-brand-50 font-bold text-xs px-4 py-2 rounded-xl">استبدال</button>
          </div>
          <div className="flex items-center justify-between p-3 rounded-2xl bg-brand-50 border border-brand-100 opacity-60">
            <div>
              <p className="font-black text-brand-900">خصم 5,000 ل.س</p>
              <p className="text-xs text-brand-800/60">500 نقطة</p>
            </div>
            <button className="bg-brand-700 text-brand-50 font-bold text-xs px-4 py-2 rounded-xl" disabled>قريباً</button>
          </div>
        </div>
      </section>
    </main>
  );
}