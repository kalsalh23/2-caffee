"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { UserIcon, PhoneIcon, ArrowLeftIcon } from "@/components/icons";

export default function SignupPage() {
  const { signup } = useAuth();
  const router = useRouter();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!name.trim()) return setError("الاسم مطلوب");
    if (!/^[\d+\s-]{9,15}$/.test(phone.trim())) return setError("أدخل رقم جوال صحيح");

    setLoading(true);
    const res = await signup(name.trim(), phone.trim());
    setLoading(false);
    if (res.success) {
      router.push("/");
      router.refresh();
    } else {
      setError(res.error ?? "حدث خطأ، حاول مرة أخرى");
    }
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
        <h1 className="text-lg font-extrabold">إنشاء حساب</h1>
      </div>

      <section className="mt-8 bg-white border border-brand-100 rounded-3xl p-6 space-y-5">
        <p className="text-center text-sm font-bold text-brand-800/70">
          انضم إلى قهوة 2 واستمتع بالطلب السريع
        </p>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="name" className="block text-xs font-bold text-brand-800/70 mb-1.5">
              الاسم الكامل
            </label>
            <div className="relative">
              <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-800/40" aria-hidden="true" />
              <input
                id="name"
                type="text"
                className="w-full rounded-2xl border border-brand-100 bg-white pl-12 pr-4 py-3.5 text-sm font-semibold placeholder:text-brand-800/40 focus:outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="مثال: عبدالله أحمد"
                maxLength={60}
                disabled={loading}
                autoComplete="name"
              />
            </div>
          </div>

          <div>
            <label htmlFor="phone" className="block text-xs font-bold text-brand-800/70 mb-1.5">
              رقم الجوال
            </label>
            <div className="relative">
              <PhoneIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-800/40" aria-hidden="true" />
              <input
                id="phone"
                type="tel"
                className="w-full rounded-2xl border border-brand-100 bg-white pl-12 pr-4 py-3.5 text-sm font-semibold placeholder:text-brand-800/40 focus:outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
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
            <p className="text-center text-sm font-bold text-red-600 bg-red-50 rounded-xl p-3" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-brand-700 text-brand-50 font-extrabold text-sm rounded-2xl py-3.5 active:scale-[.98] transition-transform disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? "جاري إنشاء الحساب..." : "إنشاء حساب"}
          </button>
        </form>

        <p className="text-center text-sm font-semibold text-brand-800/60">
          لديك حساب بالفعل؟{" "}
          <Link href="/login" className="font-extrabold text-brand-700 underline">
            تسجيل الدخول
          </Link>
        </p>
      </section>
    </main>
  );
}