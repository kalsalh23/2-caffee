"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { PhoneIcon, ArrowLeftIcon } from "@/components/icons";
import Logo from "@/components/Logo";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();

  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!/^[\d+\s-]{9,15}$/.test(phone.trim())) {
      return setError("أدخل رقم جوال صحيح");
    }
    setLoading(true);
    const res = await login(phone.trim());
    setLoading(false);
    if (res.success) {
      router.push("/");
      router.refresh();
    } else {
      setError(res.error ?? "حدث خطأ، حاول مرة أخرى");
    }
  }

  return (
    <div className="relative min-h-screen flex flex-col overflow-hidden bg-brand-900">
      <div className="absolute -top-24 -right-20 w-72 h-72 rounded-full bg-brand-700/40 blur-2xl" />
      <div className="absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-brand-600/30 blur-2xl" />
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-40 h-40 rounded-full bg-brand-500/20 blur-3xl animate-floaty" />

      <div className="relative mx-auto w-full max-w-md px-5 pt-10 pb-8">
        <button
          onClick={() => router.back()}
          className="w-10 h-10 rounded-2xl bg-white/10 text-brand-50 flex items-center justify-center backdrop-blur press"
          aria-label="رجوع"
        >
          <ArrowLeftIcon className="w-5 h-5" />
        </button>

        <div className="mt-6 flex flex-col items-center text-center animate-fade-up">
          <div className="relative">
            <div className="absolute -top-5 left-1/2 -translate-x-1/2 flex gap-1.5">
              <span className="steam-wisp block w-1 h-5 rounded-full bg-white/40" />
              <span className="steam-wisp block w-1 h-5 rounded-full bg-white/30" style={{ animationDelay: "0.5s" }} />
            </div>
            <div className="w-24 h-24 rounded-3xl bg-white/10 backdrop-blur flex items-center justify-center ring-1 ring-white/15">
              <Logo size={64} />
            </div>
          </div>
          <h1 className="mt-4 text-3xl font-extrabold text-brand-50 font-display">أهلاً بعودتك ☕</h1>
          <p className="mt-1.5 text-sm font-bold text-brand-200/80">سجّل دخولك وتابع طلباتك المفضلة</p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 bg-white rounded-3xl p-6 shadow-2xl shadow-brand-950/40 space-y-4 animate-fade-up" style={{ animationDelay: "0.1s" }} noValidate>
          <div>
            <label htmlFor="phone" className="block text-xs font-bold text-brand-800/70 mb-1.5">
              رقم الجوال
            </label>
            <div className="relative">
              <PhoneIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-800/40" aria-hidden="true" />
              <input
                id="phone"
                type="tel"
                className="w-full rounded-2xl border border-brand-200 bg-brand-50/50 pl-12 pr-4 py-3.5 text-sm font-semibold placeholder:text-brand-800/40 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100 transition"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="05xxxxxxxx"
                inputMode="tel"
                dir="ltr"
                maxLength={15}
                disabled={loading}
                autoComplete="tel"
              />
            </div>
          </div>

          {error && (
            <p className="text-center text-sm font-bold text-red-600 bg-red-50 rounded-xl p-3 animate-pop" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-l from-brand-900 to-brand-700 text-brand-50 font-extrabold text-sm rounded-2xl py-3.5 shadow-lg shadow-brand-950/30 active:scale-[.98] transition-transform disabled:opacity-60 disabled:cursor-not-allowed press"
          >
            {loading ? "جاري الدخول..." : "تسجيل الدخول"}
          </button>

          <p className="text-center text-sm font-semibold text-brand-800/60">
            ليس لديك حساب؟{" "}
            <Link href="/signup" className="font-extrabold text-brand-700 underline">
              إنشاء حساب
            </Link>
          </p>
        </form>

        <p className="mt-6 text-center text-[11px] font-bold text-brand-300/70">
          قهوة 2 — قهوة مختصة في حماة
        </p>
      </div>
    </div>
  );
}